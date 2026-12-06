// Every exam the KLS mock system offers (design document SD-St-ID-40201, sections 2 and 3).
// A registration is a "package" of one to four skill sessions; each session has its own
// delivery (center or online), date and examiner. These presets are the packages a candidate
// can pick on /exam, with the options each one takes.

export type ExamKind = 'full_online' | 'full_computer' | 'full_paper' | 'hybrid' | 'single' | 'placement' | 'progress';
export type Skill = 'listening' | 'reading' | 'writing' | 'speaking';
export type ExamGroup = 'full' | 'single' | 'other';

export const SKILLS: Skill[] = ['listening', 'reading', 'writing', 'speaking'];
export const SKILL_LABEL: Record<Skill, string> = { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' };
/** Minutes and content of each skill session (design document, «انواع آزمون در بانک آزمون»). */
export const SKILL_INFO: Record<Skill, { minutes: number; content: string; scoring: string }> = {
  listening: { minutes: 30, content: '۴ Part · ۴۰ سؤال', scoring: 'تصحیح خودکار با کلید' },
  reading: { minutes: 60, content: '۳ متن · ۴۰ سؤال', scoring: 'تصحیح خودکار با کلید' },
  writing: { minutes: 60, content: 'Task 1 و Task 2', scoring: 'چهار معیار، توسط اگزامینر' },
  speaking: { minutes: 15, content: 'مصاحبه سه‌بخشی', scoring: 'چهار معیار، توسط اگزامینر' },
};

export interface ExamType {
  id: ExamKind;
  group: ExamGroup;
  title: string;
  /** Where and how it runs, in one line. */
  how: string;
  /** How it is scored. */
  scoring: string;
  skills: Skill[];
  minutes: number;
  price: number;
  /** Written skills run in this browser right away (when the candidate picks «همین حالا»). */
  canStartNow: boolean;
  /** Needs a seat at the center. */
  atCenter: boolean;
  badge?: string;
}

export const EXAM_TYPES: ExamType[] = [
  {
    id: 'full_online', group: 'full', title: 'ماک کامل آنلاین', badge: 'پرطرفدار',
    how: 'Listening، Reading و Writing در همین سایت؛ Speaking جلسه تصویری در نوبت جدا',
    scoring: 'L و R خودکار؛ W و S توسط اگزامینر',
    skills: SKILLS, minutes: 165, price: 1_700_000, canStartNow: true, atCenter: false,
  },
  {
    id: 'full_computer', group: 'full', title: 'ماک کامل حضوری کامپیوتری',
    how: 'L، R و W روی کامپیوترهای مؤسسه؛ Speaking چهره‌به‌چهره با اگزامینر',
    scoring: 'L و R خودکار؛ W و S توسط اگزامینر در پنل',
    skills: SKILLS, minutes: 165, price: 1_900_000, canStartNow: false, atCenter: true,
  },
  {
    id: 'full_paper', group: 'full', title: 'ماک کامل حضوری کاغذی',
    how: 'پاسخ‌نامه کاغذی در سالن؛ پاسخ‌ها را کارمند پذیرش وارد سامانه می‌کند',
    scoring: 'L و R پس از ورود پاسخ‌ها خودکار؛ W و S توسط اگزامینر',
    skills: SKILLS, minutes: 165, price: 1_600_000, canStartNow: false, atCenter: true,
  },
  {
    id: 'hybrid', group: 'full', title: 'ماک ترکیبی',
    how: 'سه مهارت کتبی آنلاین در همین سایت؛ Speaking حضوری در مؤسسه',
    scoring: 'L و R خودکار؛ W و S توسط اگزامینر',
    skills: SKILLS, minutes: 165, price: 1_800_000, canStartNow: true, atCenter: false,
  },
  {
    id: 'single', group: 'single', title: 'ماک آنلاین تک‌مهارت',
    how: 'فقط یکی از چهار مهارت، همین حالا یا در یک نوبت ثابت',
    scoring: 'کارنامه همان مهارت، بدون نمره کلی',
    skills: ['listening'], minutes: 30, price: 450_000, canStartNow: true, atCenter: false,
  },
  {
    id: 'placement', group: 'other', title: 'آزمون تعیین سطح (Placement)',
    how: 'برای پذیرش زبان‌آموز جدید؛ ۱۵ سؤال دستور و واژگان، آنلاین',
    scoring: 'سطح CEFR و کلاس پیشنهادی؛ بدون نمره آیلتس',
    skills: [], minutes: 15, price: 0, canStartNow: true, atCenter: false,
  },
  {
    id: 'progress', group: 'other', title: 'آزمون داخلی ارزیابی پیشرفت',
    how: 'برای کلاس‌ها و ارزیابی مدرسان؛ فقط با کد کلاسی که مدرس می‌دهد',
    scoring: 'L و R خودکار؛ گزارش گروهی برای مدیر دپارتمان',
    skills: ['listening', 'reading'], minutes: 90, price: 0, canStartNow: true, atCenter: false,
  },
];

export const SINGLE_PRICE: Record<Skill, number> = { listening: 450_000, reading: 450_000, writing: 650_000, speaking: 650_000 };

export const GROUP_LABEL: Record<ExamGroup, string> = { full: 'ماک کامل چهارمهارت', single: 'تک‌مهارت', other: 'تعیین سطح و ارزیابی' };

export const examType = (id: ExamKind) => EXAM_TYPES.find((t) => t.id === id)!;

/** Upcoming center sessions and Speaking times, counted from today (demo data). */
const at = (days: number, hour: number, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};
export const upcomingSessions = () => [at(3, 9), at(6, 9), at(13, 9), at(20, 9)];
export const speakingTimes = () => [at(1, 10), at(1, 10, 30), at(1, 16), at(2, 11)];
