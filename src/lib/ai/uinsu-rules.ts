export type LevelKey =
  | 'international'
  | 'national'
  | 'regional'
  | 'university'
  | 'local';

export type RoleKey = 'participant' | 'officer' | 'speaker';

type WeightedLevel = Exclude<LevelKey, 'international'>;

export const UINSU_WEIGHTS: Record<WeightedLevel, Record<RoleKey, number>> = {
  national: {
    participant: 2,
    officer: 3,
    speaker: 5,
  },
  regional: {
    participant: 1,
    officer: 2,
    speaker: 3,
  },
  university: {
    participant: 1,
    officer: 2,
    speaker: 3,
  },
  local: {
    participant: 0.5,
    officer: 1,
    speaker: 2,
  },
};

export const LEVEL_LABELS: Record<LevelKey, string> = {
  international: 'Internasional',
  national: 'Nasional',
  regional: 'Regional',
  university: 'Universitas',
  local: 'Lokal',
};

export const ROLE_LABELS: Record<RoleKey, string> = {
  participant: 'Peserta',
  officer: 'Petugas/pembawa acara',
  speaker: 'Penceramah',
};

export const UINSU_WEIGHT_RULES = {
  aspects: {
    religious: 'keagamaan dan moral pancasila',
    reasoning: 'penalaran dan idealisme',
    general_skill: 'keterampilan umum',
    specific_skill: 'keterampilan khusus',
  },
  levels: LEVEL_LABELS,
  roles: ROLE_LABELS,
};

export const UINSU_CATEGORIES = {
  religious_events: ['peringatan hari besar islam', 'kegiatan keagamaan', 'upacara keagamaan'],
  moral_activities: ['kegiatan moral pancasila', 'ceramah moral', 'upacara moral'],
  reasoning_activities: ['seminar penalaran', 'diskusi idealisme', 'presentasi akademik'],
  general_skills: ['workshop keterampilan umum', 'pelatihan softskill', 'training kepemimpinan'],
  specific_skills: ['workshop keterampilan khusus', 'pelatihan teknis', 'sertifikasi profesi'],
  seminar: ['seminar', 'webinar'],
  workshop: ['workshop', 'pelatihan', 'training'],
  competition: ['kompetisi', 'lomba', 'contest'],
  certification: ['sertifikasi', 'sertifikat keahlian'],
  committee: ['panitia', 'penyelenggara', 'organizer'],
  organization: ['organisasi', 'kmf', 'bem', 'hima'],
  other: ['kegiatan lainnya'],
};

export const UINSU_ROLE_KEYWORDS: Record<RoleKey, string[]> = {
  speaker: ['penceramah', 'narasumber', 'pembicara', 'moderator', 'keynote speaker'],
  officer: ['ketua', 'sekretaris', 'bendahara', 'anggota', 'panitia', 'penyelenggara', 'pembawa acara'],
  participant: ['peserta', 'ikut serta', 'mengikuti'],
};

/**
 * The prompt asks the model for an English category enum
 * (Workshop/Seminar/...), while the keyword lists are Indonesian. Without this
 * map a valid "Certification" answer fell through to "Other" and lost its
 * weight.
 */
const CATEGORY_ALIASES: Record<string, string> = {
  workshop: 'Workshop',
  pelatihan: 'Workshop',
  training: 'Workshop',
  seminar: 'Seminar',
  webinar: 'Seminar',
  competition: 'Competition',
  kompetisi: 'Competition',
  lomba: 'Competition',
  contest: 'Competition',
  certification: 'Certification',
  sertifikasi: 'Certification',
  'sertifikat keahlian': 'Certification',
  committee: 'Committee',
  panitia: 'Committee',
  organization: 'Organization',
  organisasi: 'Organization',
  religious: 'Religious',
  moral: 'Moral',
  reasoning: 'Reasoning',
  generalskill: 'GeneralSkill',
  'general skill': 'GeneralSkill',
  specificskill: 'SpecificSkill',
  'specific skill': 'SpecificSkill',
  other: 'Other',
  'kegiatan lainnya': 'Other',
};

const LEVEL_ALIASES: Record<string, LevelKey> = {
  international: 'international',
  internasional: 'international',
  national: 'national',
  nasional: 'national',
  regional: 'regional',
  provinsi: 'regional',
  propinsi: 'regional',
  university: 'university',
  universitas: 'university',
  kampus: 'university',
  local: 'local',
  lokal: 'local',
  jurusan: 'local',
  prodi: 'local',
};

const ROLE_PATTERNS: Array<{ role: RoleKey; pattern: RegExp }> = [
  {
    role: 'speaker',
    pattern: /(penceramah|narasumber|pembicara|moderator|keynote|speaker)/,
  },
  {
    role: 'officer',
    pattern: /(panitia|petugas|pembawa acara|officer|committee|organizer|ketua|sekretaris|bendahara|anggota)/,
  },
  {
    role: 'participant',
    pattern: /(peserta|partisipan|participant|attendee)/,
  },
];

export function detectLevelKey(text?: string | null): LevelKey | null {
  if (!text) return null;
  const lower = text.toLowerCase();

  if (lower.includes('internasional') || lower.includes('international')) return 'international';
  if (lower.includes('nasional') || lower.includes('national')) return 'national';
  if (lower.includes('regional') || lower.includes('propinsi') || lower.includes('provinsi')) return 'regional';
  if (lower.includes('universitas') || lower.includes('uinsu') || lower.includes('university')) return 'university';
  if (lower.includes('lokal') || lower.includes('local') || lower.includes('kampus') || lower.includes('jurusan') || lower.includes('prodi')) return 'local';

  return null;
}

export function normalizeLevelKey(value?: string | null): LevelKey | null {
  if (!value) return null;
  const lower = value.trim().toLowerCase();
  if (lower === '' || lower === 'null') return null;
  return LEVEL_ALIASES[lower] ?? detectLevelKey(lower);
}

export function detectRoleKey(text?: string | null): RoleKey | null {
  if (!text) return null;
  const lower = text.toLowerCase();

  for (const { role, pattern } of ROLE_PATTERNS) {
    if (pattern.test(lower)) return role;
  }

  return null;
}

export function normalizeRoleKey(value?: string | null): RoleKey | null {
  if (!value) return null;
  const lower = value.trim().toLowerCase();
  if (lower === '' || lower === 'null') return null;
  return detectRoleKey(lower);
}

/**
 * AI reasoning often states the role explicitly ("sebagai Panitia"), which the
 * classifier never used before. Only the "sebagai <role>" phrase is trusted so
 * incidental mentions (e.g. "dengan narasumber X") do not change the weight.
 */
export function detectRoleInReason(reason?: string | null): RoleKey | null {
  if (!reason) return null;
  const match = /sebagai\s+([a-z\s]{3,40})/i.exec(reason);
  return match ? detectRoleKey(match[1]) : null;
}

export function getCategoryFromActivity(activity?: string | null): string | null {
  if (!activity) return null;
  const lower = activity.toLowerCase();

  if (UINSU_CATEGORIES.seminar.some(k => lower.includes(k))) return 'Seminar';
  if (UINSU_CATEGORIES.workshop.some(k => lower.includes(k))) return 'Workshop';
  if (UINSU_CATEGORIES.competition.some(k => lower.includes(k))) return 'Competition';
  if (UINSU_CATEGORIES.certification.some(k => lower.includes(k))) return 'Certification';
  if (UINSU_CATEGORIES.committee.some(k => lower.includes(k))) return 'Committee';
  if (UINSU_CATEGORIES.organization.some(k => lower.includes(k))) return 'Organization';
  if (UINSU_CATEGORIES.religious_events.some(k => lower.includes(k))) return 'Religious';
  if (UINSU_CATEGORIES.moral_activities.some(k => lower.includes(k))) return 'Moral';
  if (UINSU_CATEGORIES.reasoning_activities.some(k => lower.includes(k))) return 'Reasoning';
  if (UINSU_CATEGORIES.general_skills.some(k => lower.includes(k))) return 'GeneralSkill';
  if (UINSU_CATEGORIES.specific_skills.some(k => lower.includes(k))) return 'SpecificSkill';

  return null;
}

export function normalizeCategory(value?: string | null): string | null {
  if (!value) return null;
  const lower = value.trim().toLowerCase();
  if (lower === '' || lower === 'null') return null;
  return CATEGORY_ALIASES[lower] ?? getCategoryFromActivity(lower);
}

function roleWeight(level: string | null, role: string | null): number | null {
  if (!level || !role) return null;
  if (level === 'international') return null;

  const levelWeights = UINSU_WEIGHTS[level as WeightedLevel];
  if (!levelWeights) return null;

  return levelWeights[role as RoleKey] ?? null;
}

export function getWeightFromRules(
  category: string | null,
  level: LevelKey | string | null,
  role: RoleKey | string | null,
  durationHours?: number | null
): number {
  const lowerCategory = (category ?? '').toLowerCase();
  const lowerLevel = (level ?? '').toLowerCase();
  const hours = durationHours ?? undefined;

  if (lowerCategory === 'seminar' || lowerCategory === 'webinar') {
    return 1;
  }

  if (lowerCategory === 'workshop') {
    return hours && hours > 8 ? 2 : 1;
  }

  if (lowerCategory === 'competition' || lowerCategory === 'lomba') {
    if (lowerLevel === 'international' || lowerLevel === 'internasional') return 3;
    if (lowerLevel === 'national' || lowerLevel === 'nasional') return 2;
    return 1;
  }

  if (lowerCategory === 'certification') {
    return 3;
  }

  if (lowerCategory === 'religious' || lowerCategory === 'moral' || lowerCategory === 'reasoning') {
    return roleWeight(level, role) ?? 1;
  }

  if (lowerCategory === 'generalskill' || lowerCategory === 'specificskill') {
    return 2;
  }

  return 1;
}
