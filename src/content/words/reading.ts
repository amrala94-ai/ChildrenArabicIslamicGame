export interface ReadingWord {
  id: string;
  arabic: string;
  letters: string[];       // Individual letters for building/scrambling
  transliteration: string;
  meaning: string;
  length: 2 | 3 | 4 | 5;
  category: string;
  emoji: string;
}

/** Simple 3-5 letter Arabic words for reading practice, grouped by length */
export const READING_WORDS: ReadingWord[] = [
  // === 3-letter words ===
  { id: 'r3-1', arabic: 'أَسَد', letters: ['أ', 'س', 'د'], transliteration: 'asad', meaning: 'lion', length: 3, category: 'animals', emoji: '🦁' },
  { id: 'r3-2', arabic: 'قَلَم', letters: ['ق', 'ل', 'م'], transliteration: 'qalam', meaning: 'pen', length: 3, category: 'objects', emoji: '🖊️' },
  { id: 'r3-3', arabic: 'جَمَل', letters: ['ج', 'م', 'ل'], transliteration: 'jamal', meaning: 'camel', length: 3, category: 'animals', emoji: '🐪' },
  { id: 'r3-4', arabic: 'قَمَر', letters: ['ق', 'م', 'ر'], transliteration: 'qamar', meaning: 'moon', length: 3, category: 'nature', emoji: '🌙' },
  { id: 'r3-5', arabic: 'شَمْس', letters: ['ش', 'م', 'س'], transliteration: 'shams', meaning: 'sun', length: 3, category: 'nature', emoji: '☀️' },
  { id: 'r3-6', arabic: 'نَجْم', letters: ['ن', 'ج', 'م'], transliteration: 'najm', meaning: 'star', length: 3, category: 'nature', emoji: '⭐' },
  { id: 'r3-7', arabic: 'بَحْر', letters: ['ب', 'ح', 'ر'], transliteration: 'bahr', meaning: 'sea', length: 3, category: 'nature', emoji: '🌊' },
  { id: 'r3-8', arabic: 'طَعَام', letters: ['ط', 'ع', 'ا', 'م'], transliteration: 'ta\'am', meaning: 'food', length: 4, category: 'food', emoji: '🍽️' },
  { id: 'r3-9', arabic: 'كِتَاب', letters: ['ك', 'ت', 'ا', 'ب'], transliteration: 'kitab', meaning: 'book', length: 4, category: 'objects', emoji: '📖' },
  { id: 'r3-10', arabic: 'بَاب', letters: ['ب', 'ا', 'ب'], transliteration: 'bab', meaning: 'door', length: 3, category: 'objects', emoji: '🚪' },
  // === 4-letter words ===
  { id: 'r4-1', arabic: 'مَدْرَسَة', letters: ['م', 'د', 'ر', 'س', 'ة'], transliteration: 'madrasa', meaning: 'school', length: 5, category: 'places', emoji: '🏫' },
  { id: 'r4-2', arabic: 'وَرْدَة', letters: ['و', 'ر', 'د', 'ة'], transliteration: 'warda', meaning: 'flower', length: 4, category: 'nature', emoji: '🌸' },
  { id: 'r4-3', arabic: 'نَخْلَة', letters: ['ن', 'خ', 'ل', 'ة'], transliteration: 'nakhla', meaning: 'palm tree', length: 4, category: 'nature', emoji: '🌴' },
  { id: 'r4-4', arabic: 'تُفَّاح', letters: ['ت', 'ف', 'ا', 'ح'], transliteration: 'tuffah', meaning: 'apple', length: 4, category: 'food', emoji: '🍎' },
  { id: 'r4-5', arabic: 'عِنَب', letters: ['ع', 'ن', 'ب'], transliteration: '\'inab', meaning: 'grapes', length: 3, category: 'food', emoji: '🍇' },
  { id: 'r4-6', arabic: 'حَلِيب', letters: ['ح', 'ل', 'ي', 'ب'], transliteration: 'halib', meaning: 'milk', length: 4, category: 'food', emoji: '🥛' },
  { id: 'r4-7', arabic: 'خُبْز', letters: ['خ', 'ب', 'ز'], transliteration: 'khubz', meaning: 'bread', length: 3, category: 'food', emoji: '🍞' },
  { id: 'r4-8', arabic: 'بَيْت', letters: ['ب', 'ي', 'ت'], transliteration: 'bayt', meaning: 'house', length: 3, category: 'places', emoji: '🏠' },
  { id: 'r4-9', arabic: 'مِفْتَاح', letters: ['م', 'ف', 'ت', 'ا', 'ح'], transliteration: 'miftah', meaning: 'key', length: 5, category: 'objects', emoji: '🔑' },
  { id: 'r4-10', arabic: 'قَلْب', letters: ['ق', 'ل', 'ب'], transliteration: 'qalb', meaning: 'heart', length: 3, category: 'body', emoji: '❤️' },
  // === 5-letter words ===
  { id: 'r5-1', arabic: 'فَرَاشَة', letters: ['ف', 'ر', 'ا', 'ش', 'ة'], transliteration: 'farasha', meaning: 'butterfly', length: 5, category: 'animals', emoji: '🦋' },
  { id: 'r5-2', arabic: 'سَمَكَة', letters: ['س', 'م', 'ك', 'ة'], transliteration: 'samaka', meaning: 'fish', length: 4, category: 'animals', emoji: '🐠' },
  { id: 'r5-3', arabic: 'مِظَلَّة', letters: ['م', 'ظ', 'ل', 'ة'], transliteration: 'mizalla', meaning: 'umbrella', length: 4, category: 'objects', emoji: '☂️' },
  { id: 'r5-4', arabic: 'شَجَرَة', letters: ['ش', 'ج', 'ر', 'ة'], transliteration: 'shajara', meaning: 'tree', length: 4, category: 'nature', emoji: '🌳' },
  { id: 'r5-5', arabic: 'سَاعَة', letters: ['س', 'ا', 'ع', 'ة'], transliteration: 'sa\'a', meaning: 'clock', length: 4, category: 'objects', emoji: '⏰' },
  { id: 'r5-6', arabic: 'سَرِير', letters: ['س', 'ر', 'ي', 'ر'], transliteration: 'sareer', meaning: 'bed', length: 4, category: 'objects', emoji: '🛏️' },
  { id: 'r5-7', arabic: 'لَيْمُون', letters: ['ل', 'ي', 'م', 'و', 'ن'], transliteration: 'laymoon', meaning: 'lemon', length: 5, category: 'food', emoji: '🍋' },
  { id: 'r5-8', arabic: 'عُصْفُور', letters: ['ع', 'ص', 'ف', 'و', 'ر'], transliteration: '\'usfur', meaning: 'sparrow', length: 5, category: 'animals', emoji: '🐦' },
  { id: 'r5-9', arabic: 'زَهْرَة', letters: ['ز', 'ه', 'ر', 'ة'], transliteration: 'zahra', meaning: 'flower', length: 4, category: 'nature', emoji: '🌺' },
  { id: 'r5-10', arabic: 'قِطَّة', letters: ['ق', 'ط', 'ة'], transliteration: 'qitta', meaning: 'cat', length: 3, category: 'animals', emoji: '🐱' },
  // Additional simple words
  { id: 'r6-1', arabic: 'يَد', letters: ['ي', 'د'], transliteration: 'yad', meaning: 'hand', length: 2, category: 'body', emoji: '✋' },
  { id: 'r6-2', arabic: 'فَم', letters: ['ف', 'م'], transliteration: 'fam', meaning: 'mouth', length: 2, category: 'body', emoji: '👄' },
  { id: 'r6-3', arabic: 'أُذُن', letters: ['أ', 'ذ', 'ن'], transliteration: 'udhun', meaning: 'ear', length: 3, category: 'body', emoji: '👂' },
  { id: 'r6-4', arabic: 'عَيْن', letters: ['ع', 'ي', 'ن'], transliteration: '\'ayn', meaning: 'eye', length: 3, category: 'body', emoji: '👁️' },
  { id: 'r6-5', arabic: 'رِجْل', letters: ['ر', 'ج', 'ل'], transliteration: 'rijl', meaning: 'leg', length: 3, category: 'body', emoji: '🦵' },
  { id: 'r6-6', arabic: 'أَرْنَب', letters: ['أ', 'ر', 'ن', 'ب'], transliteration: 'arnab', meaning: 'rabbit', length: 4, category: 'animals', emoji: '🐰' },
  { id: 'r6-7', arabic: 'بَقَرَة', letters: ['ب', 'ق', 'ر', 'ة'], transliteration: 'baqara', meaning: 'cow', length: 4, category: 'animals', emoji: '🐄' },
  { id: 'r6-8', arabic: 'نَمْلَة', letters: ['ن', 'م', 'ل', 'ة'], transliteration: 'namla', meaning: 'ant', length: 4, category: 'animals', emoji: '🐜' },
  { id: 'r6-9', arabic: 'نَحْلَة', letters: ['ن', 'ح', 'ل', 'ة'], transliteration: 'nahla', meaning: 'bee', length: 4, category: 'animals', emoji: '🐝' },
  { id: 'r6-10', arabic: 'حِصَان', letters: ['ح', 'ص', 'ا', 'ن'], transliteration: 'hisan', meaning: 'horse', length: 4, category: 'animals', emoji: '🐴' },
];

export function getWordsByLength(length: number): ReadingWord[] {
  return READING_WORDS.filter((w) => w.length === length);
}

export function getWordsByMaxLength(maxLength: number): ReadingWord[] {
  return READING_WORDS.filter((w) => w.length <= maxLength);
}
