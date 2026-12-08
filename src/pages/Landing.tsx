import { ArrowDownToLine, ArrowLeft, Bars, ChevronDown, CircleCheck, CircleCheckFill, Handset, LogoTelegram, MapPin, Person, Picture, Xmark } from '@gravity-ui/icons';
import { cn } from '@heroui/react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { DitherSwap } from '@/components/DitherSwap';
import { LogoMark } from '@/components/Logo';
import { useFitText } from '@/hooks/useFitText';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useReveals } from '@/hooks/useReveals';
import { clamp, range } from '@/lib/math';
import { isReduced, onFrame, pauseScroll, scrollToId, scrollToY, startScroll } from '@/lib/scroll';
import {
  AGES, C, calendar, contact, DOWNLOADS, GALLERY, ielts, INSTAGRAM, MENU, path, PHONES, programs, system, TELEGRAM, WEEK, WHY, type Age,
} from './landing/content';
import { Marquee } from './landing/Marquee';
import { Path } from './landing/Path';
import { Reel } from './landing/Reel';
import { Stage } from './landing/Stage';
import { CYCLE, type ShapeKind } from './landing/shapes';
import { Container, Display, Eyebrow, Mixed, pill, Shape } from './landing/ui';

// The KLS School homepage, from the initial proposal («پروپوزال اولیه»): one page for the whole
// institute. Three scroll moments carry it — the hero's six sides bursting out of each other's
// windows, each in its own shape; the route from A1 to C2 drawing itself; and the school's history
// as a reel — with quiet, revealed sections between them. One rAF loop (lib/scroll) drives all of it.

/* ------------------------------------------------------------- following links */

let ageListeners: ((a: Age) => void)[] = [];
let currentAge: Age = 'kids';
function useAge(): [Age, (a: Age) => void] {
  const [age, setLocal] = useState<Age>(currentAge);
  useEffect(() => {
    ageListeners.push(setLocal);
    return () => {
      ageListeners = ageListeners.filter((f) => f !== setLocal);
    };
  }, []);
  return [age, (a) => {
    currentAge = a;
    ageListeners.forEach((f) => f(a));
  }];
}

/** `/path` routes, `#id` scrolls, `#ages:kids` scrolls and picks an age. */
function useFollow() {
  const navigate = useNavigate();
  const [, setAge] = useAge();
  return (to: string) => {
    if (to.startsWith('/')) {
      navigate(to);
      return;
    }
    const [id, age] = to.slice(1).split(':');
    if (age) setAge(age as Age);
    scrollToId(id);
  };
}

/* ------------------------------------------------------------------- menus */

function MegaMenu({ onFollow }: { onFollow: (to: string) => void }) {
  return (
    <nav aria-label="منوی اصلی" className="hidden items-center gap-0.5 lg:flex">
      {MENU.map((item) => (
        <div key={item.label} className="group relative">
          <button type="button" aria-haspopup="true" className="flex h-10 items-center gap-1 rounded-full px-3.5 text-[14px] font-bold text-[#1e1f63] outline-none transition-colors hover:bg-[#1e1f63]/[0.06] focus-visible:ring-2 focus-visible:ring-focus">
            {item.label}
            <ChevronDown className="size-3.5 transition-transform group-focus-within:rotate-180 group-hover:rotate-180" />
          </button>
          {/* The panel scrolls inside itself, so it never runs off a short screen. */}
          <div className="invisible absolute start-0 top-full z-40 translate-y-1 pt-3 opacity-0 transition-[opacity,visibility,translate] duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
            <div data-lenis-prevent className="flex max-h-[calc(100dvh-6rem)] gap-8 overflow-y-auto rounded-[28px] bg-white p-6 shadow-[0_30px_70px_-20px_rgb(18_19_58/0.35)] ring-1 ring-[#1e1f63]/10">
              {item.columns.map((col, ci) => (
                <div key={col.title} className="w-48">
                  <div className="mb-2 flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#9c5a00]">
                    <Shape kind={CYCLE[ci % CYCLE.length]} className="size-2.5" color={C.saffronDeep} />
                    {col.title}
                  </div>
                  <ul className="grid gap-0.5">
                    {col.links.map((l) => (
                      <li key={l.label}>
                        <button type="button" onClick={() => onFollow(l.to)} className="w-full rounded-lg px-2 py-1.5 text-start text-[13.5px] text-[#4b4d7d] outline-none hover:bg-[#eef0fb] hover:text-[#1e1f63] focus-visible:ring-2 focus-visible:ring-focus">
                          <Mixed text={l.label} />
                        </button>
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
    pauseScroll(true);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => {
      pauseScroll(false);
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', esc);
    };
  }, [open, onClose]);
  if (!open) return null;
  const quick = [
    { label: 'پورتال زبان‌آموز', to: '#portal', icon: Person, bg: C.blue, fg: C.white },
    { label: 'دانلود', to: '#downloads', icon: ArrowDownToLine, bg: C.saffron, fg: C.navy },
    { label: 'تماس', to: '#contact', icon: Handset, bg: C.lilac, fg: C.navy },
  ];
  // A full-screen sheet with its own close button: it works at any height and any scroll position.
  return (
    <div id="mobile-menu" data-lenis-prevent role="dialog" aria-modal="true" aria-label="منو" className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#fff6e5] lg:hidden">
      <div className="sticky top-0 z-10 flex h-16 items-center justify-between bg-[#fff6e5]/90 px-4 backdrop-blur">
        <span className="flex items-center gap-2.5">
          <LogoMark className="size-8" />
          <span className="text-[15px] font-black text-[#1e1f63]">خانه زبان کرمانشاه</span>
        </span>
        <button type="button" aria-label="بستن منو" onClick={onClose} className="grid size-10 place-items-center rounded-full bg-[#1e1f63]/[0.07] text-[#1e1f63]">
          <Xmark />
        </button>
      </div>
      <div className="grid gap-2 px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {MENU.map((item) => (
          <details key={item.label} className="group rounded-[22px] bg-white shadow-[0_1px_0_rgb(18_19_58/0.06)]">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-4 text-[16px] font-black text-[#1e1f63] [&::-webkit-details-marker]:hidden">
              {item.label}
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
            </summary>
            <div className="grid gap-3 border-t border-[#1e1f63]/[0.06] px-4 py-3">
              {item.columns.map((col) => (
                <div key={col.title}>
                  <div className="text-[12px] font-extrabold text-[#9c5a00]">{col.title}</div>
                  {col.links.map((l) => (
                    <button key={l.label} type="button" onClick={() => { onClose(); requestAnimationFrame(() => onFollow(l.to)); }} className="block w-full py-2 text-start text-[14.5px] text-[#4b4d7d]">
                      <Mixed text={l.label} />
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </details>
        ))}
        <div className="mt-2 grid grid-cols-3 gap-2">
          {quick.map((q) => (
            <button key={q.label} type="button" onClick={() => { onClose(); requestAnimationFrame(() => onFollow(q.to)); }} className="flex flex-col items-center gap-1.5 rounded-[22px] px-2 py-4 text-[12.5px] font-extrabold" style={{ background: q.bg, color: q.fg }}>
              <q.icon className="size-5" />
              {q.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- statement */

/** The system in one sentence, lit word by word as it passes through the screen. */
function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const words = [...el.querySelectorAll<HTMLSpanElement>('[data-w]')];
    let last = -1;
    return onFrame(() => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < -vh * 0.2 || r.top > vh) return;
      const prog = isReduced() ? 1 : range(vh * 0.85 - r.top, 0, r.height + vh * 0.3);
      if (Math.abs(prog - last) < 0.0005) return;
      last = prog;
      const n = words.length;
      words.forEach((w, i) => {
        w.style.opacity = (0.16 + 0.84 * clamp(prog * n * 1.15 - i)).toFixed(3);
      });
    });
  }, []);
  return (
    <p ref={ref} className="text-[clamp(1.6rem,4.2vw,3.4rem)] leading-[1.55] font-black text-[#1e1f63]">
      {system.statement.split(' ').map((w, i) => {
        const marked = system.marked.some((m) => w.startsWith(m));
        return (
          <span key={i}>
            <span data-w className={cn('inline-block', marked && 'text-[#2f3194] [background:linear-gradient(transparent_62%,#f2b54a_62%,#f2b54a_92%,transparent_92%)]')} style={{ opacity: 0.16 }}>
              {w}
            </span>{' '}
          </span>
        );
      })}
    </p>
  );
}

/* --------------------------------------------------------------- age groups */

/** Badges of the twenty reasons: four shapes that leave room for a number, in turn. */
const WHY_SHAPES: ShapeKind[] = ['flower', 'tile', 'circle', 'clover'];

/** Same shapes as the hero's windows for these three sides. */
const AGE_SHAPE: Record<Age, ShapeKind> = { kids: 'flower', teens: 'tile', adults: 'arch' };

function AgeGroups({ onFollow }: { onFollow: (to: string) => void }) {
  const [age, setAge] = useAge();
  const keys = Object.keys(AGES) as Age[];
  const body = (k: Age) => {
    const x = AGES[k];
    const dark = x.fg === C.white;
    return (
      <div className="relative grid gap-8 overflow-hidden p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14" style={{ background: x.bg, color: x.fg }}>
        <Shape kind={AGE_SHAPE[k]} className="pointer-events-none absolute -bottom-20 -left-16 w-64 opacity-25 sm:w-80" color={dark ? C.navy : C.white} />
        <div className="relative">
          <div className="text-[14px] font-extrabold opacity-75">{x.range}</div>
          <h3 className="mt-1 text-[clamp(2.6rem,6vw,4.25rem)] leading-[1.1] font-black">{x.label}</h3>
          <p className="mt-4 text-[15.5px] leading-8 opacity-90"><Mixed text={x.intro} /></p>
          <button type="button" onClick={() => onFollow('#contact')} className={cn(pill, 'mt-6 h-12 px-6 text-[15px]')} style={{ background: x.fg, color: x.bg }}>
            مشاوره و ثبت‌نام
            <ArrowLeft className="size-4" />
          </button>
        </div>
        <ul className="relative grid content-start">
          <li className="flex items-center gap-2 border-b pb-4 text-[15px] font-extrabold" style={{ borderColor: dark ? 'rgb(255 255 255 / 0.18)' : 'rgb(30 31 99 / 0.15)' }}>
            {x.when}
          </li>
          {x.reasons.map(([t, d]) => (
            <li key={t} className="flex gap-3 border-b py-4 last:border-0" style={{ borderColor: dark ? 'rgb(255 255 255 / 0.18)' : 'rgb(30 31 99 / 0.15)' }}>
              <CircleCheckFill className="mt-1 size-4 shrink-0" style={{ color: dark ? C.saffron : C.blue }} />
              <span>
                <span className="block text-[15.5px] font-black">{t}</span>
                <span className="mt-0.5 block text-[14px] leading-7 opacity-80"><Mixed text={d} /></span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  };
  return (
    <div>
      <div role="tablist" aria-label="رده سنی" className="mb-5 inline-flex gap-1 rounded-full bg-white p-1.5 ring-1 ring-[#1e1f63]/10">
        {keys.map((k) => (
          <button key={k} type="button" role="tab" aria-selected={age === k} onClick={() => setAge(k)} className="relative rounded-full px-4 py-2 text-[14.5px] font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-focus sm:px-6" style={{ color: age === k ? AGES[k].fg : C.navy }}>
            {age === k ? <motion.span layoutId="age-pill" className="absolute inset-0 rounded-full" style={{ background: AGES[k].bg }} transition={{ type: 'spring', stiffness: 420, damping: 20 }} /> : null}
            <span className="relative">{AGES[k].label}</span>
          </button>
        ))}
      </div>
      <DitherSwap swapKey={age} duration={900} reserve={keys.map((k) => <div key={k}>{body(k)}</div>)} className="overflow-hidden rounded-[32px]">
        <div aria-label={AGES[age].label}>{body(age)}</div>
      </DitherSwap>
    </div>
  );
}

/* -------------------------------------------------------------- the wordmark */

function Wordmark() {
  const ref = useFitText<HTMLSpanElement>();
  return (
    <div aria-hidden className="overflow-hidden px-4 sm:px-6 lg:px-8">
      <span ref={ref} className="inline-block pt-[0.08em] leading-[1.15] font-black whitespace-nowrap text-[#f2b54a]">
        {contact.wordmark}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------- tapes */

/**
 * Tapes laid across the seam between two sections. The wrapper has no height, so
 * the sections keep their own spacing; the tapes sit centred on the seam and above
 * both sections, so neither section's background can cover them.
 */
function Seam({ children }: { children: ReactNode }) {
  return (
    <div aria-hidden className="relative z-30 h-0">
      <div className="absolute inset-x-0 top-0 grid -translate-y-1/2 *:[grid-area:1/1]">{children}</div>
    </div>
  );
}

/* --------------------------------------------------------------------- page */

export function LandingPage() {
  const navigate = useNavigate();
  const follow = useFollow();
  const reduced = useReducedMotion();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pageRef = useReveals<HTMLDivElement>();

  useEffect(() => {
    document.title = 'خانه زبان کرمانشاه · KLS School';
  }, []);
  useEffect(() => startScroll(reduced), [reduced]);
  useEffect(() => {
    let last = false;
    return onFrame(() => {
      const s = window.scrollY > 24;
      if (s !== last) {
        last = s;
        setScrolled(s);
      }
    });
  }, []);

  return (
    <div ref={pageRef} className="min-h-dvh overflow-x-clip bg-[#fff6e5] text-[#1e1f63]">
      {/* Floating bar: readable over every side's colour; scrolls away on short screens. */}
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 short:absolute">
        <div className={cn('mx-auto flex h-14 max-w-[1320px] items-center gap-2 rounded-full ps-2 pe-2 backdrop-blur-xl transition-[background-color,box-shadow] duration-300 sm:gap-3 sm:ps-3', scrolled ? 'bg-white/90 shadow-[0_12px_40px_-16px_rgb(18_19_58/0.35)]' : 'bg-white/75')}>
          <a href="#/" className="flex shrink-0 items-center gap-2.5 rounded-full px-1 outline-none focus-visible:ring-2 focus-visible:ring-focus" onClick={(e) => { e.preventDefault(); scrollToY(0); }}>
            <LogoMark className="size-8" />
            <span className="leading-tight">
              <span className="latin block text-[14.5px] font-extrabold text-[var(--kl-blue-600)]">KLS <span className="font-semibold">School</span></span>
              <span className="block text-[11px] font-semibold text-[#4b4d7d]">خانه زبان کرمانشاه</span>
            </span>
          </a>
          <div className="flex-1 lg:flex lg:justify-center">
            <MegaMenu onFollow={follow} />
          </div>
          <div className="hidden items-center gap-1 lg:flex">
            <button type="button" onClick={() => follow('#downloads')} className="h-10 rounded-full px-3.5 text-[13.5px] font-bold hover:bg-[#1e1f63]/[0.06]">دانلود</button>
            <button type="button" onClick={() => follow('#contact')} className="h-10 rounded-full px-3.5 text-[13.5px] font-bold hover:bg-[#1e1f63]/[0.06]">تماس</button>
            <button type="button" onClick={() => follow('#portal')} className="h-10 rounded-full bg-[#1e1f63] px-4 text-[13.5px] font-extrabold text-white transition-colors hover:bg-[#2f3194]">پورتال زبان‌آموز</button>
          </div>
          <button type="button" onClick={() => navigate('/exam')} className="h-10 rounded-full bg-[#1e1f63] px-4 text-[13.5px] font-extrabold text-white lg:hidden">آزمون ماک</button>
          <button type="button" aria-label="منو" aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setMenu(true)} className="grid size-10 place-items-center rounded-full bg-[#1e1f63]/[0.07] lg:hidden">
            <Bars />
          </button>
        </div>
      </header>
      <MobileMenu open={menu} onClose={() => setMenu(false)} onFollow={follow} />

      <main>
        <Stage onFollow={follow} />

        {/* the system, in one sentence */}
        <section id="system" className="relative py-24 sm:py-36">
          <Container>
            <div data-reveal><Eyebrow mark="circle">{system.eyebrow}</Eyebrow></div>
            <div className="mt-6 max-w-[62rem]">
              <Statement />
            </div>
            <ul className="mt-10 flex flex-wrap gap-2.5" data-reveal>
              {system.skills.map((s, i) => (
                <li key={s.en} className="flex items-center gap-2 rounded-full px-4 py-2.5 text-[15px] font-extrabold" style={{ background: [C.blue, C.saffron, C.lilac, C.navy][i], color: i % 3 === 0 ? C.white : C.navy, rotate: `${[-3, 2, -1.5, 3][i]}deg` }}>
                  <span className="latin">{s.en}</span>
                  <span className="opacity-70">· {s.fa}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-16 grid grid-cols-2 border-t border-[#1e1f63]/15 lg:grid-cols-4">
              {system.stats.map((s, i) => (
                <div key={s.label} data-reveal style={{ '--i': i } as CSSProperties} className={cn('border-b border-[#1e1f63]/15 py-6 lg:border-b-0', i % 2 === 1 && 'ps-5 lg:ps-0', i > 0 && 'lg:border-s lg:ps-6', i % 2 === 1 && 'border-s')}>
                  <dd className={cn('leading-none font-black text-[#2f3194]', s.latin ? 'latin text-[clamp(2.2rem,4.6vw,3.6rem)]' : 'text-[clamp(3rem,7vw,5.5rem)]')}>{s.value}</dd>
                  <dt className="mt-3 text-[14px] font-bold text-[#4b4d7d]">{s.label}</dt>
                </div>
              ))}
            </dl>
          </Container>
        </section>

        <Path />

        {/* age groups */}
        <section id="ages" className="py-24 sm:py-32">
          <Container>
            <div data-reveal>
              <Eyebrow mark="flower">دوره زبان انگلیسی گروهی</Eyebrow>
              <Display>کلاسی که برای سن شما ساخته شده.</Display>
              <p className="mt-4 max-w-2xl text-[16px] leading-8 text-[#4b4d7d]">کلاس‌ها بر اساس رده سنی جدا شده‌اند تا ارتباط مدرس و زبان‌آموز یکدست‌تر باشد.</p>
            </div>
            <div className="mt-10" data-reveal>
              <AgeGroups onFollow={follow} />
            </div>
          </Container>
        </section>

        {/* Two tapes crossed over the seam between the age groups and IELTS. */}
        <Seam>
          <Marquee duration={46} dot={C.blue} className="-mx-[4%] rotate-[3.4deg] bg-[#bec2ec] py-2.5 text-[15px] font-black text-[#1e1f63] sm:py-3 sm:text-[19px]"
            items={path.levels.map((l) => <><span className="latin">{l.code}</span> {l.name}</>)} />
          <Marquee reverse duration={38} dot={C.blue} className="-mx-[4%] -rotate-[2deg] bg-[#f2b54a] py-3.5 text-[18px] font-black text-[#1e1f63] shadow-[0_14px_30px_-14px_rgb(18_19_58/0.45)] sm:py-4 sm:text-[24px]"
            items={['Listening', 'شنیدن', 'Reading', 'خواندن', 'Writing', 'نوشتن', 'Speaking', 'صحبت کردن', 'Grammar', 'Vocabulary', 'کلاس بحث آزاد']} />
        </Seam>

        {/* IELTS department */}
        <section id="ielts" className="relative overflow-hidden py-24 text-white sm:py-32" style={{ background: C.ink }}>
          <Container className="relative">
            <div className="flex flex-wrap items-end justify-between gap-8" data-reveal>
              <div className="max-w-3xl">
                <Eyebrow light mark="star">{ielts.eyebrow}</Eyebrow>
                <Display light>
                  از کلاس آمادگی تا <span className="text-[#f2b54a]">آزمون آزمایشی</span>
                </Display>
                <p className="mt-4 max-w-xl text-[16px] leading-8 text-white/70">{ielts.body}</p>
              </div>
              <button type="button" onClick={() => navigate('/exam')} className={cn(pill, 'h-14 bg-[#f2b54a] px-8 text-[16px] text-[#1e1f63]')}>
                {ielts.cta}
                <ArrowLeft className="size-4" />
              </button>
            </div>
            <ol className="mt-14 border-t border-white/15">
              {ielts.items.map((x, i) => (
                <li key={x.title} data-reveal style={{ '--i': i } as CSSProperties} className="grid gap-2 border-b border-white/15 py-6 sm:grid-cols-[4rem_minmax(0,16rem)_1fr_auto] sm:items-baseline sm:gap-6">
                  <span className="latin text-[14px] font-semibold text-[#f2b54a]">0{i + 1}</span>
                  <h3 className="text-[19px] font-black">{x.title}</h3>
                  <p className="text-[15px] leading-7 text-white/65"><Mixed text={x.text} /></p>
                  {x.to ? (
                    <button type="button" onClick={() => navigate(x.to!)} className="flex w-fit items-center gap-1 rounded-full text-[14px] font-extrabold text-[#f2b54a] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white/60">
                      {x.cta}
                      <ArrowLeft className="size-3.5" />
                    </button>
                  ) : <span />}
                </li>
              ))}
            </ol>
            <p className="mt-5 text-[12.5px] text-white/45">{ielts.note}</p>
          </Container>
        </section>

        <Reel />

        {/* private, workshops, teacher training, companies */}
        <section className="py-24 sm:py-32">
          <Container>
            <div data-reveal>
              <Eyebrow mark="tile">{programs.eyebrow}</Eyebrow>
              <Display>{programs.heading}</Display>
            </div>
            <div className="mt-10 grid gap-4 lg:grid-cols-2">
              <article id="private" data-reveal className="relative overflow-hidden rounded-[32px] p-7 text-white sm:p-10" style={{ background: C.navy }}>
                <div aria-hidden className="mb-7 flex -space-x-3 rtl:space-x-reverse">
                  {[C.saffron, C.lilac, C.white, C.blue].map((c, i) => (
                    <span key={c} className="grid size-12 place-items-center rounded-full text-[15px] font-black ring-4 ring-[#1e1f63]" style={{ background: c, color: i === 3 ? C.white : C.navy }}>
                      {(i + 1).toLocaleString('fa-IR')}
                    </span>
                  ))}
                </div>
                <h3 className="text-[clamp(1.75rem,3vw,2.4rem)] font-black">{programs.private.title}</h3>
                <p className="mt-3 max-w-lg text-[15.5px] leading-8 text-white/75">{programs.private.body}</p>
              </article>
              <article id="workshops" data-reveal className="relative overflow-hidden rounded-[32px] bg-white p-7 ring-1 ring-[#1e1f63]/10 sm:p-10">
                <h3 className="text-[clamp(1.75rem,3vw,2.4rem)] font-black">{programs.workshops.title}</h3>
                <p className="mt-2 text-[15.5px] leading-8 text-[#4b4d7d]">{programs.workshops.body}</p>
                <ul className="mt-4 border-t border-[#1e1f63]/10">
                  {programs.workshops.items.map(([t, d]) => (
                    <li key={t} className="flex gap-3 border-b border-[#1e1f63]/10 py-4 last:border-0">
                      <Shape kind="flower" className="mt-1.5 size-3.5 shrink-0" color={C.saffronDeep} />
                      <span>
                        <span className="block text-[16px] font-black">{t}</span>
                        <span className="block text-[14.5px] leading-7 text-[#4b4d7d]">{d}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
              <article id="special" data-reveal className="relative overflow-hidden rounded-[32px] p-7 pb-32 text-white sm:p-10 sm:pb-10" style={{ background: C.blue }}>
                <div className="latin text-[12px] font-semibold tracking-[0.2em] text-white/60">{programs.ttc.kicker}</div>
                <h3 className="mt-2 text-[clamp(1.75rem,3vw,2.4rem)] font-black">
                  تربیت مدرس (<span className="latin">TTC</span>)
                </h3>
                <p className="mt-3 max-w-md text-[15.5px] leading-8 text-white/80">{programs.ttc.body}</p>
                <div className="mt-6 flex max-w-md flex-wrap gap-2 text-[13px] font-bold">
                  {programs.ttc.chips.map((t) => (
                    <span key={t} className="rounded-full bg-white/12 px-3 py-1.5">{t}</span>
                  ))}
                </div>
                <span aria-hidden className="absolute -bottom-8 -left-6 grid size-32 rotate-12 place-items-center rounded-full bg-[#f2b54a] text-center text-[#1e1f63] sm:size-36">
                  <span className="latin leading-tight font-bold">
                    <span className="block text-[26px]">TTC</span>
                    <span className="block text-[9px] tracking-[0.2em]">CERTIFIED</span>
                  </span>
                </span>
              </article>
              <article data-reveal className="relative overflow-hidden rounded-[32px] bg-white p-7 ring-1 ring-[#1e1f63]/10 sm:p-10">
                <h3 className="text-[clamp(1.75rem,3vw,2.4rem)] font-black">{programs.corporate.title}</h3>
                <p className="mt-3 max-w-md text-[15.5px] leading-8 text-[#4b4d7d]">{programs.corporate.body}</p>
                <button type="button" onClick={() => follow('#contact')} className={cn(pill, 'mt-7 h-12 bg-[#1e1f63] px-6 text-[15px] text-white')}>
                  {programs.corporate.cta}
                  <ArrowLeft className="size-4" />
                </button>
              </article>
            </div>
          </Container>
        </section>

        <Seam>
          <Marquee duration={44} dot={C.saffron} className="-mx-[4%] rotate-[1.5deg] bg-[#12133a] py-3 text-[17px] font-black text-[#fff6e5] shadow-[0_14px_30px_-14px_rgb(18_19_58/0.5)] sm:py-3.5 sm:text-[21px]"
            items={['کودکان', 'نوجوانان', 'بزرگسالان', 'کلاس خصوصی', <span key="i" className="latin">IELTS</span>, <span key="t" className="latin">TTC</span>, 'دوره‌های سازمانی', 'کارگاه‌ها']} />
        </Seam>

        {/* why KLS, and the calendar */}
        <section id="why" className="relative overflow-hidden py-24 text-white sm:py-32" style={{ background: C.blue }}>
          <Container className="relative">
            <div data-reveal>
              <Eyebrow light mark="clover">چرا خانه زبان کرمانشاه؟</Eyebrow>
              <Display light>
                <span className="text-[#f2b54a]">بیست</span> دلیل برای انتخاب ما.
              </Display>
            </div>
            <ol className="mt-12 grid gap-x-10 sm:grid-cols-2">
              {WHY.map((w, i) => (
                <li key={w} data-reveal style={{ '--i': i % 4 } as CSSProperties} className="flex items-center gap-4 border-b border-white/15 py-4 text-[15.5px] leading-7">
                  <span className="relative grid h-10 w-9 shrink-0 place-items-center">
                    <Shape kind={WHY_SHAPES[i % WHY_SHAPES.length]} className="absolute inset-0 size-full" color={i % 2 ? C.lilac : C.saffron} />
                    <span className="relative text-[13px] font-black text-[#1e1f63] tabular">{(i + 1).toLocaleString('fa-IR')}</span>
                  </span>
                  <span className="min-w-0 text-white/90">{w}</span>
                </li>
              ))}
            </ol>

            <div id="calendar" className="mt-24 grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-start">
              <div data-reveal>
                <Eyebrow light mark="circle">{calendar.eyebrow}</Eyebrow>
                <h2 className="mt-3 text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.25] font-black">{calendar.heading}</h2>
                <p className="mt-4 text-[15.5px] leading-8 text-white/70">{calendar.body}</p>
              </div>
              <div data-reveal>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {calendar.rows.map((c) => (
                    <li key={c.days + c.mode + c.who} className="rounded-[24px] bg-white/[0.08] p-5 ring-1 ring-white/12 ring-inset">
                      <div className="flex gap-1.5" aria-label={`${c.on.length.toLocaleString('fa-IR')} روز در هفته`}>
                        {WEEK.map((d, i) => {
                          const on = c.on.includes(i);
                          return (
                            <span key={d} className="grid size-8 place-items-center rounded-[10px] text-[12px] font-black" style={{ background: on ? C.saffron : 'rgb(255 255 255 / 0.08)', color: on ? C.navy : 'rgb(255 255 255 / 0.45)' }}>
                              {d}
                            </span>
                          );
                        })}
                      </div>
                      <div className="mt-4 text-[18px] font-black">{c.days}</div>
                      <div className="mt-1 text-[13.5px] text-white/65">{c.mode} · {c.who}</div>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[12.5px] text-white/55">{calendar.note}</p>
              </div>
            </div>
          </Container>
        </section>

        {/* portal, downloads, gallery */}
        <section className="py-24 sm:py-32">
          <Container className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
            <div id="portal" data-reveal className="relative flex flex-col overflow-hidden rounded-[32px] p-7 text-white sm:p-9" style={{ background: C.ink }}>
              {/* The portal is a doorway: the Persian arch, rising from the card's bottom edge. */}
              <Shape kind="arch" className="pointer-events-none absolute -bottom-14 left-6 w-36 sm:w-44" color={C.blue} />
              <span className="relative grid size-12 place-items-center rounded-full bg-[#f2b54a] text-[#1e1f63]"><Person className="size-6" /></span>
              <h2 className="relative mt-5 text-[28px] font-black">پورتال زبان‌آموز</h2>
              <p className="relative mt-2 flex-1 text-[15px] leading-8 text-white/70">ثبت‌نام آنلاین و مشاهده نمرات از سامانه گنبد دانش. اولین قدم ثبت‌نام، تعیین سطح است.</p>
              <div className="relative mt-6 flex flex-wrap gap-2">
                <button type="button" onClick={() => navigate('/exam?type=placement')} className={cn(pill, 'h-12 bg-white px-6 text-[15px] text-[#1e1f63]')}>ثبت‌نام آنلاین</button>
                <button type="button" onClick={() => navigate('/login')} className={cn(pill, 'h-12 px-6 text-[15px] text-white ring-2 ring-white/30 ring-inset')}>ورود به پنل و نمرات</button>
              </div>
            </div>
            <div id="downloads" data-reveal className="rounded-[32px] bg-white p-6 ring-1 ring-[#1e1f63]/10 sm:p-9">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-full bg-[#eef0fb] text-[#2f3194]"><ArrowDownToLine className="size-6" /></span>
                <h2 className="text-[28px] font-black">دانلود</h2>
              </div>
              <p className="mt-2 text-[15px] text-[#4b4d7d]">فایل‌های صوتی و تصویری کتاب‌ها، دسته‌بندی‌شده بر اساس رده سنی.</p>
              <ul className="mt-5 border-t border-[#1e1f63]/10">
                {DOWNLOADS.map((d) => (
                  <li key={d.group} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1e1f63]/10 py-3.5 last:border-0">
                    <span>
                      <span className="text-[17px] font-black">{d.group}</span>
                      <span className="ms-2 text-[13.5px] font-bold text-[#4b4d7d]">{d.books} کتاب اصلی</span>
                    </span>
                    <span className="flex gap-1.5 text-[12px] font-bold">
                      <span className={cn('flex items-center gap-1 rounded-full px-2.5 py-1', d.audio ? 'bg-[#eef0fb] text-[#2f3194]' : 'text-[#4b4d7d]/50')}>{d.audio ? <CircleCheck className="size-3" /> : null}صوتی</span>
                      <span className={cn('flex items-center gap-1 rounded-full px-2.5 py-1', d.image ? 'bg-[#eef0fb] text-[#2f3194]' : 'text-[#4b4d7d]/50 line-through')}>{d.image ? <CircleCheck className="size-3" /> : null}تصویری</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Container>

          <Container className="mt-24">
            <div id="gallery" className="flex flex-wrap items-end justify-between gap-3" data-reveal>
              <div>
                <Eyebrow mark="flower">گالری</Eyebrow>
                <Display>تازه‌ترین‌ها در اینستاگرام.</Display>
              </div>
              <a href={INSTAGRAM} target="_blank" rel="noreferrer" dir="ltr" className={cn(pill, 'latin h-11 bg-[#1e1f63] px-5 text-[14px] text-white')}>@KLSchool.ir</a>
            </div>
            <ul className="mt-10 grid grid-cols-3 gap-2.5 sm:gap-5">
              {GALLERY.map((g, i) => (
                <li key={g.cap} data-reveal style={{ '--i': i } as CSSProperties}>
                  <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="group relative flex aspect-[4/5] items-end overflow-hidden rounded-[24px] p-3 outline-none transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-1.5 hover:-rotate-1 focus-visible:ring-4 focus-visible:ring-[#7f83d9] sm:p-5 lg:aspect-[5/4]" style={{ background: g.bg, color: g.fg }}>
                    <Shape kind={CYCLE[i % CYCLE.length]} className="absolute -top-10 -left-10 w-40 transition-transform duration-700 group-hover:rotate-30" color={g.fg === C.navy ? 'rgb(255 255 255 / 0.4)' : 'rgb(255 255 255 / 0.1)'} />
                    <span className="latin absolute top-3 right-3 rounded-full bg-current/15 px-2 py-0.5 text-[10.5px] font-semibold sm:top-4 sm:right-4">{g.tag}</span>
                    <span className="relative text-[12px] leading-5 font-black sm:text-[18px] sm:leading-7"><Mixed text={g.cap} /></span>
                  </a>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        {/* contact, and the name across the whole width */}
        <section id="contact" className="overflow-hidden pt-24 text-white sm:pt-32" style={{ background: C.ink }}>
          <Container className="relative grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <div data-reveal>
              <Display light>
                مشاوره، <span className="text-[#f2b54a]">تعیین سطح</span> و ثبت‌نام
              </Display>
              <p className="mt-4 max-w-md text-[16px] leading-8 text-white/65">{contact.body}</p>
              <button type="button" onClick={() => navigate('/exam?type=placement')} className={cn(pill, 'mt-8 h-14 bg-white px-8 text-[16px] text-[#1e1f63]')}>
                {contact.cta}
                <ArrowLeft className="size-4" />
              </button>
            </div>
            <ul className="grid gap-2 sm:grid-cols-2" data-reveal>
              {PHONES.map((p, i) => (
                <li key={p.value}>
                  <a href={`tel:${p.value}`} className={cn('flex items-center gap-3 rounded-[22px] p-4 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/60', i === 0 ? 'bg-[#f2b54a] text-[#1e1f63]' : 'bg-white/[0.07] ring-1 ring-white/10 ring-inset hover:bg-white/[0.12]')}>
                    <Handset className={cn('size-5 shrink-0', i === 0 ? '' : 'text-[#f2b54a]')} />
                    <span className="min-w-0">
                      <span className="block text-[12px] opacity-70">{p.label}</span>
                      <span className="block text-[17px] font-black tabular" dir="ltr">{p.show}</span>
                    </span>
                  </a>
                </li>
              ))}
              <li>
                <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-[22px] bg-white/[0.07] p-4 ring-1 ring-white/10 ring-inset hover:bg-white/[0.12]">
                  <Picture className="size-5 shrink-0 text-[#f2b54a]" />
                  <span><span className="block text-[12px] text-white/60">اینستاگرام</span><span className="latin block text-[15px] font-semibold" dir="ltr">KLSchool.ir</span></span>
                </a>
              </li>
              <li>
                <a href={TELEGRAM} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-[22px] bg-white/[0.07] p-4 ring-1 ring-white/10 ring-inset hover:bg-white/[0.12]">
                  <LogoTelegram className="size-5 shrink-0 text-[#f2b54a]" />
                  <span><span className="block text-[12px] text-white/60">تلگرام</span><span className="latin block text-[15px] font-semibold" dir="ltr">KLSchool</span></span>
                </a>
              </li>
            </ul>
          </Container>
          <div className="mt-20 sm:mt-28">
            <Wordmark />
          </div>
        </section>
      </main>

      <footer className="text-white" style={{ background: C.navy }}>
        <Container className="grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5"><LogoMark className="size-9 [--brand:#fff]" /><span className="text-[17px] font-black">خانه زبان کرمانشاه</span></div>
            <p className="mt-3 max-w-sm text-[14px] leading-7 text-white/65">آموزش زبان انگلیسی برای کودکان، نوجوانان و بزرگسالان؛ آیلتس، تربیت مدرس و دوره‌های سازمانی. دارای مجوز رسمی از وزارت علوم، تحقیقات و فناوری.</p>
            <div className="mt-3 flex items-center gap-1.5 text-[13.5px] text-white/80"><MapPin className="size-4 text-[#f2b54a]" />کرمانشاه</div>
          </div>
          {[
            { title: 'دوره‌ها', links: [['دوره کودکان', '#ages:kids'], ['دوره نوجوانان', '#ages:teens'], ['دوره بزرگسالان', '#ages:adults'], ['دوره‌های خصوصی', '#private'], ['تربیت مدرس (TTC)', '#special']] },
            { title: 'آیلتس', links: [['کلاس آمادگی آیلتس', '#ielts'], ['آزمون ماک آیلتس', '/exam'], ['ماک تک‌مهارت', '/exam?type=single'], ['تعیین سطح آنلاین', '/exam?type=placement'], ['ورود به پنل', '/login']] },
            { title: 'خانه زبان', links: [['چرا خانه زبان؟', '#why'], ['تاریخچه', '#history'], ['تقویم آموزشی', '#calendar'], ['دانلود', '#downloads'], ['تماس با ما', '#contact']] },
          ].map((col, ci) => (
            <div key={col.title}>
              <div className="flex items-center gap-1.5 text-[13.5px] font-black text-[#f2b54a]"><Shape kind={CYCLE[ci % CYCLE.length]} className="size-2.5" color={C.saffron} />{col.title}</div>
              <ul className="mt-3 grid gap-1">
                {col.links.map(([l, to]) => (
                  <li key={l}><button type="button" onClick={() => follow(to)} className="py-1 text-start text-[14px] text-white/70 hover:text-white">{l}</button></li>
                ))}
              </ul>
            </div>
          ))}
        </Container>
        <Container className="flex flex-col gap-2 border-t border-white/10 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© ۱۴۰۵ کلیه حقوق این وب‌سایت متعلق به خانه زبان کرمانشاه است.</span>
          <span>{ielts.note}</span>
        </Container>
      </footer>
    </div>
  );
}
