export interface Pillar {
  id: string;
  title: string;
  description: string;
  category: 'islam' | 'iman';
  icon: string;
  order: number;
}

export const PILLARS_OF_ISLAM: Pillar[] = [
  {
    id: 'shahada',
    title: 'الشهادة',
    description: 'شهادة أن لا إله إلا الله وأن محمداً رسول الله',
    category: 'islam',
    icon: '🤲',
    order: 1,
  },
  {
    id: 'salah',
    title: 'الصلاة',
    description: 'إقامة الصلوات الخمس في أوقاتها',
    category: 'islam',
    icon: '🕌',
    order: 2,
  },
  {
    id: 'zakat',
    title: 'الزكاة',
    description: 'إعطاء الزكاة للفقراء والمحتاجين',
    category: 'islam',
    icon: '💰',
    order: 3,
  },
  {
    id: 'sawm',
    title: 'الصوم',
    description: 'صيام شهر رمضان من طلوع الفجر إلى غروب الشمس',
    category: 'islam',
    icon: '🌙',
    order: 4,
  },
  {
    id: 'hajj',
    title: 'الحج',
    description: 'حج بيت الله الحرام لمن استطاع إليه سبيلاً',
    category: 'islam',
    icon: '🕋',
    order: 5,
  },
];

export const PILLARS_OF_IMAN: Pillar[] = [
  {
    id: 'belief-allah',
    title: 'الإيمان بالله',
    description: 'الإيمان بأن الله هو الخالق الرازق المدبر لكل شيء',
    category: 'iman',
    icon: '☝️',
    order: 1,
  },
  {
    id: 'belief-angels',
    title: 'الإيمان بالملائكة',
    description: 'الإيمان بأن لله ملائكة خلقهم من نور لعبادته وتنفيذ أوامره',
    category: 'iman',
    icon: '👼',
    order: 2,
  },
  {
    id: 'belief-books',
    title: 'الإيمان بالكتب',
    description: 'الإيمان بالكتب التي أنزلها الله على رسله، وآخرها القرآن الكريم',
    category: 'iman',
    icon: '📖',
    order: 3,
  },
  {
    id: 'belief-prophets',
    title: 'الإيمان بالرسل',
    description: 'الإيمان بجميع الرسل والأنبياء، وخاتمهم محمد ﷺ',
    category: 'iman',
    icon: '✨',
    order: 4,
  },
  {
    id: 'belief-day',
    title: 'الإيمان باليوم الآخر',
    description: 'الإيمان بيوم القيامة والحساب والجنة والنار',
    category: 'iman',
    icon: '⏳',
    order: 5,
  },
  {
    id: 'belief-qadr',
    title: 'الإيمان بالقدر',
    description: 'الإيمان بأن كل شيء بقضاء الله وقدره، خيره وشره',
    category: 'iman',
    icon: '📜',
    order: 6,
  },
];

export const MANNERS: Array<{ id: string; phrase: string; meaning: string; when: string }> = [
  { id: 'salam', phrase: 'السلام عليكم ورحمة الله وبركاته', meaning: 'تحية الإسلام', when: 'عند لقاء الآخرين' },
  { id: 'bismillah', phrase: 'بسم الله', meaning: 'باسم الله أبدأ', when: 'قبل البدء بأي عمل' },
  { id: 'alhamdulillah', phrase: 'الحمد لله', meaning: 'الشكر لله', when: 'بعد العطاس، وعند السؤال عن الحال' },
  { id: 'subhanallah', phrase: 'سبحان الله', meaning: 'تنزيه الله عن كل نقص', when: 'عند التعجب أو الإعجاب بشيء' },
  { id: 'inshallah', phrase: 'إن شاء الله', meaning: 'إذا أراد الله', when: 'عند التخطيط للمستقبل' },
  { id: 'mashallah', phrase: 'ما شاء الله', meaning: 'ما أراده الله كان', when: 'عند رؤية شيء جميل أو الإعجاب' },
  { id: 'jazakallah', phrase: 'جزاك الله خيراً', meaning: 'شكراً - جازاك الله الخير', when: 'عند شكر شخص' },
  { id: 'astaghfirullah', phrase: 'أستغفر الله', meaning: 'أطلب المغفرة من الله', when: 'عند الخطأ أو الذنب' },
  { id: 'yarhamukallah', phrase: 'يرحمك الله', meaning: 'رحمك الله', when: 'عند سماع شخص يعطس' },
  { id: 'allahu-akbar', phrase: 'الله أكبر', meaning: 'الله أعظم وأكبر من كل شيء', when: 'للتعظيم والتكبير' },
];
