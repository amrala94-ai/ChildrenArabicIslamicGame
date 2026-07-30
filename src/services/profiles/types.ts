export interface ChildProfile {
  id: string;
  name: string;
  avatarId: string;
  createdAt: number;
  totalStars: number;
  badges: string[];
  lastPlayedAt: number;
}

export const AVATAR_OPTIONS = [
  { id: 'lion', emoji: '🦁', label: 'أسد' },
  { id: 'rabbit', emoji: '🐰', label: 'أرنب' },
  { id: 'cat', emoji: '🐱', label: 'قطة' },
  { id: 'dog', emoji: '🐶', label: 'كلب' },
  { id: 'bird', emoji: '🐦', label: 'عصفور' },
  { id: 'butterfly', emoji: '🦋', label: 'فراشة' },
  { id: 'fish', emoji: '🐠', label: 'سمكة' },
  { id: 'monkey', emoji: '🐵', label: 'قرد' },
  { id: 'star', emoji: '⭐', label: 'نجمة' },
  { id: 'sun', emoji: '☀️', label: 'شمس' },
  { id: 'moon', emoji: '🌙', label: 'قمر' },
  { id: 'flower', emoji: '🌸', label: 'زهرة' },
];
