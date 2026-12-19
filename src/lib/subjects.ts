import type { Subject } from './types';

export const SUBJECTS: Subject[] = [
  { id: 'math', name: 'الرياضيات', color: '#5145CD' },
  { id: 'science', name: 'العلوم', color: '#35B9A5' },
  { id: 'arabic', name: 'اللغة العربية', color: '#E0A83A' },
  { id: 'english', name: 'اللغة الإنجليزية', color: '#3D8BDB' },
  { id: 'physics', name: 'الفيزياء', color: '#E06D5A' },
  { id: 'chemistry', name: 'الكيمياء', color: '#9B59B6' },
  { id: 'biology', name: 'الأحياء', color: '#27AE60' },
  { id: 'islamic', name: 'الدراسات الإسلامية', color: '#16A085' },
  { id: 'quran', name: 'القرآن الكريم', color: '#1E8449' },
  { id: 'social', name: 'الدراسات الاجتماعية', color: '#CA6F1E' },
  { id: 'computer', name: 'المهارات الرقمية', color: '#2E86C1' },
  { id: 'art', name: 'التربية الفنية', color: '#D63384' },
  { id: 'sport', name: 'التربية البدنية', color: '#E67E22' },
  { id: 'life', name: 'المهارات الحياتية', color: '#7D6608' },
  { id: 'other', name: 'مادة أخرى', color: '#8E7CC3' },
];

export const subjectById = (id: string): Subject =>
  SUBJECTS.find((s) => s.id === id) ?? SUBJECTS[SUBJECTS.length - 1];

export const PRIORITY_LABELS: Record<string, string> = {
  high: 'عالية',
  medium: 'متوسطة',
  low: 'منخفضة',
};

export const PRIORITY_STYLES: Record<string, string> = {
  high: 'bg-rose-50 text-rose-600 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20',
  medium: 'bg-amber-50 text-amber-600 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20',
  low: 'bg-emerald-50 text-emerald-600 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20',
};

export const DAYS_AR = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

export const MOTIVATION_QUOTES = [
  'النجاح مجموع مجهودات صغيرة تتكرر يوماً بعد يوم.',
  'لا تنتظر الإلهام، ابدأ وسيأتي الإلهام أثناء العمل.',
  'كل صفحة تقرأها اليوم تقربك من هدفك غداً.',
  'الانتظام أهم من الحماس المؤقت.',
  'أنت لا تنافس أحداً سوى نفسك بالأمس.',
  'خطوة صغيرة كل يوم، تفوق ساعات عشوائية مرة في الأسبوع.',
  'التركيز ليس موهبة، بل عادة تبنى بالممارسة.',
];
