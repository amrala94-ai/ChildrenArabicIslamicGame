export const CATEGORY_META = {
  letters: { title: 'الحروف', icon: 'book-open', color: 'var(--color-coral)' },
  numbers: { title: 'الأرقام', icon: 'hash', color: 'var(--color-sky)' },
  'words-saying': { title: 'النطق', icon: 'mic', color: 'var(--color-grass)' },
  'words-hearing': { title: 'الاستماع', icon: 'ear', color: 'var(--color-berry)' },
  reading: { title: 'القراءة', icon: 'book-open', color: 'var(--color-peach)' },
  islamic: { title: 'إسلاميات', icon: 'star', color: 'var(--color-grass)' },
} as const;

export const DIFFICULTY_LABELS = {
  beginner: 'مبتدئ',
  intermediate: 'متوسط',
  advanced: 'متقدم',
} as const;

export const STORAGE_KEYS = {
  PROFILES: 'arabic-game-profiles',
  ACTIVE_PROFILE: 'arabic-game-active-profile',
  PROGRESS: 'arabic-game-progress',
  AUDIO_ENABLED: 'arabic-game-audio-enabled',
} as const;
