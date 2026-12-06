import {
  ArrowDownToLine, ArrowLeft, Bars, Book, Briefcase, Calendar, ChevronDown, CircleCheck, Comments, Display, GraduationCap,
  Handset, Headphones, Heart, LogoTelegram, MapPin, Person, Persons, Picture, Rocket, Sparkles, Xmark,
} from '@gravity-ui/icons';
import { Button, cn } from '@heroui/react';
import { useEffect, useState, type ComponentType, type ReactNode, type SVGProps } from 'react';
import { useNavigate } from 'react-router';
import { DitherSwap } from '@/components/DitherSwap';
import { LogoMark } from '@/components/Logo';

// The KLS School homepage (initial proposal, «پروپوزال اولیه»): a general page for the whole
// institute — general English for three age groups, private classes, workshops, the IELTS
// department, teacher training — with the exam section reachable from the IELTS block.
// Each section has an id so the menu, the tiles and the footer can link straight to it.

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-[1160px] px-4 sm:px-6', className)}>{children}</div>;
}

function SectionHead({ kicker, title, text, className }: { kicker?: string; title: string; text?: ReactNode; className?: string }) {
  return (
    <div className={cn('mb-7 max-w-2xl sm:mb-9', className)}>
      {kicker ? <div className="mb-2 text-[13px] font-bold text-[var(--kl-saffron-700)]">{kicker}</div> : null}
      <h2 className="text-[24px] leading-10 font-extrabold text-balance sm:text-[32px] sm:leading-[1.35]">{title}</h2>
      {text ? <p className="mt-2 text-[15px] leading-8 text-ink-2">{text}</p> : null}
    </div>
  );
}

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

function useFollow() {
  const navigate = useNavigate();
  const [, setAge] = useAgeHash();
  return (to: string) => {
    if (to.startsWith('/')) { navigate(to); return; }
    const [id, age] = to.slice(1).split(':');
    if (age) setAge(age as Age);
    go(id);
  };
}

function MegaMenu({ onFollow }: { onFollow: (to: string) => void }) {
  return (
    <nav aria-label="منوی اصلی" className="hidden items-center gap-1 lg:flex">
      {MENU.map((item) => (
        <div key={item.label} className="group relative">
          <button type="button" className="flex h-10 items-center gap-1 rounded-lg px-3 text-[14px] font-semibold text-ink-2 outline-none transition-colors hover:bg-default hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus" aria-haspopup="true">
            {item.label}<ChevronDown className="size-3.5 transition-transform group-focus-within:rotate-180 group-hover:rotate-180" />
          </button>
          {/* The panel scrolls inside itself, so it never runs off a short screen. */}
          <div className="invisible absolute top-full start-0 z-40 pt-2 opacity-0 transition-[opacity,visibility] duration-150 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
            <div className="flex max-h-[calc(100dvh-5rem)] gap-8 overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-[0_24px_60px_-12px_rgb(12_17_23/0.25)]">
              {item.columns.map((col) => (
                <div key={col.title} className="w-48">
                  <div className="mb-2 text-[12.5px] font-bold text-[var(--kl-saffron-700)]">{col.title}</div>
                  <ul className="grid gap-0.5">
                    {col.links.map((l) => (
                      <li key={l.label}>
                        <button type="button" onClick={() => onFollow(l.to)} className="w-full rounded-lg px-2 py-1.5 text-start text-[13.5px] text-ink-2 outline-none hover:bg-default hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus">{l.label}</button>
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
  return (
    <div id="mobile-menu" className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto overscroll-contain border-t border-border bg-surface lg:hidden">
      <div className="grid gap-1 px-4 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {MENU.map((item) => (
          <details key={item.label} className="group rounded-xl border border-border">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-[15px] font-bold [&::-webkit-details-marker]:hidden">
              {item.label}<ChevronDown className="size-4 transition-transform group-open:rotate-180" />
            </summary>
            <div className="grid gap-3 border-t border-separator px-4 py-3">
              {item.columns.map((col) => (
                <div key={col.title}>
                  <div className="text-[12px] font-bold text-[var(--kl-saffron-700)]">{col.title}</div>
                  {col.links.map((l) => (
                    <button key={l.label} type="button" onClick={() => { onClose(); onFollow(l.to); }} className="block w-full py-2 text-start text-[14px] text-ink-2">{l.label}</button>
                  ))}
                </div>
              ))}
            </div>
          </details>
        ))}
        <div className="mt-3 grid grid-cols-3 gap-2">
          {QUICK.map((q) => (
            <button key={q.label} type="button" onClick={() => { onClose(); onFollow(q.to); }} className="flex flex-col items-center gap-1.5 rounded-xl bg-accent-soft px-2 py-3 text-[12.5px] font-semibold text-accent-soft-foreground">
              <q.icon className="size-5" />{q.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Proposal: three buttons at the left end of the main bar.
const QUICK: { label: string; to: string; icon: Icon }[] = [
  { label: 'پورتال زبان‌آموز', to: '#portal', icon: Person },
  { label: 'دانلود', to: '#downloads', icon: ArrowDownToLine },
  { label: 'تماس', to: '#contact', icon: Handset },
];

// ---------- hero banner (proposal: several images that link to the collections) ----------

interface Slide { id: string; kicker: string; title: string; text: string; cta: string; to: string; bg: string; art: ReactNode }

function ArtAges() {
  return (
    <svg viewBox="0 0 220 180" className="h-full w-full" aria-hidden>
      <circle cx="60" cy="118" r="34" fill="var(--kl-saffron-400, #f2b54a)" />
      <circle cx="122" cy="98" r="46" fill="#fff" opacity=".95" />
      <circle cx="176" cy="74" r="30" fill="#7f83d9" />
      <rect x="20" y="152" width="180" height="8" rx="4" fill="#fff" opacity=".35" />
    </svg>
  );
}
function ArtIelts() {
  return (
    <svg viewBox="0 0 220 180" className="h-full w-full" aria-hidden>
      {[0, 1, 2, 3].map((i) => <rect key={i} x={26 + i * 44} y={150 - (38 + i * 24)} width="30" height={38 + i * 24} rx="8" fill={i === 3 ? '#E3961A' : '#fff'} opacity={i === 3 ? 1 : 0.35 + i * 0.2} />)}
      <text x="110" y="30" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff" fontFamily="system-ui">7.5</text>
    </svg>
  );
}
function ArtLevel() {
  return (
    <svg viewBox="0 0 220 180" className="h-full w-full" aria-hidden>
      {['A1', 'A2', 'B1', 'B2', 'C1'].map((l, i) => (
        <g key={l}>
          <rect x={14 + i * 40} y={140 - i * 22} width="34" height={22 + i * 22} rx="6" fill={i === 2 ? '#fff' : 'rgb(255 255 255 / .25)'} />
          <text x={31 + i * 40} y={134 - i * 22} textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff" fontFamily="system-ui">{l}</text>
        </g>
      ))}
    </svg>
  );
}

const SLIDES: Slide[] = [
  { id: 'term', kicker: 'ثبت‌نام ترم جدید', title: 'انگلیسی برای کودک، نوجوان و بزرگسال', text: 'کلاس‌های مکالمه‌محور در هفت ترم سال، از سطح پایه تا پیشرفته؛ آنلاین یا حضوری، عمومی یا خصوصی.', cta: 'دیدن دوره‌ها', to: '#ages', bg: 'bg-[var(--kl-blue-600)]', art: <ArtAges /> },
  { id: 'ielts', kicker: 'دپارتمان آیلتس', title: 'آزمون آزمایشی آیلتس، همین حالا', text: 'ماک کامل یا تک‌مهارت، آنلاین یا در سالن مؤسسه، با کارنامه و بازخورد تخصصی هر مهارت.', cta: 'انتخاب آزمون ماک', to: '/exam', bg: 'bg-[#1e1f63]', art: <ArtIelts /> },
  { id: 'level', kicker: 'رایگان و آنلاین', title: 'سطح خودت را در ۱۵ دقیقه پیدا کن', text: 'آزمون تعیین سطح آنلاین؛ سطح CEFR و کلاس پیشنهادی را همان لحظه می‌بینید.', cta: 'شروع تعیین سطح', to: '/exam?type=placement', bg: 'bg-[#a8620c]', art: <ArtLevel /> },
];

function SlideCard({ s, onFollow }: { s: Slide; onFollow: (to: string) => void }) {
  return (
    <div className={cn('relative flex h-full flex-col overflow-hidden text-white sm:flex-row sm:items-center', s.bg)}>
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.14] [background-image:radial-gradient(rgb(255_255_255/0.7)_1px,transparent_1px)] [background-size:14px_14px]" />
      <div className="relative min-w-0 flex-1 p-6 sm:p-10 short:p-5">
        <div className="mb-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-[12.5px] font-semibold">{s.kicker}</div>
        <h1 className="text-[26px] leading-[1.4] font-extrabold text-balance sm:text-[40px] short:text-[22px]">{s.title}</h1>
        <p className="mt-3 max-w-[46ch] text-[14.5px] leading-7 text-white/80 sm:text-[16px] sm:leading-8">{s.text}</p>
        <Button className="mt-6 bg-white text-[#1b1c3f] short:mt-4" onPress={() => onFollow(s.to)}>{s.cta}<ArrowLeft /></Button>
      </div>
      <div className="relative hidden h-[220px] w-[280px] shrink-0 p-6 sm:block">{s.art}</div>
    </div>
  );
}

function HeroBanner({ onFollow }: { onFollow: (to: string) => void }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % SLIDES.length), 5200);
    return () => window.clearInterval(t);
  }, [paused]);
  const s = SLIDES[i];
  return (
    <div className="grid gap-3" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)}>
      {/* reserve keeps the banner at the height of its tallest slide, so nothing below it jumps. */}
      <DitherSwap swapKey={s.id} tone="dark" duration={1100} reserve={SLIDES.map((x) => <SlideCard key={x.id} s={x} onFollow={onFollow} />)} className="overflow-hidden rounded-[28px] shadow-[0_24px_60px_-24px_rgb(30_31_99/0.55)]">
        <SlideCard s={s} onFollow={onFollow} />
      </DitherSwap>
      <div role="tablist" aria-label="بنرها" className="flex justify-center gap-1.5">
        {SLIDES.map((x, n) => (
          <button key={x.id} type="button" role="tab" aria-selected={n === i} aria-label={x.kicker} onClick={() => { setI(n); setPaused(true); }}
            className="grid h-6 place-items-center px-0.5 outline-none focus-visible:ring-2 focus-visible:ring-focus rounded-full">
            <span className={cn('block h-1.5 rounded-full transition-[width,background-color] duration-300', n === i ? 'w-7 bg-accent' : 'w-1.5 bg-line-strong')} />
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- collections grid (proposal: eight boxes, each linking to its section) ----------

const TILES: { label: string; note: string; to: string; icon: Icon }[] = [
  { label: 'دوره‌های عمومی', note: 'کودک، نوجوان، بزرگسال', to: '#ages', icon: Persons },
  { label: 'دوره‌های خصوصی', note: 'گروه‌های ۱ تا ۴ نفره', to: '#private', icon: Person },
  { label: 'آیلتس', note: 'کلاس، کارگاه، ماک', to: '#ielts', icon: GraduationCap },
  { label: 'تربیت مدرس', note: 'TTC · ۴۰ تا ۵۰ ساعت', to: '#special', icon: Book },
  { label: 'تقویم آموزشی', note: 'هفت ترم در سال', to: '#calendar', icon: Calendar },
  { label: 'خدمات آنلاین', note: 'تعیین سطح، ثبت‌نام، ماک', to: '#portal', icon: Display },
  { label: 'گالری', note: 'کلاس‌ها و رویدادها', to: '#gallery', icon: Picture },
  { label: 'چرا خانه زبان؟', note: 'بیست دلیل', to: '#why', icon: Heart },
];

// ---------- age groups ----------

type Age = 'kids' | 'teens' | 'adults';
let ageListeners: ((a: Age) => void)[] = [];
let currentAge: Age = 'adults';
function useAgeHash(): [Age, (a: Age) => void] {
  const [age, setLocal] = useState<Age>(currentAge);
  useEffect(() => { ageListeners.push(setLocal); return () => { ageListeners = ageListeners.filter((f) => f !== setLocal); }; }, []);
  return [age, (a) => { currentAge = a; ageListeners.forEach((f) => f(a)); }];
}

const AGES: Record<Age, { label: string; range: string; when: string; intro: string; reasons: [string, string][] }> = {
  kids: {
    label: 'کودکان', range: '۷ تا ۱۱ سال', when: 'دو روز در هفته',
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
    label: 'نوجوانان', range: '۱۲ تا ۱۸ سال', when: 'دو روز و یک روز در هفته',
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
    label: 'بزرگسالان', range: '۲۰ سال به بالا', when: 'یک، دو و سه روز در هفته',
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
  const [age, setAge] = useAgeHash();
  const a = AGES[age];
  const body = (k: Age) => {
    const x = AGES[k];
    return (
      <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[1fr_1.15fr] lg:gap-8">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h3 className="text-[22px] font-extrabold">{x.label}</h3>
            <span className="text-[14px] font-semibold text-accent">{x.range}</span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-[13px] text-muted"><Calendar className="size-4" />{x.when}</div>
          <p className="mt-3 text-[14.5px] leading-8 text-ink-2">{x.intro}</p>
          <Button variant="secondary" className="mt-4" onPress={() => go('contact')}>مشاوره و ثبت‌نام<ArrowLeft /></Button>
        </div>
        <ul className="grid content-start gap-2 sm:grid-cols-2">
          {x.reasons.map(([t, d]) => (
            <li key={t} className="rounded-xl bg-surface-secondary p-3.5">
              <div className="flex items-center gap-2 text-[14px] font-bold"><CircleCheck className="size-4 shrink-0 text-accent" />{t}</div>
              <div className="mt-1 text-[13px] leading-6 text-ink-2">{d}</div>
            </li>
          ))}
        </ul>
      </div>
    );
  };
  return (
    <div>
      <div role="tablist" aria-label="رده سنی" className="mb-3 inline-flex gap-1 rounded-2xl bg-surface p-1 ring-1 ring-border ring-inset">
        {(Object.keys(AGES) as Age[]).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={age === k} onClick={() => setAge(k)}
            className={cn('rounded-xl px-4 py-2 text-[14px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus sm:px-5', age === k ? 'bg-accent text-white' : 'text-ink-2 hover:text-foreground')}>
            {AGES[k].label}
          </button>
        ))}
      </div>
      <DitherSwap swapKey={age} duration={900} reserve={(Object.keys(AGES) as Age[]).map((k) => <div key={k}>{body(k)}</div>)} className="overflow-hidden rounded-3xl border border-border bg-surface">
        <div aria-label={a.label}>{body(age)}</div>
      </DitherSwap>
    </div>
  );
}

// ---------- page ----------

const CALENDAR: { days: string; mode: string; who: string }[] = [
  { days: 'سه روز در هفته', mode: 'ترمیک', who: 'بزرگسالان' },
  { days: 'دو روز در هفته', mode: 'ترمیک', who: 'کودکان و نوجوانان' },
  { days: 'سه روز در هفته', mode: 'فشرده', who: 'بزرگسالان' },
  { days: 'یک روز در هفته', mode: 'ترمیک', who: 'بزرگسالان و نوجوانان' },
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

const HISTORY: [string, string][] = [
  ['۱۳۸۰', 'تأسیس آموزشگاه زبان معرفت در کرمانشاه برای کودکان، نوجوانان و بزرگسالان؛ و در سال دوم، زبان‌های ایتالیایی، آلمانی و فرانسوی.'],
  ['۱۳۹۰', 'نمایندگی سفیر گفتمان، واحد خواهران بزرگسال و نوجوان در خیابان شهر فرنگ.'],
  ['۱۳۹۲', 'نمایندگی دوم سفیر گفتمان، واحد خواهران در خیابان برق (گلایول) برای همه رده‌های سنی.'],
  ['۱۳۹۶', 'تلفیق معرفت و سفیر شهر فرنگ در یک واحد مشترک؛ مجهزترین واحد سفیر گفتمان در غرب کشور.'],
  ['۱۳۹۷', 'تأسیس خانه زبان کرمانشاه به عنوان یک آموزشگاه محلی و یک مؤسسه در سطح کشوری.'],
];

const DOWNLOADS: { group: string; books: string; audio: boolean; image: boolean }[] = [
  { group: 'کودک', books: '۸', audio: true, image: false },
  { group: 'نوجوان', books: '۱۱', audio: true, image: true },
  { group: 'بزرگسال', books: '۶ تا ۸', audio: true, image: true },
  { group: 'آیلتس', books: '۴', audio: true, image: false },
];

const PHONES = [{ label: 'موبایل', value: '09056458565', show: '۰۹۰۵ ۶۴۵ ۸۵۶۵' }, { label: 'ثابت', value: '08337249555', show: '۰۸۳-۳۷۲۴۹۵۵۵' }, { label: 'ثابت', value: '08337249585', show: '۰۸۳-۳۷۲۴۹۵۸۵' }, { label: 'ثابت', value: '08337249580', show: '۰۸۳-۳۷۲۴۹۵۸۰' }];

export function LandingPage() {
  const navigate = useNavigate();
  const follow = useFollow();
  const [menu, setMenu] = useState(false);
  useEffect(() => { document.title = 'خانه زبان کرمانشاه · KLS School'; }, []);

  return (
    <div className="min-h-dvh bg-canvas">
      {/* header: mega menu on desktop, a full-height scrolling sheet on phones */}
      <header className="sticky top-0 z-40 short:static border-b border-border bg-surface/90 backdrop-blur">
        <Container className="flex h-16 items-center gap-3">
          <a href="#/" className="flex shrink-0 items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-focus rounded-lg" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <LogoMark className="size-8" />
            <span className="leading-tight">
              <span className="latin block text-[15px] font-extrabold text-[var(--kl-blue-600)]">KLS <span className="font-semibold">School</span></span>
              <span className="block text-[11px] text-muted">خانه زبان کرمانشاه</span>
            </span>
          </a>
          <div className="flex-1 lg:flex lg:justify-center"><MegaMenu onFollow={follow} /></div>
          <div className="hidden items-center gap-1 lg:flex">
            {QUICK.map((q) => (
              <Button key={q.label} size="sm" variant={q.to === '#portal' ? 'primary' : 'tertiary'} onPress={() => follow(q.to)}>{q.label}</Button>
            ))}
          </div>
          <Button size="sm" className="lg:hidden" onPress={() => navigate('/exam')}>آزمون ماک</Button>
          <Button isIconOnly size="sm" variant="tertiary" className="lg:hidden" aria-label={menu ? 'بستن منو' : 'منو'} aria-expanded={menu} aria-controls="mobile-menu" onPress={() => setMenu((m) => !m)}>
            {menu ? <Xmark /> : <Bars />}
          </Button>
        </Container>
      </header>
      {/* Outside the header: its backdrop-blur would make a fixed child size itself to the header. */}
      <MobileMenu open={menu} onClose={() => setMenu(false)} onFollow={follow} />

      <main>
        <section className="pt-4 pb-10 sm:pt-8 sm:pb-14">
          <Container><HeroBanner onFollow={follow} /></Container>
        </section>

        {/* collections */}
        <section aria-label="بخش‌های خانه زبان" className="pb-14 sm:pb-20">
          <Container>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {TILES.map((t) => (
                <li key={t.label}>
                  <button type="button" onClick={() => follow(t.to)}
                    className="group flex h-full w-full flex-col items-start gap-3 rounded-2xl border border-border bg-surface p-4 text-start outline-none transition-[border-color,transform] hover:-translate-y-0.5 hover:border-accent focus-visible:ring-2 focus-visible:ring-focus sm:p-5">
                    <span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent transition-colors group-hover:bg-accent group-hover:text-white"><t.icon className="size-5" /></span>
                    <span>
                      <span className="block text-[15px] font-bold">{t.label}</span>
                      <span className="mt-0.5 block text-[12.5px] text-muted">{t.note}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        {/* education system */}
        <section id="system" className="scroll-mt-20 border-y border-border bg-surface py-14 sm:py-20">
          <Container className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <SectionHead kicker="سیستم آموزشی" title="مکالمه‌محور، با زبان‌آموز در مرکز کلاس" className="mb-5 sm:mb-5" />
              <div className="grid gap-3 text-[15px] leading-8 text-ink-2">
                <p>کلاس‌های خانه زبان کرمانشاه با محوریت <b className="text-foreground">مکالمه</b> و رویکرد <b className="text-foreground">متدمحور</b> طراحی شده‌اند. دوره‌ها در سه رده سنی کودک، نوجوان و بزرگسال، از سطح پایه تا پیشرفته برگزار می‌شوند.</p>
                <p>کلاس‌های <b className="text-foreground">آنلاین، حضوری، عمومی و خصوصی</b> را برای هر حرفه و مشغله‌ای ارائه می‌دهیم. چهار مهارت Reading، Listening، Speaking و Writing به‌طور کامل پوشش داده می‌شود.</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              {[['۷', 'ترم آموزشی در سال'], ['۳', 'رده سنی'], ['۴', 'مهارت اصلی زبان'], ['A1–C1', 'از پایه تا پیشرفته']].map(([v, l], i) => (
                <div key={l} className={cn('rounded-2xl p-5', i === 0 ? 'bg-[var(--kl-blue-600)] text-white' : 'bg-surface-secondary')}>
                  <dd className={cn('text-[34px] leading-none font-extrabold', i === 3 && 'latin text-[28px]')}>{v}</dd>
                  <dt className={cn('mt-2 text-[13px]', i === 0 ? 'text-white/75' : 'text-ink-2')}>{l}</dt>
                </div>
              ))}
            </dl>
          </Container>
        </section>

        {/* age groups */}
        <section id="ages" className="scroll-mt-20 py-14 sm:py-20">
          <Container>
            <SectionHead kicker="دوره زبان انگلیسی گروهی" title="کلاسی که برای سن شما ساخته شده" text="کلاس‌ها بر اساس رده سنی جدا شده‌اند تا ارتباط مدرس و زبان‌آموز یکدست‌تر باشد." />
            <AgeGroups />
          </Container>
        </section>

        {/* calendar */}
        <section id="calendar" className="scroll-mt-20 border-y border-border bg-surface py-14 sm:py-20">
          <Container>
            <SectionHead kicker="تقویم آموزشی" title="هفت ترم در سال، با برنامه‌ای که از قبل می‌دانید" text="تقویم آموزشی سال آینده در پایان هر سال اعلام می‌شود تا مسیر یادگیری منظم، پیوسته و هدفمند باشد." />
            <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {CALENDAR.map((c) => (
                <li key={c.days + c.mode + c.who} className="rounded-2xl border border-border bg-canvas p-4 sm:p-5">
                  <Calendar className="size-5 text-accent" />
                  <div className="mt-3 text-[15px] font-extrabold sm:text-[17px]">{c.days}</div>
                  <div className="mt-1 text-[13.5px] text-ink-2">{c.mode} · {c.who}</div>
                </li>
              ))}
            </ul>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-dashed border-line-strong p-4 text-[13.5px] leading-7 text-ink-2"><b className="text-foreground">پیش‌ثبت‌نام و استرداد:</b> زمان پیش‌ثبت‌نام هر ترم و شرایط استرداد شهریه را از کارشناسان آموزش بپرسید.</div>
              <div className="rounded-2xl border border-dashed border-line-strong p-4 text-[13.5px] leading-7 text-ink-2"><b className="text-foreground">ایام تعطیل:</b> روزهای تعطیل خانه زبان کرمانشاه پیش از شروع هر ترم اعلام می‌شود.</div>
            </div>
          </Container>
        </section>

        {/* private + workshops */}
        <section className="py-14 sm:py-20">
          <Container className="grid gap-4 lg:grid-cols-2">
            <div id="private" className="scroll-mt-20 rounded-3xl border border-border bg-surface p-6 sm:p-8">
              <Person className="size-6 text-accent" />
              <h2 className="mt-3 text-[22px] font-extrabold">دوره‌های خصوصی</h2>
              <p className="mt-2 text-[14.5px] leading-8 text-ink-2">گروه‌های کوچک ۱ تا ۴ نفره، آنلاین در سراسر کشور یا حضوری در واحدهای خانه زبان. همه دوره‌های عمومی و مکالمه‌محور، با برنامه‌ریزی دقیق جلسات، آزمون‌های کتبی استاندارد و مصاحبه شفاهی پایان هر دوره. کلاس اختصاصی برای سازمان‌ها و شرکت‌ها هم برگزار می‌شود.</p>
            </div>
            <div id="workshops" className="scroll-mt-20 rounded-3xl border border-border bg-surface p-6 sm:p-8">
              <Rocket className="size-6 text-accent" />
              <h2 className="mt-3 text-[22px] font-extrabold">کارگاه‌ها</h2>
              <p className="mt-2 text-[14.5px] leading-8 text-ink-2">کارگاه‌های آموزشی چندساعته، در مؤسسه و خارج از آن:</p>
              <ul className="mt-2 grid gap-2 text-[14px] leading-7 text-ink-2">
                <li className="flex gap-2"><CircleCheck className="mt-1.5 size-4 shrink-0 text-accent" /><span><b className="text-foreground">کارگاه‌های تخصصی</b> با تیم آموزش و اساتید برجسته، برای مهارت‌های تخصصی.</span></li>
                <li className="flex gap-2"><CircleCheck className="mt-1.5 size-4 shrink-0 text-accent" /><span><b className="text-foreground">کارگاه‌های تکمیلی و رایگان</b> در طول هر ترم برای تمرین، تکرار و تقویت نکات زبانی.</span></li>
              </ul>
            </div>
          </Container>
        </section>

        {/* IELTS department */}
        <section id="ielts" className="scroll-mt-16 bg-[#0b0b13] py-14 text-white sm:py-20">
          <Container>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
              <div className="max-w-2xl">
                <div className="mb-2 text-[13px] font-bold text-[var(--kl-saffron-200)]">دپارتمان آیلتس</div>
                <h2 className="text-[24px] leading-10 font-extrabold sm:text-[32px] sm:leading-[1.35]">از کلاس آمادگی تا آزمون آزمایشی</h2>
                <p className="mt-2 text-[15px] leading-8 text-white/70">برای مهاجرت یا ادامه تحصیل؛ آموزش، تمرین و شبیه‌سازی آزمون با استانداردهای بین‌المللی.</p>
              </div>
              <Button size="lg" className="bg-white text-[#1b1c3f]" onPress={() => navigate('/exam')}>آزمون ماک آیلتس<ArrowLeft /></Button>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {IELTS.map((x) => (
                <li key={x.title} className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                  <x.icon className="size-5 text-[var(--kl-saffron-200)]" />
                  <h3 className="mt-3 text-[15.5px] font-bold">{x.title}</h3>
                  <p className="mt-1.5 flex-1 text-[13px] leading-7 text-white/65">{x.text}</p>
                  {x.to ? <button type="button" onClick={() => navigate(x.to!)} className="mt-3 flex items-center gap-1 text-[13px] font-semibold text-white outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white/60 rounded">{x.cta}<ArrowLeft className="size-3.5" /></button> : null}
                </li>
              ))}
            </ul>
          </Container>
        </section>

        {/* specialised */}
        <section id="special" className="scroll-mt-20 py-14 sm:py-20">
          <Container>
            <SectionHead kicker="دوره‌های تخصصی" title="برای مدرسان آینده و برای سازمان‌ها" />
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-3xl bg-[var(--kl-blue-600)] p-6 text-white sm:p-8">
                <div className="latin text-[12px] font-semibold tracking-[0.16em] text-white/65">TEACHER TRAINING COURSE</div>
                <h3 className="mt-2 text-[21px] font-extrabold">دوره تربیت مدرس (TTC)</h3>
                <p className="mt-2 text-[14.5px] leading-8 text-white/80">رویکرد متدمحور، ۴۰ تا ۵۰ ساعت آموزش تخصصی و عملی، فصلی و منظم. پس از ارزیابی نهایی گواهی پایان دوره، و برای قبول‌شدگان مدرک معتبر قابل استعلام از وزارت علوم.</p>
              </div>
              <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8">
                <Briefcase className="size-6 text-accent" />
                <h3 className="mt-3 text-[21px] font-extrabold">دوره‌های ویژه شرکت‌ها</h3>
                <p className="mt-2 text-[14.5px] leading-8 text-ink-2">یادگیری در هر شرایطی ممکن است. برای صرفه‌جویی در زمان، کلاس‌ها در محل سازمان یا مجموعه شما برگزار می‌شود؛ تخصصی، عمومی یا خصوصی.</p>
                <Button variant="secondary" className="mt-4" onPress={() => go('contact')}>درخواست همکاری<ArrowLeft /></Button>
              </div>
            </div>
          </Container>
        </section>

        {/* why KLS */}
        <section id="why" className="scroll-mt-20 border-y border-border bg-[var(--kl-blue-50)] py-14 sm:py-20 dark:bg-surface">
          <Container>
            <SectionHead kicker="چرا خانه زبان کرمانشاه؟" title="بیست دلیل برای انتخاب ما" />
            <ol className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {WHY.map((w, i) => (
                <li key={w} className="flex gap-3 text-[14.5px] leading-7">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[var(--kl-blue-600)] text-[11.5px] font-bold text-white tabular">{(i + 1).toLocaleString('fa-IR')}</span>
                  <span className="min-w-0 text-ink-2">{w}</span>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        {/* history */}
        <section id="history" className="scroll-mt-20 py-14 sm:py-20">
          <Container>
            <SectionHead kicker="تاریخچه" title="بیش از دو دهه آموزش زبان در کرمانشاه" text="یادگیری مبتنی بر نظم و تکرار، محیطی گرم و دوستانه در کنار دیسیپلین، و به‌روزرسانی مداوم محتوا و دانش مدرسان، از اصول بنیادین ماست." />
            <ol className="relative grid gap-5 border-s-2 border-[var(--kl-blue-200)] ps-6 sm:grid-cols-5 sm:gap-4 sm:border-s-0 sm:border-t-2 sm:ps-0 sm:pt-6">
              {HISTORY.map(([y, t]) => (
                <li key={y} className="relative">
                  <span aria-hidden className="absolute -start-[31px] top-1.5 size-3 rounded-full bg-accent ring-4 ring-canvas sm:start-0 sm:-top-[31px]" />
                  <div className="text-[20px] font-extrabold text-accent tabular">{y}</div>
                  <p className="mt-1 text-[13.5px] leading-7 text-ink-2">{t}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        {/* portal + downloads */}
        <section className="border-y border-border bg-surface py-14 sm:py-20">
          <Container className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
            <div id="portal" className="scroll-mt-20 flex flex-col rounded-3xl bg-[#1e1f63] p-6 text-white sm:p-8">
              <Person className="size-6 text-[var(--kl-saffron-200)]" />
              <h2 className="mt-3 text-[21px] font-extrabold">پورتال زبان‌آموز</h2>
              <p className="mt-2 flex-1 text-[14px] leading-7 text-white/75">ثبت‌نام آنلاین و مشاهده نمرات از سامانه گنبد دانش. اولین قدم ثبت‌نام، تعیین سطح است.</p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <Button className="bg-white text-[#1b1c3f]" onPress={() => navigate('/exam?type=placement')}>ثبت‌نام آنلاین</Button>
                <Button variant="ghost" className="border border-white/25 text-white hover:bg-white/10" onPress={() => go('contact')}>مشاهده نمرات</Button>
              </div>
            </div>
            <div id="downloads" className="scroll-mt-20 rounded-3xl border border-border p-5 sm:p-8">
              <div className="flex items-center gap-2"><ArrowDownToLine className="size-5 text-accent" /><h2 className="text-[21px] font-extrabold">دانلود</h2></div>
              <p className="mt-1 text-[13.5px] text-muted">فایل‌های صوتی و تصویری کتاب‌ها، دسته‌بندی‌شده بر اساس رده سنی.</p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[320px] text-[13.5px]">
                  <thead><tr className="border-b border-border text-start text-[12px] text-muted"><th className="py-2 text-start font-semibold">رده</th><th className="py-2 text-start font-semibold">کتاب اصلی</th><th className="py-2 text-start font-semibold">صوتی</th><th className="py-2 text-start font-semibold">تصویری</th></tr></thead>
                  <tbody>
                    {DOWNLOADS.map((d) => (
                      <tr key={d.group} className="border-b border-separator last:border-0">
                        <td className="py-2.5 font-bold">{d.group}</td>
                        <td className="py-2.5 text-ink-2">{d.books} کتاب</td>
                        <td className="py-2.5">{d.audio ? <CircleCheck className="size-4 text-success" aria-label="دارد" /> : <span className="text-muted">—</span>}</td>
                        <td className="py-2.5">{d.image ? <CircleCheck className="size-4 text-success" aria-label="دارد" /> : <span className="text-muted">—</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Container>
        </section>

        {/* gallery / instagram (proposal: each box is a post or reel linking to Instagram) */}
        <section id="gallery" className="scroll-mt-20 py-14 sm:py-20">
          <Container>
            <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
              <SectionHead kicker="گالری" title="تازه‌ترین‌ها در اینستاگرام" className="mb-0 sm:mb-0" />
              <a href="https://instagram.com/klschool.ir" target="_blank" rel="noreferrer" className="latin text-[14px] font-semibold text-accent hover:underline" dir="ltr">@KLSchool.ir</a>
            </div>
            <ul className="grid grid-cols-3 gap-2 sm:gap-4">
              {[['bg-[var(--kl-blue-600)]', 'کلاس مکالمه بزرگسالان'], ['bg-[var(--kl-saffron-500,#E3961A)]', 'جشن پایان ترم کودکان'], ['bg-[#1e1f63]', 'کارگاه Writing آیلتس']].map(([bg, cap]) => (
                <li key={cap}>
                  <a href="https://instagram.com/klschool.ir" target="_blank" rel="noreferrer" className={cn('group relative flex aspect-[4/5] lg:aspect-square items-end overflow-hidden rounded-2xl p-3 text-white outline-none focus-visible:ring-2 focus-visible:ring-focus sm:p-4', bg)}>
                    <span aria-hidden className="absolute inset-0 opacity-20 [background-image:radial-gradient(rgb(255_255_255/0.8)_1px,transparent_1px)] [background-size:12px_12px] transition-opacity group-hover:opacity-35" />
                    <LogoMark className="absolute top-3 start-3 size-6 opacity-70 [--brand:#fff]" />
                    <span className="relative text-[12px] leading-5 font-semibold sm:text-[14px]">{cap}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        {/* contact */}
        <section id="contact" className="scroll-mt-20 px-4 pb-14 sm:pb-20">
          <div className="relative mx-auto max-w-[1160px] overflow-hidden rounded-[28px] bg-[#0b0b13] px-6 py-10 text-white sm:px-10 sm:py-14">
            <div aria-hidden className="pointer-events-none absolute inset-0 [background:radial-gradient(50%_80%_at_80%_120%,rgb(68_71_184/0.45),transparent_70%)]" />
            <div className="relative grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
              <div>
                <h2 className="text-[26px] leading-10 font-extrabold sm:text-[32px]">مشاوره آموزشی، تعیین سطح و ثبت‌نام</h2>
                <p className="mt-2 max-w-md text-[15px] leading-7 text-white/65">در تلگرام، واتس‌اپ، بله و روبیکا هم با همان شماره موبایل پاسخ‌گو هستیم.</p>
                <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                  <Button size="lg" className="bg-white text-[#1b1c3f]" onPress={() => navigate('/exam?type=placement')}>تعیین سطح آنلاین رایگان<ArrowLeft /></Button>
                </div>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {PHONES.map((p) => (
                  <li key={p.value}>
                    <a href={`tel:${p.value}`} className="flex items-center gap-3 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 ring-inset outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60">
                      <Handset className="size-5 shrink-0 text-[var(--kl-saffron-200)]" />
                      <span className="min-w-0"><span className="block text-[12px] text-white/55">{p.label}</span><span className="block text-[16px] font-bold tabular" dir="ltr">{p.show}</span></span>
                    </a>
                  </li>
                ))}
                <li><a href="https://instagram.com/klschool.ir" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 ring-inset hover:bg-white/10"><Picture className="size-5 shrink-0 text-[var(--kl-saffron-200)]" /><span><span className="block text-[12px] text-white/55">اینستاگرام</span><span className="latin block text-[15px] font-bold" dir="ltr">KLSchool.ir</span></span></a></li>
                <li><a href="https://t.me/KLSchool" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 ring-inset hover:bg-white/10"><LogoTelegram className="size-5 shrink-0 text-[var(--kl-saffron-200)]" /><span><span className="block text-[12px] text-white/55">تلگرام</span><span className="latin block text-[15px] font-bold" dir="ltr">KLSchool</span></span></a></li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      {/* footer (proposal: a closing menu, like the partner sites) */}
      <footer className="border-t border-border bg-surface">
        <Container className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5"><LogoMark className="size-8" /><span className="text-[15px] font-extrabold">خانه زبان کرمانشاه</span></div>
            <p className="mt-3 max-w-sm text-[13px] leading-7 text-muted">آموزش زبان انگلیسی برای کودکان، نوجوانان و بزرگسالان؛ آیلتس، تربیت مدرس و دوره‌های سازمانی. دارای مجوز رسمی از وزارت علوم، تحقیقات و فناوری.</p>
            <div className="mt-3 flex items-center gap-1.5 text-[13px] text-ink-2"><MapPin className="size-4 text-accent" />کرمانشاه</div>
          </div>
          {[
            { title: 'دوره‌ها', links: [['دوره کودکان', '#ages:kids'], ['دوره نوجوانان', '#ages:teens'], ['دوره بزرگسالان', '#ages:adults'], ['دوره‌های خصوصی', '#private'], ['تربیت مدرس (TTC)', '#special']] },
            { title: 'آیلتس', links: [['کلاس آمادگی آیلتس', '#ielts'], ['آزمون ماک آیلتس', '/exam'], ['ماک تک‌مهارت', '/exam?type=single'], ['تعیین سطح آنلاین', '/exam?type=placement']] },
            { title: 'خانه زبان', links: [['چرا خانه زبان؟', '#why'], ['تاریخچه', '#history'], ['تقویم آموزشی', '#calendar'], ['دانلود', '#downloads'], ['تماس با ما', '#contact']] },
          ].map((col) => (
            <div key={col.title}>
              <div className="text-[13px] font-bold">{col.title}</div>
              <ul className="mt-3 grid gap-1">
                {col.links.map(([l, to]) => <li key={l}><button type="button" onClick={() => follow(to)} className="py-1 text-start text-[13px] text-ink-2 hover:text-accent">{l}</button></li>)}
              </ul>
            </div>
          ))}
        </Container>
        <Container className="flex flex-col gap-2 border-t border-separator py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© ۱۴۰۵ کلیه حقوق این وب‌سایت متعلق به خانه زبان کرمانشاه است.</span>
          <span>آزمون ماک تمرینی است و مدرک رسمی IELTS صادر نمی‌کند.</span>
        </Container>
      </footer>
    </div>
  );
}
