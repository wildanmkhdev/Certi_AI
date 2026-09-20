export const UINSU_WEIGHT_RULES = {
  aspects: {
    religious: 'keagamaan dan moral pancasila',
    reasoning: 'penalaran dan idealisme',
    general_skill: 'keterampilan umum',
    specific_skill: 'keterampilan khusus',
  },
  levels: {
    national: 'Nasional',
    regional: 'Regional',
    university: 'Universitas',
    local: 'Lokal',
  },
  roles: {
    participant: 'Peserta',
    officer: 'Petugas/pembawa acara',
    speaker: 'Penceramah',
  },
  weights: {
    [UINSU_WEIGHT_RULES.aspects.religious]: {
      [UINSU_WEIGHT_RULES.levels.national]: {
        [UINSU_WEIGHT_RULES.roles.participant]: 2,
        [UINSU_WEIGHT_RULES.roles.officer]: 3,
        [UINSU_WEIGHT_RULES.roles.speaker]: 5,
      },
      [UINSU_WEIGHT_RULES.levels.regional]: {
        [UINSU_WEIGHT_RULES.roles.participant]: 1,
        [UINSU_WEIGHT_RULES.roles.officer]: 2,
        [UINSU_WEIGHT_RULES.roles.speaker]: 3,
      },
      [UINSU_WEIGHT_RULES.levels.university]: {
        [UINSU_WEIGHT_RULES.roles.participant]: 1,
        [UINSU_WEIGHT_RULES.roles.officer]: 2,
        [UINSU_WEIGHT_RULES.roles.speaker]: 3,
      },
      [UINSU_WEIGHT_RULES.levels.local]: {
        [UINSU_WEIGHT_RULES.roles.participant]: 0.5,
        [UINSU_WEIGHT_RULES.roles.officer]: 1,
        [UINSU_WEIGHT_RULES.roles.speaker]: 2,
      },
    },
    [UINSU_WEIGHT_RULES.aspects.reasoning]: {
      [UINSU_WEIGHT_RULES.levels.national]: {
        [UINSU_WEIGHT_RULES.roles.participant]: 2,
        [UINSU_WEIGHT_RULES.roles.officer]: 3,
        [UINSU_WEIGHT_RULES.roles.speaker]: 5,
      },
      [UINSU_WEIGHT_RULES.levels.regional]: {
        [UINSU_WEIGHT_RULES.roles.participant]: 1,
        [UINSU_WEIGHT_RULES.roles.officer]: 2,
        [UINSU_WEIGHT_RULES.roles.speaker]: 3,
      },
      [UINSU_WEIGHT_RULES.levels.university]: {
        [UINSU_WEIGHT_RULES.roles.participant]: 1,
        [UINSU_WEIGHT_RULES.roles.officer]: 2,
        [UINSU_WEIGHT_RULES.roles.speaker]: 3,
      },
      [UINSU_WEIGHT_RULES.levels.local]: {
        [UINSU_WEIGHT_RULES.roles.participant]: 0.5,
        [UINSU_WEIGHT_RULES.roles.officer]: 1,
        [UINSU_WEIGHT_RULES.roles.speaker]: 2,
      },
    },
    default: {
      workshop_4_8h: 1,
      workshop_over_8h: 2,
      seminar_webinar: 1,
      competition_local: 1,
      competition_national: 2,
      competition_international: 3,
      certification: 3,
    },
  },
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

export const UINSU_ROLE_KEYWORDS = {
  [UINSU_WEIGHT_RULES.roles.participant]: ['peserta', 'ikut serta', 'mengikuti'],
  [UINSU_WEIGHT_RULES.roles.officer]: ['ketua', 'sekretaris', 'bendahara', 'anggota', 'panitia', 'penyelenggara', 'pembawa acara'],
  [UINSU_WEIGHT_RULES.roles.speaker]: ['penceramah', 'narasumber', ' pembicara', 'moderator', 'keynote speaker'],
};

export function detectLevel(text: string): string | null {
  const lower = text.toLowerCase();
  
  if (lower.includes('nasional') || lower.includes('nasional')) return UINSU_WEIGHT_RULES.levels.national;
  if (lower.includes('regional') || lower.includes('propinsi') || lower.includes('provinsi')) return UINSU_WEIGHT_RULES.levels.regional;
  if (lower.includes('universitas') || lower.includes('uinsu') || lower.includes('uinsu')) return UINSU_WEIGHT_RULES.levels.university;
  if (lower.includes('lokal') || lower.includes('kampus') || lower.includes('jurusan') || lower.includes('prodi')) return UINSU_WEIGHT_RULES.levels.local;
  
  return null;
}

export function detectRole(text: string): string | null {
  const lower = text.toLowerCase();
  
  if (UINSU_ROLE_KEYWORDS[UINSU_WEIGHT_RULES.roles.speaker].some(k => lower.includes(k))) return UINSU_WEIGHT_RULES.roles.speaker;
  if (UINSU_ROLE_KEYWORDS[UINSU_WEIGHT_RULES.roles.officer].some(k => lower.includes(k))) return UINSU_WEIGHT_RULES.roles.officer;
  if (UINSU_ROLE_KEYWORDS[UINSU_WEIGHT_RULES.roles.participant].some(k => lower.includes(k))) return UINSU_WEIGHT_RULES.roles.participant;
  
  return null;
}

export function getCategoryFromActivity(activity: string): string {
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
  
  return 'Seminar';
}

export function getWeightFromRules(
  category: string,
  level: string | null,
  role: string | null,
  durationHours?: number
): number {
  const lowerCategory = category.toLowerCase();
  const lowerLevel = level?.toLowerCase();
  
  if (lowerCategory === 'seminar' || lowerCategory === 'webinar') {
    return UINSU_WEIGHT_RULES.weights.default.seminar_webinar;
  }
  
  if (lowerCategory === 'workshop') {
    if (durationHours && durationHours > 8) {
      return UINSU_WEIGHT_RULES.weights.default.workshop_over_8h;
    }
    return UINSU_WEIGHT_RULES.weights.default.workshop_4_8h;
  }
  
  if (lowerCategory === 'competition' || lowerCategory === 'lomba') {
    if (lowerLevel === UINSU_WEIGHT_RULES.levels.national) return UINSU_WEIGHT_RULES.weights.default.competition_national;
    if (lowerLevel === UINSU_WEIGHT_RULES.levels.regional) return UINSU_WEIGHT_RULES.weights.default.competition_local;
    if (lowerLevel === UINSU_WEIGHT_RULES.levels.university) return UINSU_WEIGHT_RULES.weights.default.competition_local;
    if (lowerLevel === UINSU_WEIGHT_RULES.levels.local) return UINSU_WEIGHT_RULES.weights.default.competition_local;
    return UINSU_WEIGHT_RULES.weights.default.competition_local;
  }
  
  if (lowerCategory === 'certification') {
    return UINSU_WEIGHT_RULES.weights.default.certification;
  }
  
  if (lowerCategory === 'religious' || lowerCategory === 'moral') {
    if (level) {
      const levelWeights = UINSU_WEIGHT_RULES.weights[UINSU_WEIGHT_RULES.aspects.religious]?.[level];
      if (levelWeights && role) {
        return levelWeights[role] ?? levelWeights[UINSU_WEIGHT_RULES.roles.participant] ?? 1;
      }
    }
    return 1;
  }
  
  if (lowerCategory === 'reasoning') {
    if (level) {
      const levelWeights = UINSU_WEIGHT_RULES.weights[UINSU_WEIGHT_RULES.aspects.reasoning]?.[level];
      if (levelWeights && role) {
        return levelWeights[role] ?? levelWeights[UINSU_WEIGHT_RULES.roles.participant] ?? 1;
      }
    }
    return 1;
  }
  
  if (lowerCategory === 'generalSkill' || lowerCategory === 'specificSkill') {
    return 2;
  }
  
  return 1;
}
