export interface Surah {
  id: string;
  name: string;
  nameEnglish: string;
  meaning: string;
  surahNumber: number;     // Quranic surah number (1-114)
  verses: string[];        // Arabic text of each verse
  versesCount: number;
  revelation: 'meccan' | 'medinan';
}

/** Short surahs suitable for children to learn */
export const SHORT_SURAHS: Surah[] = [
  {
    id: 'fatiha',
    name: 'الفاتحة',
    nameEnglish: 'Al-Fatiha',
    meaning: 'الفاتحة (الافتتاحية)',
    surahNumber: 1,
    versesCount: 7,
    revelation: 'meccan',
    verses: [
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
      'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
      'الرَّحْمَٰنِ الرَّحِيمِ',
      'مَالِكِ يَوْمِ الدِّينِ',
      'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ',
      'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ',
      'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    ],
  },
  {
    id: 'ikhlas',
    name: 'الإخلاص',
    nameEnglish: 'Al-Ikhlas',
    meaning: 'الإخلاص (التوحيد)',
    surahNumber: 112,
    versesCount: 4,
    revelation: 'meccan',
    verses: [
      'قُلْ هُوَ اللَّهُ أَحَدٌ',
      'اللَّهُ الصَّمَدُ',
      'لَمْ يَلِدْ وَلَمْ يُولَدْ',
      'وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
    ],
  },
  {
    id: 'falaq',
    name: 'الفلق',
    nameEnglish: 'Al-Falaq',
    meaning: 'الفلق (الصبح)',
    surahNumber: 113,
    versesCount: 5,
    revelation: 'meccan',
    verses: [
      'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ',
      'مِنْ شَرِّ مَا خَلَقَ',
      'وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ',
      'وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ',
      'وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ',
    ],
  },
  {
    id: 'nas',
    name: 'الناس',
    nameEnglish: 'An-Nas',
    meaning: 'الناس (البشر)',
    surahNumber: 114,
    versesCount: 6,
    revelation: 'meccan',
    verses: [
      'قُلْ أَعُوذُ بِرَبِّ النَّاسِ',
      'مَلِكِ النَّاسِ',
      'إِلَٰهِ النَّاسِ',
      'مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ',
      'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ',
      'مِنَ الْجِنَّةِ وَالنَّاسِ',
    ],
  },
  {
    id: 'kawthar',
    name: 'الكوثر',
    nameEnglish: 'Al-Kawthar',
    meaning: 'الكوثر (نهر في الجنة)',
    surahNumber: 108,
    versesCount: 3,
    revelation: 'meccan',
    verses: [
      'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ',
      'فَصَلِّ لِرَبِّكَ وَانْحَرْ',
      'إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ',
    ],
  },
  {
    id: 'asr',
    name: 'العصر',
    nameEnglish: 'Al-Asr',
    meaning: 'العصر (الزمان)',
    surahNumber: 103,
    versesCount: 3,
    revelation: 'meccan',
    verses: [
      'وَالْعَصْرِ',
      'إِنَّ الْإِنْسَانَ لَفِي خُسْرٍ',
      'إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ',
    ],
  },
  {
    id: 'nasr',
    name: 'النصر',
    nameEnglish: 'An-Nasr',
    meaning: 'النصر (الفتح)',
    surahNumber: 110,
    versesCount: 3,
    revelation: 'medinan',
    verses: [
      'إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ',
      'وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا',
      'فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ ۚ إِنَّهُ كَانَ تَوَّابًا',
    ],
  },
  {
    id: 'masad',
    name: 'المسد',
    nameEnglish: 'Al-Masad',
    meaning: 'المسد (الحبل من ليف)',
    surahNumber: 111,
    versesCount: 5,
    revelation: 'meccan',
    verses: [
      'تَبَّتْ يَدَا أَبِي لَهَبٍ وَتَبَّ',
      'مَا أَغْنَىٰ عَنْهُ مَالُهُ وَمَا كَسَبَ',
      'سَيَصْلَىٰ نَارًا ذَاتَ لَهَبٍ',
      'وَامْرَأَتُهُ حَمَّالَةَ الْحَطَبِ',
      'فِي جِيدِهَا حَبْلٌ مِنْ مَسَدٍ',
    ],
  },
];

export function getSurahById(id: string): Surah | undefined {
  return SHORT_SURAHS.find((s) => s.id === id);
}
