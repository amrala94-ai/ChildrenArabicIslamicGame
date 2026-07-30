export interface ArabicNumber {
  value: number;
  numeral: string;
  word: string;
  wordLatin: string;
}

export const ARABIC_NUMBERS: ArabicNumber[] = [
  { value: 0, numeral: '٠', word: 'صفر', wordLatin: 'sifr' },
  { value: 1, numeral: '١', word: 'واحد', wordLatin: 'wāḥid' },
  { value: 2, numeral: '٢', word: 'اثنان', wordLatin: 'ithnān' },
  { value: 3, numeral: '٣', word: 'ثلاثة', wordLatin: 'thalātha' },
  { value: 4, numeral: '٤', word: 'أربعة', wordLatin: 'arbaʿa' },
  { value: 5, numeral: '٥', word: 'خمسة', wordLatin: 'khamsa' },
  { value: 6, numeral: '٦', word: 'ستة', wordLatin: 'sitta' },
  { value: 7, numeral: '٧', word: 'سبعة', wordLatin: 'sabʿa' },
  { value: 8, numeral: '٨', word: 'ثمانية', wordLatin: 'thamāniya' },
  { value: 9, numeral: '٩', word: 'تسعة', wordLatin: 'tisʿa' },
  { value: 10, numeral: '١٠', word: 'عشرة', wordLatin: 'ʿashara' },
  { value: 11, numeral: '١١', word: 'أحد عشر', wordLatin: 'aḥad ʿashar' },
  { value: 12, numeral: '١٢', word: 'اثنا عشر', wordLatin: 'ithnā ʿashar' },
  { value: 13, numeral: '١٣', word: 'ثلاثة عشر', wordLatin: 'thalāthata ʿashar' },
  { value: 14, numeral: '١٤', word: 'أربعة عشر', wordLatin: 'arbaʿata ʿashar' },
  { value: 15, numeral: '١٥', word: 'خمسة عشر', wordLatin: 'khamsata ʿashar' },
  { value: 16, numeral: '١٦', word: 'ستة عشر', wordLatin: 'sittata ʿashar' },
  { value: 17, numeral: '١٧', word: 'سبعة عشر', wordLatin: 'sabʿata ʿashar' },
  { value: 18, numeral: '١٨', word: 'ثمانية عشر', wordLatin: 'thamāniyata ʿashar' },
  { value: 19, numeral: '١٩', word: 'تسعة عشر', wordLatin: 'tisʿata ʿashar' },
  { value: 20, numeral: '٢٠', word: 'عشرون', wordLatin: 'ʿishrūn' },
  { value: 30, numeral: '٣٠', word: 'ثلاثون', wordLatin: 'thalāthūn' },
  { value: 40, numeral: '٤٠', word: 'أربعون', wordLatin: 'arbaʿūn' },
  { value: 50, numeral: '٥٠', word: 'خمسون', wordLatin: 'khamsūn' },
  { value: 60, numeral: '٦٠', word: 'ستون', wordLatin: 'sittūn' },
  { value: 70, numeral: '٧٠', word: 'سبعون', wordLatin: 'sabʿūn' },
  { value: 80, numeral: '٨٠', word: 'ثمانون', wordLatin: 'thamānūn' },
  { value: 90, numeral: '٩٠', word: 'تسعون', wordLatin: 'tisʿūn' },
  { value: 100, numeral: '١٠٠', word: 'مئة', wordLatin: 'miʾa' },
];

export function getNumberByValue(value: number): ArabicNumber | undefined {
  return ARABIC_NUMBERS.find((n) => n.value === value);
}

export function getNumbersUpTo(max: number): ArabicNumber[] {
  return ARABIC_NUMBERS.filter((n) => n.value <= max);
}
