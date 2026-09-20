import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient as createServerClient } from '@/lib/supabase/server';

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  const supabaseAdmin = createAdminClient();

  try {
    const supabaseServer = await createServerClient();
    const { data: { user }, error: authError } = await supabaseServer.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { certificates, reviewer_ids } = body;

    if (!Array.isArray(certificates) || certificates.length === 0) {
      return NextResponse.json({ error: 'certificates array required' }, { status: 400 });
    }

    if (!Array.isArray(reviewer_ids) || reviewer_ids.length === 0) {
      return NextResponse.json({ error: 'reviewer_ids array required' }, { status: 400 });
    }

    if (certificates.length > 20) {
      return NextResponse.json({ error: 'Max 20 certificates per batch' }, { status: 400 });
    }

    const { data: batch, error: batchError } = await supabaseAdmin
      .from('review_batches')
      .insert({ student_id: user.id, total_certificates: certificates.length, status: 'queued' })
      .select()
      .single();

    if (batchError || !batch) {
      throw new Error(batchError?.message ?? 'Failed to create batch');
    }

    const { error: reviewerError } = await supabaseAdmin
      .from('batch_reviewers')
      .insert(reviewer_ids.map((rid: string) => ({ batch_id: batch.id, lecturer_id: rid })));

    if (reviewerError) {
      await supabaseAdmin.from('review_batches').delete().eq('id', batch.id);
      throw new Error('Gagal menetapkan dosen: ' + reviewerError.message);
    }

    const { error: certError } = await supabaseAdmin
      .from('certificates')
      .insert(certificates.map((c: any) => ({
        id: c.id, student_id: user.id, batch_id: batch.id,
        file_path: c.file_path, file_name: c.file_name, file_type: c.file_type, file_size: c.file_size,
        status: 'pending',
      })));

    if (certError) {
      await supabaseAdmin.from('review_batches').delete().eq('id', batch.id);
      throw new Error(certError.message);
    }

    const { error: jobError } = await supabaseAdmin
      .from('review_jobs')
      .insert(certificates.map((c: any) => ({ batch_id: batch.id, certificate_id: c.id, status: 'queued', priority: 0 })));

    if (jobError) {
      await supabaseAdmin.from('review_batches').delete().eq('id', batch.id);
      throw new Error(jobError.message);
    }

    await supabaseAdmin.from('review_batches').update({ queued_count: certificates.length }).eq('id', batch.id);

    const workerUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/worker`;
    void fetch(workerUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-cron-secret': process.env.CRON_SECRET || '' },
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      batchId: batch.id,
      total: certificates.length,
      message: `${certificates.length} sertifikat berhasil dimasukkan ke antrian analisis AI.`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'An error occurred';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  const supabaseServer = await createServerClient();
  const { data: { user }, error: authError } = await supabaseServer.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabaseAdmin = createAdminClient();
  const { data: batches, error } = await supabaseAdmin
    .from('review_batches')
    .select('*')
    .eq('student_id', user.id)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) throw error;

  return NextResponse.json({ batches: batches ?? [] });
}
