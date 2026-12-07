import {
  ArrowDownToLine, ArrowLeft, Bars, BookOpen, Briefcase, Calendar, ChevronDown, CircleCheck, CircleCheckFill, Comments, Display,
  GraduationCap, Handset, Headphones, Heart, LogoTelegram, MapPin, Microphone, Pencil, Person, Persons, Picture, Rocket, Sparkles, Xmark,
} from '@gravity-ui/icons';
import { Button, cn } from '@heroui/react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState, type ComponentType, type CSSProperties, type ReactNode, type SVGProps } from 'react';
import { useNavigate } from 'react-router';
import { DitherSwap } from '@/components/DitherSwap';
import { LogoMark } from '@/components/Logo';
import { Hero, Mixed } from './landing/Hero';
import { Marquee } from './landing/Marquee';
import { LATIN_FONT } from './landing/stickers';

// The KLS School homepage (initial proposal, «پروپوزال اولیه»): a general page for the whole
// institute — general English for three age groups, private classes, workshops, the IELTS
// department, teacher training — with the exam section reachable from the IELTS block.
// Colour comes only from the KLS family: royal blue, saffron, lilac, cream and a deep ink.

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const C = {
  blue: '#2f3194', navy: '#1e1f63', ink: '#12133a', saffron: '#f2b54a', saffronDeep: '#e3961a',
  lilac: '#bec2ec', lilacSoft: '#eef0fb', cream: '#fff6e5', muted: '#4b4d7d',
};

const HEX_PATTERN: CSSProperties = {
  backgroundImage: `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="56" height="97" viewBox="0 0 56 97"><path d="M28 1 L55 16.5 L55 47.5 L28 63 L1 47.5 L1 16.5Z M28 63 L28 97" fill="none" stroke="#1e1f63" stroke-opacity=".07" stroke-width="1.5"/></svg>')}")`,
  backgroundSize: '56px 97px',
};

function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-[1200px] px-4 sm:px-6', className)}>{children}</div>;
}

function Hex({ className, color, style }: { className?: string; color: string; style?: CSSProperties }) {
  return <svg viewBox="0 0 100 115" className={className} style={style} aria-hidden><path d="M50 0 L100 28.75 L100 86.25 L50 115 L0 86.25 L0 28.75Z" fill={color} /></svg>;
}

function SectionHead({ kicker, title, text, className, light, dot = C.saffronDeep }: { kicker?: string; title: ReactNode; text?: ReactNode; className?: string; light?: boolean; dot?: string }) {
  return (
    <div className={cn('mb-8 max-w-3xl sm:mb-11', className)}>
      {kicker ? (
        <div className={cn('mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-[13px] font-extrabold', light ? 'bg-white/10 text-white' : 'bg-[#1e1f63]/[0.07] text-[#1e1f63]')}>
          <Hex className="h-3 w-2.5" color={dot} />{kicker}
        </div>
      ) : null}
      <h2 className={cn('text-[30px] leading-[1.3] font-black tracking-[-0.01em] text-balance sm:text-[46px] sm:leading-[1.2]', light ? 'text-white' : 'text-[#1e1f63]')}>{title}</h2>
      {text ? <p className={cn('mt-3 max-w-2xl text-[15.5px] leading-8 sm:text-[17px]', light ? 'text-white/75' : 'text-[#4b4d7d]')}>{text}</p> : null}
    </div>
  );
}

/** Springy hover and press, shared by every card that links somewhere. */
const squish = {
  whileHover: { y: -6, transition: { type: 'spring' as const, stiffness: 420, damping: 14 } },
  whileTap: { scaleX: 0.97, scaleY: 1.03, transition: { type: 'spring' as const, stiffness: 600, damping: 12 } },
};

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

// ---------- menu (proposal: mega menu, main bar → submenu 1 → submenu 2) ----------

interface MenuLink { label: string; to: string }
const MENU: { label: string; columns: { title: string; links: MenuLink[] }[] }[] = [
  {
    label: 'زبان انگلیسی عمومی',
    columns: [
      { title: 'خدمات آموزشی', links: [{ label: 'کلاس‌های خانه زبان', to: '#system' }, { label: 'سیستم آموزشی', to: '#system' }, { label: 'تقویم آموزشی', to: '#calendar' }] },
      { title: 'دوره‌های گروهی', links: [{ label: 'کودکان (۷ تا ۱۱ سال)', to: '#ages:kids' }, { label: 'نوجوانان (۱۲ تا ۱۸ سال)', to: '#ages:teens' }, { label: 'بزرگسالان (۲۰ سال به بالا)', to: '#ages:adults' }] },
      { title: 'خصوصی و کارگاه', links: [{ label: 'دوره‌های خصوصی', to: '#private' }, { label: 'کارگاه‌های تخصصی', to: '#workshops' }, { label: 'کارگاه‌های تکمیلی و رایگان', to: '#workshops' }] },
    ],
  },
  {
    label: 'آیلتس',
    columns: [
      { title: 'دپارتمان آیلتس', links: [{ label: 'کلاس آمادگی آیلتس', to: '#ielts' }, { label: 'کارگاه تک‌مهارت', to: '#ielts' }, { label: 'مشاوره آیلتس', to: '#ielts' }] },
      { title: 'آزمون آزمایشی (ماک)', links: [{ label: 'انتخاب و رزرو آزمون ماک', to: '/exam' }, { label: 'تصحیح و بازخورد ماک', to: '#ielts' }, { label: 'تعیین سطح آنلاین رایگان', to: '/exam?type=placement' }] },
    ],
  },
  {
    label: 'دوره‌های تخصصی',
    columns: [
      { title: 'دوره‌های تخصصی', links: [{ label: 'دوره تربیت مدرس (TTC)', to: '#special' }, { label: 'دوره‌های ویژه شرکت‌ها و سازمان‌ها', to: '#special' }] },
    ],
  },
  {
    label: 'درباره ما',
    columns: [
      { title: 'خانه زبان کرمانشاه', links: [{ label: 'چرا خانه زبان؟', to: '#why' }, { label: 'تاریخچه', to: '#history' }, { label: 'گالری', to: '#gallery' }, { label: 'تماس با ما', to: '#contact' }] },
    ],
  },
];

// Proposal: three buttons at the left end of the main bar.
const QUICK: { label: string; to: string; icon: Icon }[] = [
  { label: 'پورتال زبان‌آموز', to: '#portal', icon: Person },
  { label: 'دانلود', to: '#downloads', icon: ArrowDownToLine },
  { label: 'تماس', to: '#contact', icon: Handset },
];

type Age = 'kids' | 'teens' | 'adults';
let ageListeners: ((a: Age) => void)[] = [];
let currentAge: Age = 'kids';
function useAge(): [Age, (a: Age) => void] {
  const [age, setLocal] = useState<Age>(currentAge);
  useEffect(() => { ageListeners.push(setLocal); return () => { ageListeners = ageListeners.filter((f) => f !== setLocal); }; }, []);
  return [age, (a) => { currentAge = a; ageListeners.forEach((f) => f(a)); }];
}

function useFollow() {
  const navigate = useNavigate();
  const [, setAge] = useAge();
  return (to: string) => {
    if (to.startsWith('/')) { navigate(to); return; }
    const [id, age] = to.slice(1).split(':');
    if (age) setAge(age as Age);
    go(id);
  };
}

function MegaMenu({ onFollow }: { onFollow: (to: string) => void }) {
  return (
    <nav aria-label="منوی اصلی" className="hidden items-center gap-0.5 lg:flex">
      {MENU.map((item) => (
        <div key={item.label} className="group relative">
          <button type="button" aria-haspopup="true" className="flex h-10 items-center gap-1 rounded-xl px-3 text-[14px] font-bold text-[#1e1f63] outline-none transition-colors hover:bg-[#1e1f63]/[0.06] focus-visible:ring-2 focus-visible:ring-focus">
            {item.label}<ChevronDown className="size-3.5 transition-transform group-focus-within:rotate-180 group-hover:rotate-180" />
          </button>
          {/* The panel scrolls inside itself, so it never runs off a short screen. */}
          <div className="invisible absolute top-full start-0 z-40 translate-y-1 pt-3 opacity-0 transition-[opacity,visibility,translate] duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
            <div className="flex max-h-[calc(100dvh-6rem)] gap-8 overflow-y-auto rounded-3xl border border-[#1e1f63]/10 bg-white p-6 shadow-[0_30px_70px_-20px_rgb(18_19_58/0.35)]">
              {item.columns.map((col) => (
                <div key={col.title} className="w-48">
                  <div className="mb-2 flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#9c5a00]"><Hex className="h-2.5 w-2" color={C.saffronDeep} />{col.title}</div>
                  <ul className="grid gap-0.5">
                    {col.links.map((l) => (
                      <li key={l.label}>
                        <button type="button" onClick={() => onFollow(l.to)} className="w-full rounded-lg px-2 py-1.5 text-start text-[13.5px] text-[#4b4d7d] outline-none hover:bg-[#eef0fb] hover:text-[#1e1f63] focus-visible:ring-2 focus-visible:ring-focus">{l.label}</button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </nav>
  );
}

function MobileMenu({ open, onClose, onFollow }: { open: boolean; onClose: () => void; onFollow: (to: string) => void }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', esc); };
  }, [open, onClose]);
  if (!open) return null;
  // A full-screen sheet with its own close button: it works at any height and any scroll position.
  return (
    <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="منو" className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#fff6e5] lg:hidden" style={HEX_PATTERN}>
      <div className="sticky top-0 z-10 flex h-16 items-center justify-between bg-[#fff6e5]/90 px-4 backdrop-blur">
        <span className="flex items-center gap-2.5"><LogoMark className="size-8" /><span className="text-[15px] font-black text-[#1e1f63]">خانه زبان کرمانشاه</span></span>
        <Button isIconOnly size="sm" variant="tertiary" aria-label="بستن منو" onPress={onClose}><Xmark /></Button>
      </div>
      <div className="grid gap-2 px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {MENU.map((item) => (
          <details key={item.label} className="group rounded-2xl bg-white shadow-[0_1px_0_rgb(18_19_58/0.06)]">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-4 text-[16px] font-black text-[#1e1f63] [&::-webkit-details-marker]:hidden">
              {item.label}<ChevronDown className="size-4 transition-transform group-open:rotate-180" />
            </summary>
            <div className="grid gap-3 border-t border-[#1e1f63]/[0.06] px-4 py-3">
              {item.columns.map((col) => (
                <div key={col.title}>
                  <div className="text-[12px] font-extrabold text-[#9c5a00]">{col.title}</div>
                  {col.links.map((l) => (
                    <button key={l.label} type="button" onClick={() => { onClose(); onFollow(l.to); }} className="block w-full py-2 text-start text-[14.5px] text-[#4b4d7d]">{l.label}</button>
                  ))}
                </div>
              ))}
            </div>
          </details>
        ))}
        <div className="mt-2 grid grid-cols-3 gap-2">
          {QUICK.map((q, i) => (
            <button key={q.label} type="button" onClick={() => { onClose(); onFollow(q.to); }}
              className="flex flex-col items-center gap-1.5 rounded-2xl px-2 py-4 text-[12.5px] font-extrabold" style={{ background: [C.blue, C.saffron, C.lilac][i], color: i === 0 ? '#fff' : C.navy }}>
              <q.icon className="size-5" />{q.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- collections bento (proposal: eight boxes, each linking to its section) ----------

function TileBody({ icon: I, label, note, n, children }: { icon: Icon; label: string; note: string; n: number; children?: ReactNode }) {
  return (
    <>
      <span className="relative z-10 flex items-start justify-between">
        <span className="grid size-11 place-items-center rounded-2xl bg-current/10"><I className="size-5" /></span>
        <span className="text-[12px] font-black opacity-50 tabular">۰{(n + 1).toLocaleString('fa-IR')}</span>
      </span>
      {children}
      <span className="relative z-10 mt-auto block pt-4">
        <span className="flex items-center gap-2 text-[17px] font-black sm:text-[19px]">{label}<ArrowLeft className="size-4 opacity-0 transition-[opacity,translate] group-hover:-translate-x-1 group-hover:opacity-100" /></span>
        <span className="mt-0.5 block text-[13px] font-medium opacity-75">{note}</span>
      </span>
    </>
  );
}

function Bento({ onFollow }: { onFollow: (to: string) => void }) {
  const tile = 'group relative flex h-full w-full flex-col overflow-hidden rounded-[28px] p-5 text-start outline-none focus-visible:ring-4 focus-visible:ring-[#7f83d9] sm:p-6';
  return (
    <ul className="grid grid-cols-2 gap-3 sm:auto-rows-[190px] sm:grid-cols-4 sm:gap-4">
      <li className="col-span-2 sm:row-span-2">
        <motion.button type="button" {...squish} onClick={() => onFollow('#ages')} className={cn(tile, 'min-h-[260px] text-white')} style={{ background: C.blue }}>
          <TileBody icon={Persons} label="دوره‌های عمومی" note="کودک، نوجوان و بزرگسال؛ از سطح پایه تا پیشرفته" n={0}>
            <span aria-hidden className="pointer-events-none absolute -bottom-24 -left-8 flex origin-bottom-left scale-[0.55] rotate-[-12deg] gap-2 transition-transform duration-500 group-hover:rotate-[-4deg] sm:-bottom-6 sm:scale-100">
              <Hex className="h-40 w-36" color={C.saffron} /><Hex className="mt-16 h-28 w-24" color={C.lilac} /><Hex className="mt-4 h-20 w-16" color="#ffffff" style={{ opacity: 0.9 }} />
            </span>
            <span className="relative z-10 mt-5 flex flex-wrap gap-2">
              {['کودکان', 'نوجوانان', 'بزرگسالان'].map((t) => <span key={t} className="rounded-full bg-white/15 px-3 py-1 text-[12.5px] font-bold">{t}</span>)}
            </span>
          </TileBody>
        </motion.button>
      </li>
      <li className="col-span-2">
        <motion.button type="button" {...squish} onClick={() => onFollow('#ielts')} className={cn(tile, 'min-h-[180px] text-white')} style={{ background: C.ink }}>
          <TileBody icon={GraduationCap} label="آیلتس" note="کلاس آمادگی، کارگاه تک‌مهارت و آزمون ماک" n={1}>
            <span aria-hidden dir="ltr" className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-[110px] leading-none font-black text-transparent transition-transform duration-500 group-hover:scale-110 sm:text-[130px]" style={{ WebkitTextStroke: `2px ${C.saffron}`, fontFamily: LATIN_FONT }}>7.5</span>
          </TileBody>
        </motion.button>
      </li>
      {[
        { icon: Person, label: 'دوره‌های خصوصی', note: 'گروه‌های ۱ تا ۴ نفره', to: '#private', bg: C.saffron, fg: C.navy, hex: 'rgb(255 255 255 / 0.45)' },
        { icon: BookOpen, label: 'تربیت مدرس', note: 'TTC · ۴۰ تا ۵۰ ساعت', to: '#special', bg: C.lilac, fg: C.navy, hex: 'rgb(255 255 255 / 0.5)' },
        { icon: Calendar, label: 'تقویم آموزشی', note: 'هفت ترم در سال', to: '#calendar', bg: C.cream, fg: C.navy, hex: C.saffron },
        { icon: Display, label: 'خدمات آنلاین', note: 'تعیین سطح، ثبت‌نام، ماک', to: '#portal', bg: '#ffffff', fg: C.navy, hex: C.lilac },
        { icon: Picture, label: 'گالری', note: 'کلاس‌ها و رویدادها', to: '#gallery', bg: C.navy, fg: '#ffffff', hex: C.blue },
        { icon: Heart, label: 'چرا خانه زبان؟', note: 'بیست دلیل', to: '#why', bg: C.saffronDeep, fg: C.navy, hex: C.saffron },
      ].map((t, i) => (
        <li key={t.label}>
          <motion.button type="button" {...squish} onClick={() => onFollow(t.to)} className={cn(tile, 'min-h-[160px]', t.bg === '#ffffff' && 'ring-1 ring-[#1e1f63]/10')} style={{ background: t.bg, color: t.fg }}>
            <TileBody icon={t.icon} label={t.label} note={t.note} n={i + 2}>
              <Hex className="pointer-events-none absolute -bottom-8 -left-6 h-28 w-24 transition-transform duration-500 group-hover:rotate-[20deg]" color={t.hex} />
            </TileBody>
          </motion.button>
        </li>
      ))}
    </ul>
  );
}

// ---------- age groups ----------

const AGES: Record<Age, { label: string; range: string; when: string; intro: string; bg: string; fg: string; card: string; accent: string; reasons: [string, string][] }> = {
  kids: {
    label: 'کودکان', range: '۷ تا ۱۱ سال', when: 'دو روز در هفته', bg: C.saffron, fg: C.navy, card: 'rgb(255 255 255 / 0.55)', accent: C.blue,
    intro: 'یادگیری با روش‌های نوین آموزشی، تجربه‌ای جذاب، پویا و مؤثر برای کودکان؛ همراه با اعتمادبه‌نفس بالا و مهارت‌های ارتباطی قوی. نظارت مستقیم اساتید و جلسات مشاوره در طول ترم، بخشی از ساختار حمایتی این دوره‌هاست.',
    reasons: [
      ['دو روز در هفته', 'سازگار با برنامه کودکان، با ارتباط مؤثر و پیوسته با زبان'],
      ['اساتید ویژه کودکان', 'دوره تربیت مدرس و آموزش‌های ویژه تدریس به کودک'],
      ['ارتباط مستمر', 'پیگیری منظم مسیر یادگیری با اولیای زبان‌آموز'],
      ['مهارت‌های ارتباطی', 'کار گروهی و تعامل مؤثر در کنار آموزش زبان'],
      ['کلاس‌های چرخشی', 'هماهنگ با برنامه مدارس چرخشی'],
    ],
  },
  teens: {
    label: 'نوجوانان', range: '۱۲ تا ۱۸ سال', when: 'دو روز و یک روز در هفته', bg: C.lilac, fg: C.navy, card: 'rgb(255 255 255 / 0.6)', accent: C.saffronDeep,
    intro: 'از سطح مبتدی (Beginner) تا پیشرفته (Advanced) با پوشش همه سطوح CEFR. بازی‌سازی، تمرین و تکرار هدفمند و تکنیک‌های خلاقانه، یادگیری را جذاب، کاربردی و ماندگار می‌کند. برای ثبت‌نام، فقط در تعیین سطح شرکت کنید.',
    reasons: [
      ['دو روز و یک روز در هفته', 'سازگار با برنامه درسی نوجوانان'],
      ['مدرک معتبر', 'قابل استعلام از وزارت علوم، تحقیقات و فناوری'],
      ['منابع به‌روز', 'کتاب‌های کمبریج از A1 تا C1، هم‌رده با سن'],
      ['ارتباط مستمر', 'پیگیری منظم و پرونده یادگیری هر زبان‌آموز'],
      ['کلاس‌های چرخشی', 'هماهنگ با برنامه مدارس چرخشی'],
    ],
  },
  adults: {
    label: 'بزرگسالان', range: '۲۰ سال به بالا', when: 'یک، دو و سه روز در هفته', bg: C.blue, fg: '#ffffff', card: 'rgb(255 255 255 / 0.1)', accent: C.saffron,
    intro: 'انگلیسی امروز ابزاری برای ارتباط با دنیای بین‌المللی است. کتاب‌های انتشارات آکسفورد و محتوای تکمیلی کادر آموزشی، در سه مدل ترمیک، فشرده و فوق‌فشرده، از ساعت ۸ صبح تا ۸ شب.',
    reasons: [
      ['الگوهای متنوع', 'ترمیک، فشرده و فوق‌فشرده؛ یک، دو یا سه روز در هفته'],
      ['مدرک معتبر', 'قابل استعلام از وزارت علوم، تحقیقات و فناوری'],
      ['منابع به‌روز', 'پوشش کامل سطح مبتدی تا پیشرفته، A1 تا C1'],
      ['محدودیت سنی', 'کلاس‌های ویژه ۲۰ سال به بالا، با کیفیت بیشتر'],
      ['مکالمه‌محور', 'هر چهار مهارت در همه سطوح، با محوریت مکالمه'],
    ],
  },
};

function AgeGroups() {
  const [age, setAge] = useAge();
  const body = (k: Age) => {
    const x = AGES[k];
    return (
      <div className="relative grid gap-6 overflow-hidden p-6 sm:p-9 lg:grid-cols-[1fr_1.2fr] lg:gap-10" style={{ background: x.bg, color: x.fg }}>
        <div className="relative">
          <div className="text-[13px] font-extrabold opacity-75">{x.range}</div>
          <h3 className="mt-1 text-[40px] leading-[1.15] font-black sm:text-[54px]">{x.label}</h3>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-bold" style={{ background: x.card }}><Calendar className="size-4" />{x.when}</div>
          <p className="mt-4 text-[15px] leading-8 opacity-90">{x.intro}</p>
          <button type="button" onClick={() => go('contact')} className="mt-5 inline-flex h-12 items-center gap-2 rounded-full px-5 text-[14.5px] font-extrabold transition-transform hover:-translate-y-0.5" style={{ background: x.fg, color: x.bg }}>
            مشاوره و ثبت‌نام<ArrowLeft className="size-4" />
          </button>
        </div>
        <ul className="relative grid content-start gap-2.5 sm:grid-cols-2">
          {x.reasons.map(([t, d], i) => (
            <li key={t} className={cn('rounded-2xl p-4', i === 0 && 'sm:col-span-2')} style={{ background: x.card }}>
              <div className="flex items-center gap-2 text-[15px] font-black"><CircleCheckFill className="size-4 shrink-0" style={{ color: x.accent }} />{t}</div>
              <div className="mt-1 text-[13.5px] leading-6 opacity-80"><Mixed text={d} /></div>
            </li>
          ))}
        </ul>
      </div>
    );
  };
  return (
    <div>
      <div role="tablist" aria-label="رده سنی" className="mb-4 inline-flex gap-1 rounded-full bg-white p-1.5 shadow-[0_1px_0_rgb(18_19_58/0.06)] ring-1 ring-[#1e1f63]/10">
        {(Object.keys(AGES) as Age[]).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={age === k} onClick={() => setAge(k)}
            className="relative rounded-full px-4 py-2 text-[14.5px] font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-focus sm:px-6"
            style={{ color: age === k ? AGES[k].fg : C.navy }}>
            {age === k ? <motion.span layoutId="age-pill" className="absolute inset-0 rounded-full" style={{ background: AGES[k].bg }} transition={{ type: 'spring', stiffness: 420, damping: 22 }} /> : null}
            <span className="relative">{AGES[k].label}</span>
          </button>
        ))}
      </div>
      <DitherSwap swapKey={age} duration={900} reserve={(Object.keys(AGES) as Age[]).map((k) => <div key={k}>{body(k)}</div>)} className="overflow-hidden rounded-[32px]">
        <div aria-label={AGES[age].label}>{body(age)}</div>
      </DitherSwap>
    </div>
  );
}

// ---------- data ----------

const WEEK = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
const CALENDAR: { days: string; mode: string; who: string; on: number[]; color: string }[] = [
  { days: 'سه روز در هفته', mode: 'ترمیک', who: 'بزرگسالان', on: [0, 2, 4], color: C.blue },
  { days: 'دو روز در هفته', mode: 'ترمیک', who: 'کودکان و نوجوانان', on: [1, 3], color: C.saffronDeep },
  { days: 'سه روز در هفته', mode: 'فشرده', who: 'بزرگسالان', on: [1, 3, 5], color: C.navy },
  { days: 'یک روز در هفته', mode: 'ترمیک', who: 'بزرگسالان و نوجوانان', on: [5], color: '#7f83d9' },
];

const IELTS: { icon: Icon; title: string; text: string; to?: string; cta?: string }[] = [
  { icon: GraduationCap, title: 'کلاس آمادگی آیلتس', text: 'خصوصی و عمومی، متناسب با اهداف تحصیلی یا مهاجرتی، با آزمون‌های دوره‌ای و بازخورد مدرسین متخصص.' },
  { icon: Headphones, title: 'کارگاه تک‌مهارت', text: 'Listening، Reading، Writing یا Speaking؛ هر ترم تمرکز فقط روی یک مهارت با تمرین هدفمند.' },
  { icon: Comments, title: 'مشاوره آیلتس', text: 'جلسات تک‌جلسه‌ای یا چندجلسه‌ای برای جمع‌بندی و تقویت تکنیک‌ها در کوتاه‌ترین زمان.' },
  { icon: Display, title: 'آزمون آزمایشی (ماک)', text: 'شبیه‌سازی کامل آزمون، آنلاین یا در سالن، بر اساس تقویم آموزشی سال.', to: '/exam', cta: 'انتخاب و رزرو ماک' },
  { icon: Sparkles, title: 'تصحیح و بازخورد ماک', text: 'کارنامه با نمره تفکیکی هر مهارت، تحلیل عملکرد و پیشنهاد آموزشی برای بهبود هدفمند.', to: '/exam?type=single', cta: 'ماک تک‌مهارت' },
];

const WHY = [
  'بزرگ‌ترین و مجهزترین مؤسسه زبان در استان کرمانشاه',
  'دارای مجوز رسمی از وزارت علوم، تحقیقات و فناوری',
  'گواهینامه و مدرک معتبر و قابل استعلام از وزارت علوم',
  'قابلیت ترجمه و تأیید مدرک از وزارت خارجه و دادگستری',
  'مکالمه در سه مدل فوق‌فشرده، فشرده و ترمیک',
  'کلاس‌های بحث آزاد',
  'کلاس‌های تخصصی آیلتس',
  'آزمون شبیه‌سازی آیلتس همراه با شرح و تحلیل',
  'دوره تخصصی تربیت مدرس',
  'کارگاه‌های آموزشی تکمیلی',
  'کلاس‌های عمومی و خصوصی با نظارت مداوم کارشناسان',
  'تفکیک کلاس‌ها بر اساس رده سنی',
  'تجهیزات آموزشی صوتی و تصویری در کلاس‌ها',
  'کلاس‌های کم‌جمعیت: حداکثر ۱۲ نفر در پیشرفته و ۱۷ نفر در سایر مقاطع',
  'کنترل مداوم کیفیت آموزشی در طول ترم',
  'امکان استخدام فارغ‌التحصیلان مقطع پیشرفته برای تدریس',
  'تعیین سطح، ثبت‌نام و پرداخت شهریه به صورت آنلاین',
  'قرارداد با شرکت‌ها و سازمان‌ها برای دوره در محل کار',
  'بیمه مسئولیت و حوادث برای همه دانشجویان در مدت حضور',
  'بیمه تأمین اجتماعی و حوادث برای کارکنان رسمی مؤسسه',
];

const HISTORY: [string, string, string][] = [
  ['۱۳۸۰', 'آموزشگاه زبان معرفت', 'تأسیس در کرمانشاه برای کودکان، نوجوانان و بزرگسالان؛ و در سال دوم، زبان‌های ایتالیایی، آلمانی و فرانسوی.'],
  ['۱۳۹۰', 'سفیر گفتمان، شهر فرنگ', 'نمایندگی واحد خواهران بزرگسال و نوجوان در خیابان شهر فرنگ.'],
  ['۱۳۹۲', 'سفیر گفتمان، گلایول', 'نمایندگی دوم، واحد خواهران در خیابان برق برای همه رده‌های سنی.'],
  ['۱۳۹۶', 'یک واحد مشترک', 'تلفیق معرفت و سفیر شهر فرنگ؛ مجهزترین واحد سفیر گفتمان در غرب کشور.'],
  ['۱۳۹۷', 'خانه زبان کرمانشاه', 'تأسیس به عنوان یک آموزشگاه محلی و یک مؤسسه در سطح کشوری.'],
];

const DOWNLOADS: { group: string; books: string; audio: boolean; image: boolean; color: string }[] = [
  { group: 'کودک', books: '۸', audio: true, image: false, color: C.saffron },
  { group: 'نوجوان', books: '۱۱', audio: true, image: true, color: C.lilac },
  { group: 'بزرگسال', books: '۶ تا ۸', audio: true, image: true, color: C.blue },
  { group: 'آیلتس', books: '۴', audio: true, image: false, color: C.ink },
];

const PHONES = [{ label: 'موبایل', value: '09056458565', show: '۰۹۰۵ ۶۴۵ ۸۵۶۵' }, { label: 'ثابت', value: '08337249555', show: '۰۸۳-۳۷۲۴۹۵۵۵' }, { label: 'ثابت', value: '08337249585', show: '۰۸۳-۳۷۲۴۹۵۸۵' }, { label: 'ثابت', value: '08337249580', show: '۰۸۳-۳۷۲۴۹۵۸۰' }];

const SKILLS: { icon: Icon; en: string; fa: string; bg: string; fg: string; r: number }[] = [
  { icon: Headphones, en: 'Listening', fa: 'شنیدن', bg: C.blue, fg: '#fff', r: -4 },
  { icon: BookOpen, en: 'Reading', fa: 'خواندن', bg: C.saffron, fg: C.navy, r: 3 },
  { icon: Pencil, en: 'Writing', fa: 'نوشتن', bg: C.lilac, fg: C.navy, r: -2 },
  { icon: Microphone, en: 'Speaking', fa: 'صحبت کردن', bg: C.navy, fg: '#fff', r: 5 },
];

// ---------- page ----------

export function LandingPage() {
  const navigate = useNavigate();
  const follow = useFollow();
  const reduce = useReducedMotion();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { document.title = 'خانه زبان کرمانشاه · KLS School'; }, []);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 24);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  return (
    <div className="min-h-dvh overflow-x-clip bg-[#f6f5fb] text-[#1e1f63]">
      {/* floating glass bar: readable over every hero colour; scrolls away on short screens */}
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 short:absolute">
        <div className={cn('mx-auto flex h-14 max-w-[1200px] items-center gap-2 rounded-2xl border px-2.5 backdrop-blur-xl transition-[background-color,box-shadow,border-color] duration-300 sm:gap-3 sm:px-3',
          scrolled ? 'border-[#1e1f63]/10 bg-white/90 shadow-[0_12px_40px_-16px_rgb(18_19_58/0.35)]' : 'border-white/50 bg-white/70')}>
          <a href="#/" className="flex shrink-0 items-center gap-2.5 rounded-xl px-1 outline-none focus-visible:ring-2 focus-visible:ring-focus" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }}>
            <LogoMark className="size-8" />
            <span className="leading-tight">
              <span className="latin block text-[14.5px] font-extrabold text-[var(--kl-blue-600)]">KLS <span className="font-semibold">School</span></span>
              <span className="block text-[11px] font-semibold text-[#4b4d7d]">خانه زبان کرمانشاه</span>
            </span>
          </a>
          <div className="flex-1 lg:flex lg:justify-center"><MegaMenu onFollow={follow} /></div>
          <div className="hidden items-center gap-1 lg:flex">
            <button type="button" onClick={() => follow('#downloads')} className="h-9 rounded-xl px-3 text-[13.5px] font-bold text-[#1e1f63] hover:bg-[#1e1f63]/[0.06]">دانلود</button>
            <button type="button" onClick={() => follow('#contact')} className="h-9 rounded-xl px-3 text-[13.5px] font-bold text-[#1e1f63] hover:bg-[#1e1f63]/[0.06]">تماس</button>
            <button type="button" onClick={() => follow('#portal')} className="h-9 rounded-xl bg-[#1e1f63] px-4 text-[13.5px] font-extrabold text-white hover:bg-[#2f3194]">پورتال زبان‌آموز</button>
          </div>
          <Button size="sm" className="bg-[#1e1f63] lg:hidden" onPress={() => navigate('/exam')}>آزمون ماک</Button>
          <Button isIconOnly size="sm" variant="tertiary" className="lg:hidden" aria-label="منو" aria-expanded={menu} aria-controls="mobile-menu" onPress={() => setMenu(true)}><Bars /></Button>
        </div>
      </header>
      <MobileMenu open={menu} onClose={() => setMenu(false)} onFollow={follow} />

      <main>
        <Hero onFollow={follow} />

        {/* collections */}
        <section id="tiles" className="scroll-mt-20 pt-20 pb-16 sm:pt-28 sm:pb-24">
          <Container>
            <SectionHead kicker="هر چه برای یادگیری زبان لازم دارید" title={<>یک خانه، <span className="text-[#e3961a]">هشت</span> در</>} text="از کلاس کودکان تا تربیت مدرس؛ هر کدام را باز کنید." />
            <Bento onFollow={follow} />
          </Container>
        </section>

        {/* education system */}
        <section id="system" className="relative scroll-mt-20 overflow-hidden bg-[#fff6e5] py-16 sm:py-24" style={HEX_PATTERN}>
          <Container className="grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-center">
            <div>
              <SectionHead kicker="سیستم آموزشی" title="مکالمه‌محور، با زبان‌آموز در مرکز کلاس" className="mb-6 sm:mb-6" />
              <div className="grid gap-3 text-[16px] leading-8 text-[#4b4d7d]">
                <p>کلاس‌های خانه زبان کرمانشاه با محوریت <b className="text-[#1e1f63]">مکالمه</b> و رویکرد <b className="text-[#1e1f63]">متدمحور</b> طراحی شده‌اند. دوره‌ها در سه رده سنی کودک، نوجوان و بزرگسال، از سطح پایه تا پیشرفته برگزار می‌شوند.</p>
                <p>کلاس‌های <b className="text-[#1e1f63]">آنلاین، حضوری، عمومی و خصوصی</b> را برای هر حرفه و مشغله‌ای ارائه می‌دهیم، و هر چهار مهارت زبان به‌طور کامل پوشش داده می‌شود:</p>
              </div>
              <ul className="mt-6 flex flex-wrap gap-2.5">
                {SKILLS.map((s) => (
                  <motion.li key={s.en} initial={{ rotate: s.r }} whileHover={reduce ? undefined : { rotate: 0, scaleX: 1.08, scaleY: 0.94 }} transition={{ type: 'spring', stiffness: 500, damping: 10 }}
                    className="flex items-center gap-2 rounded-2xl px-4 py-2.5 shadow-[0_10px_24px_-12px_rgb(18_19_58/0.45)]" style={{ background: s.bg, color: s.fg }}>
                    <s.icon className="size-4" /><span className="latin text-[15px] font-extrabold">{s.en}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
            <dl className="grid grid-cols-2 gap-3 sm:gap-4">
              {[
                { v: '۷', l: 'ترم آموزشی در سال', bg: C.blue, fg: '#fff' },
                { v: '۳', l: 'رده سنی، با کلاس‌های جدا', bg: C.saffron, fg: C.navy },
                { v: '۴', l: 'مهارت اصلی زبان', bg: '#ffffff', fg: C.navy },
                { v: 'A1→C1', l: 'از پایه تا پیشرفته', bg: C.navy, fg: '#fff', latin: true },
              ].map((s, i) => (
                <motion.div key={s.l} whileHover={reduce ? undefined : { y: -6 }} transition={{ type: 'spring', stiffness: 420, damping: 12 }}
                  className={cn('flex min-h-[150px] flex-col justify-between rounded-[28px] p-5 sm:min-h-[180px] sm:p-6', i % 2 === 1 && 'translate-y-6')} style={{ background: s.bg, color: s.fg }}>
                  <dd className={cn('leading-none font-black', s.latin ? 'latin text-[36px] sm:text-[44px]' : 'text-[64px] sm:text-[80px]')}>{s.v}</dd>
                  <dt className="mt-3 text-[13.5px] font-bold opacity-80">{s.l}</dt>
                </motion.div>
              ))}
            </dl>
          </Container>
        </section>

        {/* age groups */}
        <section id="ages" className="scroll-mt-20 py-16 sm:py-24">
          <Container>
            <SectionHead kicker="دوره زبان انگلیسی گروهی" title="کلاسی که برای سن شما ساخته شده" text="کلاس‌ها بر اساس رده سنی جدا شده‌اند تا ارتباط مدرس و زبان‌آموز یکدست‌تر باشد." />
            <AgeGroups />
          </Container>
        </section>

        <Marquee reverse duration={38} dot={C.blue} className="-mx-[3%] rotate-[1.4deg] bg-[#f2b54a] py-3.5 text-[18px] font-black text-[#1e1f63] sm:py-4 sm:text-[24px]"
          items={['Listening', 'شنیدن', 'Reading', 'خواندن', 'Writing', 'نوشتن', 'Speaking', 'صحبت کردن', 'Grammar', 'Vocabulary', 'کلاس بحث آزاد']} />

        {/* calendar */}
        <section id="calendar" className="scroll-mt-20 bg-[#eef0fb] pt-20 pb-16 sm:pt-28 sm:pb-24">
          <Container>
            <SectionHead kicker="تقویم آموزشی" title="هفت ترم در سال، با برنامه‌ای که از قبل می‌دانید" text="تقویم آموزشی سال آینده در پایان هر سال اعلام می‌شود تا مسیر یادگیری منظم، پیوسته و هدفمند باشد." dot={C.blue} />
            <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {CALENDAR.map((c) => (
                <motion.li key={c.days + c.mode + c.who} whileHover={reduce ? undefined : { y: -6 }} transition={{ type: 'spring', stiffness: 420, damping: 12 }}
                  className="relative overflow-hidden rounded-[28px] bg-white p-5 shadow-[0_1px_0_rgb(18_19_58/0.06)] sm:p-6">
                  <span aria-hidden className="absolute inset-x-0 top-0 h-1.5" style={{ background: c.color }} />
                  <div className="flex gap-1.5" aria-label={`${c.on.length} روز در هفته`}>
                    {WEEK.map((d, i) => {
                      const onDay = c.on.includes(i);
                      return <span key={d} className="grid size-8 place-items-center rounded-xl text-[12px] font-black" style={{ background: onDay ? c.color : C.lilacSoft, color: onDay ? '#fff' : '#9a9cc4' }}>{d}</span>;
                    })}
                  </div>
                  <div className="mt-5 text-[20px] font-black">{c.days}</div>
                  <div className="mt-1 flex flex-wrap gap-1.5 text-[12.5px] font-bold">
                    <span className="rounded-full px-2.5 py-0.5" style={{ background: C.lilacSoft }}>{c.mode}</span>
                    <span className="rounded-full px-2.5 py-0.5" style={{ background: C.lilacSoft }}>{c.who}</span>
                  </div>
                </motion.li>
              ))}
            </ul>
            <p className="mt-3 text-[12.5px] text-[#4b4d7d]">روزهای هفته نمونه است؛ برنامه دقیق هر ترم در تقویم آموزشی اعلام می‌شود.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-[24px] bg-white/70 p-5 text-[14px] leading-7 text-[#4b4d7d] ring-1 ring-[#1e1f63]/10"><b className="text-[#1e1f63]">پیش‌ثبت‌نام و استرداد:</b> زمان پیش‌ثبت‌نام هر ترم و شرایط استرداد شهریه را از کارشناسان آموزش بپرسید.</div>
              <div className="rounded-[24px] bg-white/70 p-5 text-[14px] leading-7 text-[#4b4d7d] ring-1 ring-[#1e1f63]/10"><b className="text-[#1e1f63]">ایام تعطیل:</b> روزهای تعطیل خانه زبان کرمانشاه پیش از شروع هر ترم اعلام می‌شود.</div>
            </div>
          </Container>
        </section>

        {/* private + workshops */}
        <section className="py-16 sm:py-24">
          <Container className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
            <div id="private" className="relative scroll-mt-24 overflow-hidden rounded-[32px] bg-[#1e1f63] p-7 text-white sm:p-10">
              <div aria-hidden className="mb-6 flex -space-x-3 rtl:space-x-reverse">
                {[C.saffron, C.lilac, '#ffffff', '#7f83d9'].map((c, i) => <span key={c} className="grid size-12 place-items-center rounded-full text-[15px] font-black ring-4 ring-[#1e1f63]" style={{ background: c, color: i === 2 || i === 0 ? C.navy : '#fff' }}>{(i + 1).toLocaleString('fa-IR')}</span>)}
              </div>
              <h2 className="text-[30px] font-black sm:text-[38px]">دوره‌های خصوصی</h2>
              <p className="mt-3 text-[15px] leading-8 text-white/75">گروه‌های کوچک ۱ تا ۴ نفره، آنلاین در سراسر کشور یا حضوری در واحدهای خانه زبان. همه دوره‌های عمومی و مکالمه‌محور، با برنامه‌ریزی دقیق جلسات، آزمون‌های کتبی استاندارد و مصاحبه شفاهی پایان هر دوره. کلاس اختصاصی برای سازمان‌ها و شرکت‌ها هم برگزار می‌شود.</p>
              <Hex className="pointer-events-none absolute -bottom-16 -left-10 h-56 w-48" color={C.blue} />
            </div>
            <div id="workshops" className="relative scroll-mt-24 overflow-hidden rounded-[32px] bg-[#f2b54a] p-7 text-[#1e1f63] sm:p-10">
              <span className="grid size-12 place-items-center rounded-2xl bg-[#1e1f63] text-[#f2b54a]"><Rocket className="size-6" /></span>
              <h2 className="mt-6 text-[30px] font-black sm:text-[38px]">کارگاه‌ها</h2>
              <p className="mt-3 text-[15px] leading-8 text-[#1e1f63]/80">کارگاه‌های آموزشی چندساعته، در مؤسسه و خارج از آن:</p>
              <ul className="mt-3 grid gap-2.5 text-[14.5px] leading-7">
                <li className="rounded-2xl bg-white/45 p-4"><b>کارگاه‌های تخصصی</b><br /><span className="text-[#1e1f63]/80">با تیم آموزش و اساتید برجسته، برای مهارت‌های تخصصی.</span></li>
                <li className="rounded-2xl bg-white/45 p-4"><b>کارگاه‌های تکمیلی و رایگان</b><br /><span className="text-[#1e1f63]/80">در طول هر ترم برای تمرین، تکرار و تقویت نکات زبانی.</span></li>
              </ul>
            </div>
          </Container>
        </section>

        {/* IELTS department */}
        <section id="ielts" className="relative scroll-mt-16 overflow-hidden bg-[#12133a] py-16 text-white sm:py-24">
          <div aria-hidden dir="ltr" className="pointer-events-none absolute -top-6 -right-4 text-[34vw] leading-none font-black text-transparent opacity-[0.07] select-none lg:text-[300px]" style={{ WebkitTextStroke: '2px #fff' }}>IELTS</div>
          <Container className="relative">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <SectionHead light kicker="دپارتمان آیلتس" title={<>از کلاس آمادگی تا <span className="text-[#f2b54a]">آزمون آزمایشی</span></>} text="برای مهاجرت یا ادامه تحصیل؛ آموزش، تمرین و شبیه‌سازی آزمون با استانداردهای بین‌المللی." className="mb-0 sm:mb-0" />
              <motion.button type="button" {...squish} onClick={() => navigate('/exam')} className="inline-flex h-14 items-center gap-2 rounded-full bg-[#f2b54a] px-7 text-[16px] font-black text-[#1e1f63] shadow-[0_18px_40px_-14px_rgb(242_181_74/0.6)]">
                آزمون ماک آیلتس<ArrowLeft className="size-4" />
              </motion.button>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {IELTS.map((x, i) => (
                <motion.li key={x.title} whileHover={reduce ? undefined : { y: -8 }} transition={{ type: 'spring', stiffness: 420, damping: 12 }}
                  className={cn('flex flex-col rounded-[26px] p-5', i === 3 ? 'bg-[#2f3194]' : 'bg-white/[0.05] ring-1 ring-white/10 ring-inset')}>
                  <span className="grid size-11 place-items-center rounded-2xl" style={{ background: i === 3 ? C.saffron : 'rgb(242 181 74 / 0.14)', color: i === 3 ? C.navy : C.saffron }}><x.icon className="size-5" /></span>
                  <h3 className="mt-4 text-[16.5px] font-black">{x.title}</h3>
                  <p className="mt-1.5 flex-1 text-[13.5px] leading-7 text-white/65">{x.text}</p>
                  {x.to ? <button type="button" onClick={() => navigate(x.to!)} className="mt-4 flex w-fit items-center gap-1 rounded text-[13.5px] font-extrabold text-[#f2b54a] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white/60">{x.cta}<ArrowLeft className="size-3.5" /></button> : null}
                </motion.li>
              ))}
            </ul>
          </Container>
        </section>

        {/* specialised */}
        <section id="special" className="scroll-mt-20 py-16 sm:py-24">
          <Container>
            <SectionHead kicker="دوره‌های تخصصی" title="برای مدرسان آینده و برای سازمان‌ها" />
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="relative overflow-hidden rounded-[32px] bg-[#2f3194] p-7 pb-28 text-white sm:p-10 sm:pb-10">
                <div className="latin text-[12px] font-bold tracking-[0.2em] text-white/60">TEACHER TRAINING COURSE</div>
                <h3 className="mt-2 text-[30px] font-black sm:text-[36px]">تربیت مدرس (TTC)</h3>
                <p className="mt-3 max-w-md text-[15px] leading-8 text-white/80">رویکرد متدمحور، ۴۰ تا ۵۰ ساعت آموزش تخصصی و عملی، فصلی و منظم. پس از ارزیابی نهایی گواهی پایان دوره، و برای قبول‌شدگان مدرک معتبر قابل استعلام از وزارت علوم.</p>
                <div className="relative z-10 mt-6 flex max-w-md flex-wrap gap-2 text-[13px] font-bold sm:ps-0 lg:pe-0">
                  {['۴۰–۵۰ ساعت', 'متدمحور', 'مدرک قابل استعلام'].map((t) => <span key={t} className="rounded-full bg-white/12 px-3 py-1.5">{t}</span>)}
                </div>
                <span aria-hidden className="absolute -bottom-8 -left-8 grid size-32 rotate-12 place-items-center rounded-full bg-[#f2b54a] text-center text-[#1e1f63] shadow-[0_20px_40px_-14px_rgb(0_0_0/0.5)] sm:size-36">
                  <span className="latin leading-tight font-black"><span className="block text-[26px]">TTC</span><span className="block text-[9px] tracking-[0.2em]">CERTIFIED</span></span>
                </span>
              </div>
              <div className="relative overflow-hidden rounded-[32px] bg-[#fff6e5] p-7 sm:p-10" style={HEX_PATTERN}>
                <span className="grid size-12 place-items-center rounded-2xl bg-[#2f3194] text-white"><Briefcase className="size-6" /></span>
                <h3 className="mt-6 text-[30px] font-black sm:text-[36px]">دوره‌های ویژه شرکت‌ها</h3>
                <p className="mt-3 max-w-md text-[15px] leading-8 text-[#4b4d7d]">یادگیری در هر شرایطی ممکن است. برای صرفه‌جویی در زمان، کلاس‌ها در محل سازمان یا مجموعه شما برگزار می‌شود؛ تخصصی، عمومی یا خصوصی.</p>
                <motion.button type="button" {...squish} onClick={() => go('contact')} className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-[#1e1f63] px-6 text-[14.5px] font-extrabold text-white">درخواست همکاری<ArrowLeft className="size-4" /></motion.button>
              </div>
            </div>
          </Container>
        </section>

        {/* why KLS */}
        <section id="why" className="relative scroll-mt-16 overflow-hidden bg-[#2f3194] py-16 text-white sm:py-24">
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-10 text-[340px] leading-none font-black text-transparent opacity-[0.12] select-none sm:text-[480px]" style={{ WebkitTextStroke: '3px #f2b54a' }}>۲۰</div>
          <Container className="relative">
            <SectionHead light kicker="چرا خانه زبان کرمانشاه؟" title={<><span className="text-[#f2b54a]">بیست</span> دلیل برای انتخاب ما</>} />
            <ol className="grid gap-2.5 sm:grid-cols-2">
              {WHY.map((w, i) => (
                <motion.li key={w} whileHover={reduce ? undefined : { x: -6 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}
                  className="flex items-center gap-3 rounded-2xl bg-white/[0.07] p-3.5 text-[14.5px] leading-7 ring-1 ring-white/10 ring-inset">
                  <span className="relative grid h-9 w-8 shrink-0 place-items-center">
                    <Hex className="absolute inset-0 size-full" color={i % 3 === 0 ? C.saffron : i % 3 === 1 ? '#ffffff' : C.lilac} />
                    <span className="relative text-[12px] font-black text-[#1e1f63] tabular">{(i + 1).toLocaleString('fa-IR')}</span>
                  </span>
                  <span className="min-w-0 text-white/90">{w}</span>
                </motion.li>
              ))}
            </ol>
          </Container>
        </section>

        {/* history */}
        <section id="history" className="scroll-mt-20 bg-[#fff6e5] py-16 sm:py-24" style={HEX_PATTERN}>
          <Container>
            <SectionHead kicker="تاریخچه" title="بیش از دو دهه آموزش زبان در کرمانشاه" text="یادگیری مبتنی بر نظم و تکرار، محیطی گرم و دوستانه در کنار دیسیپلین، و به‌روزرسانی مداوم محتوا و دانش مدرسان، از اصول بنیادین ماست." />
            <ol className="grid gap-3 sm:grid-cols-5 sm:gap-4">
              {HISTORY.map(([y, title, t], i) => (
                <motion.li key={y} whileHover={reduce ? undefined : { y: -6, rotate: i % 2 ? 1 : -1 }} transition={{ type: 'spring', stiffness: 420, damping: 11 }}
                  className="relative rounded-[26px] p-5" style={{ background: i === 4 ? C.blue : '#ffffff', color: i === 4 ? '#fff' : C.navy }}>
                  <div className="text-[34px] leading-none font-black tabular" style={{ color: i === 4 ? C.saffron : C.saffronDeep }}>{y}</div>
                  <div className="mt-3 text-[15px] font-black">{title}</div>
                  <p className={cn('mt-1 text-[13px] leading-7', i === 4 ? 'text-white/75' : 'text-[#4b4d7d]')}>{t}</p>
                </motion.li>
              ))}
            </ol>
          </Container>
        </section>

        {/* portal + downloads */}
        <section className="py-16 sm:py-24">
          <Container className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
            <div id="portal" className="relative flex scroll-mt-24 flex-col overflow-hidden rounded-[32px] bg-[#12133a] p-7 text-white sm:p-9">
              <Hex className="pointer-events-none absolute -top-10 -left-10 h-48 w-40" color={C.blue} />
              <span className="relative grid size-12 place-items-center rounded-2xl bg-[#f2b54a] text-[#1e1f63]"><Person className="size-6" /></span>
              <h2 className="relative mt-5 text-[28px] font-black">پورتال زبان‌آموز</h2>
              <p className="relative mt-2 flex-1 text-[14.5px] leading-7 text-white/70">ثبت‌نام آنلاین و مشاهده نمرات از سامانه گنبد دانش. اولین قدم ثبت‌نام، تعیین سطح است.</p>
              <div className="relative mt-6 grid gap-2 sm:grid-cols-2">
                <Button className="bg-white text-[#1b1c3f]" onPress={() => navigate('/exam?type=placement')}>ثبت‌نام آنلاین</Button>
                <Button variant="ghost" className="border border-white/25 text-white hover:bg-white/10" onPress={() => go('contact')}>مشاهده نمرات</Button>
              </div>
            </div>
            <div id="downloads" className="scroll-mt-24 rounded-[32px] bg-white p-6 ring-1 ring-[#1e1f63]/10 sm:p-9">
              <div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-[#eef0fb] text-[#2f3194]"><ArrowDownToLine className="size-6" /></span><h2 className="text-[28px] font-black">دانلود</h2></div>
              <p className="mt-2 text-[14px] text-[#4b4d7d]">فایل‌های صوتی و تصویری کتاب‌ها، دسته‌بندی‌شده بر اساس رده سنی.</p>
              <ul className="mt-5 grid grid-cols-2 gap-2.5">
                {DOWNLOADS.map((d) => (
                  <li key={d.group} className="rounded-2xl p-4" style={{ background: d.color, color: d.color === C.saffron || d.color === C.lilac ? C.navy : '#fff' }}>
                    <div className="text-[17px] font-black">{d.group}</div>
                    <div className="mt-0.5 text-[13px] font-bold opacity-80">{d.books} کتاب اصلی</div>
                    <div className="mt-3 flex gap-1.5 text-[11.5px] font-bold">
                      <span className={cn('flex items-center gap-1 rounded-full px-2 py-0.5', d.audio ? 'bg-current/15' : 'opacity-40')}>{d.audio ? <CircleCheck className="size-3" /> : null}صوتی</span>
                      <span className={cn('flex items-center gap-1 rounded-full px-2 py-0.5', d.image ? 'bg-current/15' : 'line-through opacity-45')}>{d.image ? <CircleCheck className="size-3" /> : null}تصویری</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </section>

        {/* gallery / instagram (proposal: each box is a post or reel linking to Instagram) */}
        <section id="gallery" className="scroll-mt-20 pb-16 sm:pb-24">
          <Container>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-3 sm:mb-11">
              <SectionHead kicker="گالری" title="تازه‌ترین‌ها در اینستاگرام" className="mb-0 sm:mb-0" />
              <a href="https://instagram.com/klschool.ir" target="_blank" rel="noreferrer" className="latin rounded-full bg-[#1e1f63] px-4 py-2 text-[14px] font-bold text-white hover:bg-[#2f3194]" dir="ltr">@KLSchool.ir</a>
            </div>
            <ul className="grid grid-cols-3 gap-2.5 sm:gap-5">
              {[
                { bg: C.blue, cap: 'کلاس مکالمه بزرگسالان', r: -2.5, tag: 'Reel' },
                { bg: C.saffron, cap: 'جشن پایان ترم کودکان', r: 2, tag: 'Post', dark: true },
                { bg: C.ink, cap: 'کارگاه Writing آیلتس', r: -1, tag: 'Reel' },
              ].map((g) => (
                <motion.li key={g.cap} initial={{ rotate: g.r }} whileHover={reduce ? undefined : { rotate: 0, scale: 1.03 }} transition={{ type: 'spring', stiffness: 380, damping: 11 }}>
                  <a href="https://instagram.com/klschool.ir" target="_blank" rel="noreferrer" className="group relative flex aspect-[4/5] items-end overflow-hidden rounded-[24px] p-3 outline-none focus-visible:ring-4 focus-visible:ring-[#7f83d9] sm:p-5 lg:aspect-square" style={{ background: g.bg, color: g.dark ? C.navy : '#fff' }}>
                    <span aria-hidden className="absolute inset-0 opacity-20 [background-image:radial-gradient(currentColor_1.2px,transparent_1.3px)] [background-size:16px_16px]" />
                    <Hex className="absolute -top-8 -left-8 h-40 w-36 transition-transform duration-500 group-hover:rotate-30" color={g.dark ? 'rgb(255 255 255 / 0.4)' : 'rgb(255 255 255 / 0.12)'} />
                    <span className="latin absolute top-3 right-3 rounded-full bg-current/15 px-2 py-0.5 text-[10.5px] font-bold sm:top-4 sm:right-4">{g.tag}</span>
                    <span className="relative text-[12px] leading-5 font-black sm:text-[17px] sm:leading-7">{g.cap}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
          </Container>
        </section>

        {/* contact */}
        <section id="contact" className="scroll-mt-20 px-3 pb-16 sm:px-5 sm:pb-24">
          <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-[36px] bg-[#12133a] px-6 py-12 text-white sm:px-12 sm:py-16">
            <Hex className="pointer-events-none absolute -top-24 -left-12 h-56 w-48" color={C.saffron} />
            <Hex className="pointer-events-none absolute -top-28 left-32 h-40 w-36" color={C.blue} />
            <div className="relative grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
              <div>
                <h2 className="text-[32px] leading-[1.3] font-black sm:text-[46px]">مشاوره آموزشی، <span className="text-[#f2b54a]">تعیین سطح</span> و ثبت‌نام</h2>
                <p className="mt-3 max-w-md text-[15.5px] leading-8 text-white/65">در تلگرام، واتس‌اپ، بله و روبیکا هم با همان شماره موبایل پاسخ‌گو هستیم.</p>
                <motion.button type="button" {...squish} onClick={() => navigate('/exam?type=placement')} className="mt-7 inline-flex h-14 items-center gap-2 rounded-full bg-white px-7 text-[16px] font-black text-[#1e1f63]">تعیین سطح آنلاین رایگان<ArrowLeft className="size-4" /></motion.button>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {PHONES.map((p, i) => (
                  <li key={p.value}>
                    <a href={`tel:${p.value}`} className={cn('flex items-center gap-3 rounded-2xl p-4 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/60', i === 0 ? 'bg-[#f2b54a] text-[#1e1f63]' : 'bg-white/[0.07] ring-1 ring-white/10 ring-inset hover:bg-white/[0.12]')}>
                      <Handset className={cn('size-5 shrink-0', i === 0 ? '' : 'text-[#f2b54a]')} />
                      <span className="min-w-0"><span className="block text-[12px] opacity-70">{p.label}</span><span className="block text-[17px] font-black tabular" dir="ltr">{p.show}</span></span>
                    </a>
                  </li>
                ))}
                <li><a href="https://instagram.com/klschool.ir" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10 ring-inset hover:bg-white/[0.12]"><Picture className="size-5 shrink-0 text-[#f2b54a]" /><span><span className="block text-[12px] text-white/60">اینستاگرام</span><span className="latin block text-[15px] font-bold" dir="ltr">KLSchool.ir</span></span></a></li>
                <li><a href="https://t.me/KLSchool" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10 ring-inset hover:bg-white/[0.12]"><LogoTelegram className="size-5 shrink-0 text-[#f2b54a]" /><span><span className="block text-[12px] text-white/60">تلگرام</span><span className="latin block text-[15px] font-bold" dir="ltr">KLSchool</span></span></a></li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      {/* footer (proposal: a closing menu, like the partner sites) */}
      <footer className="bg-[#1e1f63] text-white">
        <Container className="grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5"><LogoMark className="size-9 [--brand:#fff]" /><span className="text-[17px] font-black">خانه زبان کرمانشاه</span></div>
            <p className="mt-3 max-w-sm text-[13.5px] leading-7 text-white/65">آموزش زبان انگلیسی برای کودکان، نوجوانان و بزرگسالان؛ آیلتس، تربیت مدرس و دوره‌های سازمانی. دارای مجوز رسمی از وزارت علوم، تحقیقات و فناوری.</p>
            <div className="mt-3 flex items-center gap-1.5 text-[13px] text-white/80"><MapPin className="size-4 text-[#f2b54a]" />کرمانشاه</div>
          </div>
          {[
            { title: 'دوره‌ها', links: [['دوره کودکان', '#ages:kids'], ['دوره نوجوانان', '#ages:teens'], ['دوره بزرگسالان', '#ages:adults'], ['دوره‌های خصوصی', '#private'], ['تربیت مدرس (TTC)', '#special']] },
            { title: 'آیلتس', links: [['کلاس آمادگی آیلتس', '#ielts'], ['آزمون ماک آیلتس', '/exam'], ['ماک تک‌مهارت', '/exam?type=single'], ['تعیین سطح آنلاین', '/exam?type=placement']] },
            { title: 'خانه زبان', links: [['چرا خانه زبان؟', '#why'], ['تاریخچه', '#history'], ['تقویم آموزشی', '#calendar'], ['دانلود', '#downloads'], ['تماس با ما', '#contact']] },
          ].map((col) => (
            <div key={col.title}>
              <div className="flex items-center gap-1.5 text-[13.5px] font-black text-[#f2b54a]"><Hex className="h-2.5 w-2" color={C.saffron} />{col.title}</div>
              <ul className="mt-3 grid gap-1">
                {col.links.map(([l, to]) => <li key={l}><button type="button" onClick={() => follow(to)} className="py-1 text-start text-[13.5px] text-white/70 hover:text-white">{l}</button></li>)}
              </ul>
            </div>
          ))}
        </Container>
        <Container className="flex flex-col gap-2 border-t border-white/10 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© ۱۴۰۵ کلیه حقوق این وب‌سایت متعلق به خانه زبان کرمانشاه است.</span>
          <span>آزمون ماک تمرینی است و مدرک رسمی IELTS صادر نمی‌کند.</span>
        </Container>
      </footer>
    </div>
  );
}
