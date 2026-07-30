export interface Dua {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  situation: string;
  category: 'daily' | 'food' | 'sleep' | 'travel' | 'bathroom' | 'mosque' | 'morning' | 'evening';
}

export const DAILY_DUAS: Dua[] = [
  // Morning & Evening
  {
    id: 'morning',
    title: 'دعاء الصباح',
    arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
    transliteration: 'Asbahna wa asbahal mulku lillah, wal hamdu lillah, la ilaha illallah wahdahu la sharika lah',
    meaning: 'نسأل الله أن يبارك لنا في صباحنا',
    situation: 'عند الاستيقاظ في الصباح',
    category: 'morning',
  },
  {
    id: 'evening',
    title: 'دعاء المساء',
    arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
    transliteration: 'Amsayna wa amsal mulku lillah, wal hamdu lillah, la ilaha illallah wahdahu la sharika lah',
    meaning: 'نسأل الله أن يحفظنا في ليلتنا',
    situation: 'عند حلول المساء',
    category: 'evening',
  },
  // Before & After Eating
  {
    id: 'before-eating',
    title: 'قبل الأكل',
    arabic: 'بِسْمِ اللَّهِ',
    transliteration: 'Bismillah',
    meaning: 'باسم الله نأكل',
    situation: 'قبل البدء في الأكل',
    category: 'food',
  },
  {
    id: 'after-eating',
    title: 'بعد الأكل',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَٰذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
    transliteration: 'Alhamdu lillahil-ladhi at\'amani hadha wa razaqanihi min ghayri hawlin minni wa la quwwah',
    meaning: 'نشكر الله على نعمة الطعام',
    situation: 'بعد الانتهاء من الأكل',
    category: 'food',
  },
  // Sleep
  {
    id: 'before-sleep',
    title: 'قبل النوم',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'Bismika Allahumma amutu wa ahya',
    meaning: 'باسمك يا الله ننام ونستيقظ',
    situation: 'عند النوم',
    category: 'sleep',
  },
  {
    id: 'waking-up',
    title: 'الاستيقاظ من النوم',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    transliteration: 'Alhamdu lillahil-ladhi ahyana ba\'da ma amatana wa ilayhin-nushur',
    meaning: 'نشكر الله الذي أيقظنا من نومنا',
    situation: 'عند الاستيقاظ من النوم',
    category: 'morning',
  },
  // Entering & Leaving
  {
    id: 'entering-bathroom',
    title: 'دخول الخلاء',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ',
    transliteration: 'Allahumma inni a\'udhu bika minal khubuthi wal khaba\'ith',
    meaning: 'نستعيذ بالله عند دخول الحمام',
    situation: 'قبل دخول الحمام',
    category: 'bathroom',
  },
  {
    id: 'leaving-house',
    title: 'الخروج من المنزل',
    arabic: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    transliteration: 'Bismillah, tawakkaltu \'ala Allah, wa la hawla wa la quwwata illa billah',
    meaning: 'نخرج متوكلين على الله',
    situation: 'عند الخروج من المنزل',
    category: 'travel',
  },
  {
    id: 'entering-mosque',
    title: 'دخول المسجد',
    arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    transliteration: 'Allahumma iftah li abwaba rahmatik',
    meaning: 'نسأل الله أن يفتح لنا أبواب رحمته',
    situation: 'عند دخول المسجد',
    category: 'mosque',
  },
  // Protection
  {
    id: 'ayatul-kursi-intro',
    title: 'فضل آية الكرسي',
    arabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ...',
    transliteration: 'Allahu la ilaha illa huwal hayyul qayyum...',
    meaning: 'أعظم آية في القرآن للحفظ والحماية',
    situation: 'للحماية والحفظ',
    category: 'daily',
  },
];

export function getDuaById(id: string): Dua | undefined {
  return DAILY_DUAS.find((d) => d.id === id);
}

export function getDuasByCategory(category: string): Dua[] {
  return DAILY_DUAS.filter((d) => d.category === category);
}
