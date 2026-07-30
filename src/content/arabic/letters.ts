export interface DiacriticVariant {
  diacritic: 'fatha' | 'kasra' | 'damma' | 'sukun' | 'shadda' | 'tanween-fath' | 'tanween-kasr' | 'tanween-damm';
  result: string;
}

export interface ArabicLetter {
  id: string;
  isolated: string;
  initial: string | null;
  medial: string | null;
  final: string | null;
  name: string;
  phonetic: string;
  shapeGroup: number;
  isSunLetter: boolean;
  diacriticVariants: DiacriticVariant[];
  /** An example word starting with this letter sound, for TTS context */
  exampleWord: string;
}

export const ARABIC_LETTERS: ArabicLetter[] = [
  {
    id: 'alif', isolated: 'ا', initial: null, medial: null, final: 'ـا',
    name: 'ألف', phonetic: 'a', shapeGroup: 1, isSunLetter: false,
    exampleWord: 'أرنب',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'أَ' }, { diacritic: 'kasra', result: 'إِ' }, { diacritic: 'damma', result: 'أُ' },
    ],
  },
  {
    id: 'ba', isolated: 'ب', initial: 'بـ', medial: 'ـبـ', final: 'ـب',
    name: 'باء', phonetic: 'b', shapeGroup: 2, isSunLetter: false,
    exampleWord: 'بطة',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'بَ' }, { diacritic: 'kasra', result: 'بِ' }, { diacritic: 'damma', result: 'بُ' },
      { diacritic: 'sukun', result: 'بْ' }, { diacritic: 'shadda', result: 'بَّ' },
    ],
  },
  {
    id: 'ta', isolated: 'ت', initial: 'تـ', medial: 'ـتـ', final: 'ـت',
    name: 'تاء', phonetic: 't', shapeGroup: 2, isSunLetter: true,
    exampleWord: 'تفاح',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'تَ' }, { diacritic: 'kasra', result: 'تِ' }, { diacritic: 'damma', result: 'تُ' },
      { diacritic: 'sukun', result: 'تْ' }, { diacritic: 'shadda', result: 'تَّ' },
    ],
  },
  {
    id: 'tha', isolated: 'ث', initial: 'ثـ', medial: 'ـثـ', final: 'ـث',
    name: 'ثاء', phonetic: 'th', shapeGroup: 2, isSunLetter: true,
    exampleWord: 'ثلج',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'ثَ' }, { diacritic: 'kasra', result: 'ثِ' }, { diacritic: 'damma', result: 'ثُ' },
    ],
  },
  {
    id: 'jeem', isolated: 'ج', initial: 'جـ', medial: 'ـجـ', final: 'ـج',
    name: 'جيم', phonetic: 'j', shapeGroup: 3, isSunLetter: false,
    exampleWord: 'جمل',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'جَ' }, { diacritic: 'kasra', result: 'جِ' }, { diacritic: 'damma', result: 'جُ' },
    ],
  },
  {
    id: 'haa', isolated: 'ح', initial: 'حـ', medial: 'ـحـ', final: 'ـح',
    name: 'حاء', phonetic: 'ḥ', shapeGroup: 3, isSunLetter: false,
    exampleWord: 'حصان',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'حَ' }, { diacritic: 'kasra', result: 'حِ' }, { diacritic: 'damma', result: 'حُ' },
    ],
  },
  {
    id: 'kha', isolated: 'خ', initial: 'خـ', medial: 'ـخـ', final: 'ـخ',
    name: 'خاء', phonetic: 'kh', shapeGroup: 3, isSunLetter: false,
    exampleWord: 'خروف',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'خَ' }, { diacritic: 'kasra', result: 'خِ' }, { diacritic: 'damma', result: 'خُ' },
    ],
  },
  {
    id: 'dal', isolated: 'د', initial: null, medial: null, final: 'ـد',
    name: 'دال', phonetic: 'd', shapeGroup: 4, isSunLetter: true,
    exampleWord: 'ديك',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'دَ' }, { diacritic: 'kasra', result: 'دِ' }, { diacritic: 'damma', result: 'دُ' },
    ],
  },
  {
    id: 'thal', isolated: 'ذ', initial: null, medial: null, final: 'ـذ',
    name: 'ذال', phonetic: 'dh', shapeGroup: 4, isSunLetter: true,
    exampleWord: 'ذئب',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'ذَ' }, { diacritic: 'kasra', result: 'ذِ' }, { diacritic: 'damma', result: 'ذُ' },
    ],
  },
  {
    id: 'ra', isolated: 'ر', initial: null, medial: null, final: 'ـر',
    name: 'راء', phonetic: 'r', shapeGroup: 5, isSunLetter: true,
    exampleWord: 'رمان',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'رَ' }, { diacritic: 'kasra', result: 'رِ' }, { diacritic: 'damma', result: 'رُ' },
    ],
  },
  {
    id: 'zay', isolated: 'ز', initial: null, medial: null, final: 'ـز',
    name: 'زاي', phonetic: 'z', shapeGroup: 5, isSunLetter: true,
    exampleWord: 'زهرة',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'زَ' }, { diacritic: 'kasra', result: 'زِ' }, { diacritic: 'damma', result: 'زُ' },
    ],
  },
  {
    id: 'seen', isolated: 'س', initial: 'سـ', medial: 'ـسـ', final: 'ـس',
    name: 'سين', phonetic: 's', shapeGroup: 6, isSunLetter: true,
    exampleWord: 'سمكة',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'سَ' }, { diacritic: 'kasra', result: 'سِ' }, { diacritic: 'damma', result: 'سُ' },
    ],
  },
  {
    id: 'sheen', isolated: 'ش', initial: 'شـ', medial: 'ـشـ', final: 'ـش',
    name: 'شين', phonetic: 'sh', shapeGroup: 6, isSunLetter: true,
    exampleWord: 'شمس',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'شَ' }, { diacritic: 'kasra', result: 'شِ' }, { diacritic: 'damma', result: 'شُ' },
    ],
  },
  {
    id: 'sad', isolated: 'ص', initial: 'صـ', medial: 'ـصـ', final: 'ـص',
    name: 'صاد', phonetic: 'ṣ', shapeGroup: 7, isSunLetter: true,
    exampleWord: 'صقر',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'صَ' }, { diacritic: 'kasra', result: 'صِ' }, { diacritic: 'damma', result: 'صُ' },
    ],
  },
  {
    id: 'dad', isolated: 'ض', initial: 'ضـ', medial: 'ـضـ', final: 'ـض',
    name: 'ضاد', phonetic: 'ḍ', shapeGroup: 7, isSunLetter: true,
    exampleWord: 'ضفدع',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'ضَ' }, { diacritic: 'kasra', result: 'ضِ' }, { diacritic: 'damma', result: 'ضُ' },
    ],
  },
  {
    id: 'tah', isolated: 'ط', initial: 'طـ', medial: 'ـطـ', final: 'ـط',
    name: 'طاء', phonetic: 'ṭ', shapeGroup: 8, isSunLetter: true,
    exampleWord: 'طائر',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'طَ' }, { diacritic: 'kasra', result: 'طِ' }, { diacritic: 'damma', result: 'طُ' },
    ],
  },
  {
    id: 'dha', isolated: 'ظ', initial: 'ظـ', medial: 'ـظـ', final: 'ـظ',
    name: 'ظاء', phonetic: 'ẓ', shapeGroup: 8, isSunLetter: true,
    exampleWord: 'ظبي',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'ظَ' }, { diacritic: 'kasra', result: 'ظِ' }, { diacritic: 'damma', result: 'ظُ' },
    ],
  },
  {
    id: 'ayn', isolated: 'ع', initial: 'عـ', medial: 'ـعـ', final: 'ـع',
    name: 'عين', phonetic: 'ʿ', shapeGroup: 9, isSunLetter: false,
    exampleWord: 'عنب',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'عَ' }, { diacritic: 'kasra', result: 'عِ' }, { diacritic: 'damma', result: 'عُ' },
    ],
  },
  {
    id: 'ghayn', isolated: 'غ', initial: 'غـ', medial: 'ـغـ', final: 'ـغ',
    name: 'غين', phonetic: 'gh', shapeGroup: 9, isSunLetter: false,
    exampleWord: 'غزال',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'غَ' }, { diacritic: 'kasra', result: 'غِ' }, { diacritic: 'damma', result: 'غُ' },
    ],
  },
  {
    id: 'fa', isolated: 'ف', initial: 'فـ', medial: 'ـفـ', final: 'ـف',
    name: 'فاء', phonetic: 'f', shapeGroup: 10, isSunLetter: false,
    exampleWord: 'فراشة',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'فَ' }, { diacritic: 'kasra', result: 'فِ' }, { diacritic: 'damma', result: 'فُ' },
    ],
  },
  {
    id: 'qaf', isolated: 'ق', initial: 'قـ', medial: 'ـقـ', final: 'ـق',
    name: 'قاف', phonetic: 'q', shapeGroup: 10, isSunLetter: false,
    exampleWord: 'قمر',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'قَ' }, { diacritic: 'kasra', result: 'قِ' }, { diacritic: 'damma', result: 'قُ' },
    ],
  },
  {
    id: 'kaf', isolated: 'ك', initial: 'كـ', medial: 'ـكـ', final: 'ـك',
    name: 'كاف', phonetic: 'k', shapeGroup: 11, isSunLetter: false,
    exampleWord: 'كلب',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'كَ' }, { diacritic: 'kasra', result: 'كِ' }, { diacritic: 'damma', result: 'كُ' },
    ],
  },
  {
    id: 'lam', isolated: 'ل', initial: 'لـ', medial: 'ـلـ', final: 'ـل',
    name: 'لام', phonetic: 'l', shapeGroup: 12, isSunLetter: true,
    exampleWord: 'ليمون',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'لَ' }, { diacritic: 'kasra', result: 'لِ' }, { diacritic: 'damma', result: 'لُ' },
    ],
  },
  {
    id: 'meem', isolated: 'م', initial: 'مـ', medial: 'ـمـ', final: 'ـم',
    name: 'ميم', phonetic: 'm', shapeGroup: 13, isSunLetter: false,
    exampleWord: 'موز',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'مَ' }, { diacritic: 'kasra', result: 'مِ' }, { diacritic: 'damma', result: 'مُ' },
    ],
  },
  {
    id: 'noon', isolated: 'ن', initial: 'نـ', medial: 'ـنـ', final: 'ـن',
    name: 'نون', phonetic: 'n', shapeGroup: 14, isSunLetter: true,
    exampleWord: 'نجمة',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'نَ' }, { diacritic: 'kasra', result: 'نِ' }, { diacritic: 'damma', result: 'نُ' },
    ],
  },
  {
    id: 'ha', isolated: 'ه', initial: 'هـ', medial: 'ـهـ', final: 'ـه',
    name: 'هاء', phonetic: 'h', shapeGroup: 15, isSunLetter: false,
    exampleWord: 'هرم',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'هَ' }, { diacritic: 'kasra', result: 'هِ' }, { diacritic: 'damma', result: 'هُ' },
    ],
  },
  {
    id: 'waw', isolated: 'و', initial: null, medial: null, final: 'ـو',
    name: 'واو', phonetic: 'w', shapeGroup: 16, isSunLetter: false,
    exampleWord: 'وردة',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'وَ' }, { diacritic: 'kasra', result: 'وِ' }, { diacritic: 'damma', result: 'وُ' },
    ],
  },
  {
    id: 'ya', isolated: 'ي', initial: 'يـ', medial: 'ـيـ', final: 'ـي',
    name: 'ياء', phonetic: 'y', shapeGroup: 17, isSunLetter: true,
    exampleWord: 'يد',
    diacriticVariants: [
      { diacritic: 'fatha', result: 'يَ' }, { diacritic: 'kasra', result: 'يِ' }, { diacritic: 'damma', result: 'يُ' },
    ],
  },
];

export function getLetterById(id: string): ArabicLetter | undefined {
  return ARABIC_LETTERS.find((l) => l.id === id);
}

export function getLettersByShapeGroup(group: number): ArabicLetter[] {
  return ARABIC_LETTERS.filter((l) => l.shapeGroup === group);
}

export function getSunLetters(): ArabicLetter[] {
  return ARABIC_LETTERS.filter((l) => l.isSunLetter);
}

export function getMoonLetters(): ArabicLetter[] {
  return ARABIC_LETTERS.filter((l) => !l.isSunLetter);
}
