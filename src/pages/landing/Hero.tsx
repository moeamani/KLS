import { ArrowDown, ArrowLeft } from '@gravity-ui/icons';
import { cn } from '@heroui/react';
import { AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Marquee } from './Marquee';
import { INK, NAVY, Sticker, StickerBox, type Palette, type StickerSpec } from './stickers';

// The full-screen hero. Five sides of the school take turns on one stage: each brings its own
// colour (poured in as a circle from its tab), its own word in the headline (which drops in with
// a squash-and-stretch spring), and its own collage of stickers you can grab and fling.

interface Facet extends Palette {
  id: string;
  word: string;
  ghost: string;
  meta: string;
  text: string;
  cta: string;
  to: string;
  stickers: StickerSpec[];
}

const PAPER = '#ffffff';

export const FACETS: Facet[] = [
  {
    id: 'kids', word: 'کودکان', ghost: 'KIDS', meta: '۷ تا ۱۱ سال · دو روز در هفته',
    text: 'بازی، قصه و آواز؛ کلاس‌هایی که کودک شما در آن با اعتمادبه‌نفس انگلیسی حرف می‌زند.',
    cta: 'دوره کودکان', to: '#ages:kids',
    bg: '#f2b54a', ink: NAVY, accent: '#2f3194', paper: PAPER,
    stickers: [
      { kind: 'blocks', x: 50, y: 52, size: 5.2, depth: 0.3 },
      { kind: 'bubble', x: 30, y: 17, size: 3.7, rotate: -6, text: 'Can I play too?', latin: true, depth: 0.8 },
      { kind: 'burst', x: 82, y: 24, size: 3.3, rotate: 12, tone: 'accent', text: 'A+', depth: 1 },
      { kind: 'squiggle', x: 20, y: 80, size: 3.2, rotate: -10, tone: 'ink', depth: 0.6 },
      { kind: 'chip', x: 74, y: 84, size: 3.3, rotate: 5, tone: 'ink', text: '۷ تا ۱۱ سال', depth: 0.9 },
      { kind: 'ring', x: 90, y: 58, size: 3, tone: 'paper', depth: 1.2 },
      { kind: 'hex', x: 10, y: 44, size: 2.4, rotate: 8, tone: 'accent', depth: 1.1 },
    ],
  },
  {
    id: 'teens', word: 'نوجوانان', ghost: 'TEENS', meta: '۱۲ تا ۱۸ سال · از A1 تا C1',
    text: 'کتاب‌های کمبریج، بازی‌سازی و کار گروهی؛ انگلیسی برای دنیای خودشان، با مدرک معتبر.',
    cta: 'دوره نوجوانان', to: '#ages:teens',
    bg: '#bec2ec', ink: NAVY, accent: '#e3961a', paper: PAPER,
    stickers: [
      { kind: 'ladder', x: 50, y: 56, size: 5, depth: 0.3 },
      { kind: 'bubble', x: 32, y: 15, size: 3.5, rotate: -5, text: 'No way, that’s awesome!', latin: true, depth: 0.8 },
      { kind: 'bubble', x: 76, y: 32, size: 3.2, rotate: 5, tone: 'ink', tail: 'end', text: 'Same here!', latin: true, depth: 1 },
      { kind: 'chip', x: 22, y: 84, size: 3.3, rotate: -6, tone: 'accent', text: '۱۲ تا ۱۸ سال', depth: 0.9 },
      { kind: 'burst', x: 84, y: 76, size: 3, rotate: 10, tone: 'ink', text: 'C1', depth: 1.1 },
      { kind: 'dots', x: 11, y: 42, size: 3, tone: 'ink', depth: 0.7 },
      { kind: 'squiggle', x: 64, y: 92, size: 2.6, rotate: 4, tone: 'paper', depth: 0.6 },
    ],
  },
  {
    id: 'adults', word: 'بزرگسالان', ghost: 'ADULTS', meta: '۲۰ سال به بالا · ۸ صبح تا ۸ شب',
    text: 'مکالمه‌محور، با کتاب‌های آکسفورد؛ ترمیک، فشرده یا فوق‌فشرده، هر ساعتی که برنامه شما اجازه بدهد.',
    cta: 'دوره بزرگسالان', to: '#ages:adults',
    bg: '#2f3194', ink: PAPER, accent: '#f2b54a', paper: PAPER,
    stickers: [
      { kind: 'books', x: 48, y: 55, size: 4.6, rotate: -2, depth: 0.3 },
      { kind: 'bubble', x: 32, y: 16, size: 3.6, rotate: -5, text: 'Let’s talk business.', latin: true, depth: 0.8 },
      { kind: 'clock', x: 76, y: 31, size: 3.2, rotate: 6, tone: 'accent', text: '08:00 – 20:00', depth: 1 },
      { kind: 'chip', x: 32, y: 86, size: 3.1, rotate: 4, tone: 'paper', text: 'ترمیک · فشرده · فوق‌فشرده', depth: 0.9 },
      { kind: 'hex', x: 86, y: 72, size: 2.8, rotate: -8, tone: 'accent', depth: 1.1 },
      { kind: 'ring', x: 12, y: 50, size: 3, tone: 'accent', depth: 1.2 },
    ],
  },
  {
    id: 'ielts', word: 'آیلتس', ghost: 'IELTS', meta: 'کلاس · کارگاه تک‌مهارت · آزمون ماک',
    text: 'از کلاس آمادگی تا آزمون آزمایشی کامل، آنلاین یا در سالن، با کارنامه و بازخورد هر مهارت.',
    cta: 'آزمون ماک آیلتس', to: '/exam',
    bg: INK, ink: PAPER, accent: '#f2b54a', paper: PAPER,
    stickers: [
      { kind: 'band', x: 50, y: 52, size: 4.4, rotate: -4, depth: 0.3 },
      { kind: 'bubble', x: 34, y: 13, size: 3.4, rotate: -4, text: 'Describe a place you love.', latin: true, depth: 0.8 },
      { kind: 'hex', x: 12, y: 36, size: 2.6, rotate: -6, tone: 'accent', text: 'L', latin: true, depth: 1 },
      { kind: 'hex', x: 88, y: 34, size: 2.6, rotate: 8, tone: 'paper', text: 'R', latin: true, depth: 1.1 },
      { kind: 'hex', x: 14, y: 80, size: 2.6, rotate: 5, tone: 'lilac', text: 'W', latin: true, depth: 0.9 },
      { kind: 'hex', x: 86, y: 82, size: 2.6, rotate: -5, tone: 'accent', text: 'S', latin: true, depth: 1.2 },
      { kind: 'squiggle', x: 52, y: 92, size: 2.6, tone: 'accent', depth: 0.6 },
    ],
  },
  {
    id: 'ttc', word: 'مدرسان آینده', ghost: 'TEACHERS', meta: 'تربیت مدرس (TTC) · ۴۰ تا ۵۰ ساعت',
    text: 'دوره متدمحور تربیت مدرس با مدرک قابل استعلام؛ و فرصت تدریس در خانه زبان برای بهترین‌ها.',
    cta: 'دوره تربیت مدرس', to: '#special',
    bg: '#fff6e5', ink: NAVY, accent: '#2f3194', paper: PAPER,
    stickers: [
      { kind: 'card', x: 47, y: 52, size: 4.2, rotate: -3, text: 'Unit 4 · Travel', depth: 0.3 },
      { kind: 'bubble', x: 28, y: 15, size: 3.5, rotate: -5, tone: 'ink', text: 'Today we’ll learn…', latin: true, depth: 0.8 },
      { kind: 'seal', x: 82, y: 24, size: 3.4, rotate: 10, tone: 'saffron', text: 'TTC', depth: 1 },
      { kind: 'chip', x: 24, y: 84, size: 3.2, rotate: -4, tone: 'accent', text: '۴۰ تا ۵۰ ساعت', depth: 0.9 },
      { kind: 'hex', x: 86, y: 76, size: 2.6, rotate: 6, tone: 'lilac', depth: 1.1 },
      { kind: 'dots', x: 10, y: 50, size: 3, tone: 'accent', depth: 0.7 },
    ],
  },
];

const MARQUEE = ['Hello', 'سلام', 'Speaking', 'مکالمه‌محور', 'IELTS', 'از A1 تا C1', 'Listening', 'کودک · نوجوان · بزرگسال', 'Reading', 'از ۱۳۸۰', 'Writing', 'Teacher Training', 'هفت ترم در سال'];
const CYCLE = 6.5;

/** Wraps runs that hold ASCII digits (A1, C1, 1380) in the Latin font; Yekan Bakh would draw them as Persian digits. */
export function Mixed({ text }: { text: string }) {
  return <>{text.split(/([A-Za-z]*\d[\w.:]*)/).map((part, i) => (i % 2 ? <span key={i} className="latin">{part}</span> : part))}</>;
}
const fa = (n: number) => n.toLocaleString('fa-IR');

function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const m = window.matchMedia('(pointer: fine)');
    const f = () => setFine(m.matches);
    f(); m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return fine;
}

/** A button that leans toward the pointer and springs back. */
function Magnetic({ children, className, style, onClick }: { children: ReactNode; className?: string; style?: React.CSSProperties; onClick: () => void }) {
  const x = useSpring(0, { stiffness: 300, damping: 12 });
  const y = useSpring(0, { stiffness: 300, damping: 12 });
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.28);
    y.set((e.clientY - r.top - r.height / 2) * 0.4);
  };
  return (
    <motion.button type="button" onClick={onClick} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}
      whileTap={{ scaleX: 0.94, scaleY: 1.06 }} transition={{ type: 'spring', stiffness: 500, damping: 12 }}
      style={{ x, y, ...style }} className={className}>
      {children}
    </motion.button>
  );
}

export function Hero({ onFollow }: { onFollow: (to: string) => void }) {
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const section = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const inView = useInView(section, { amount: 0.35 });
  const [active, setActive] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [hold, setHold] = useState(false);
  const [layers, setLayers] = useState([{ key: 0, facet: 0, x: 0, y: 0 }]);
  const f = FACETS[active];
  const playing = !reduce && inView && !hold;

  // Pointer position in [-0.5, 0.5], for the stickers and the ghost word to lean with.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const ghostX = useSpring(useTransform(mx, (v) => v * 60), { stiffness: 80, damping: 14 });
  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !section.current) return;
    const r = section.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const activeRef = useRef(0);
  const show = useCallback((next: number) => {
    if (activeRef.current === next) return;
    activeRef.current = next;
    const tab = tabs.current[next];
    const box = section.current?.getBoundingClientRect();
    const t = tab?.getBoundingClientRect();
    const x = box && t ? t.left + t.width / 2 - box.left : (box?.width ?? 0) / 2;
    const y = box && t ? t.top + t.height / 2 - box.top : (box?.height ?? 0) / 2;
    setLayers((ls) => [...ls.slice(-2), { key: Date.now(), facet: next, x, y }]);
    setActive(next);
    setCycle((c) => c + 1);
  }, []);

  // Measure each word as the pill will hold it, so the pill can spring between exact widths.
  const measure = useRef<HTMLSpanElement>(null);
  const [widths, setWidths] = useState<number[]>([]);
  useLayoutEffect(() => {
    const el = measure.current;
    if (!el) return;
    const read = () => setWidths([...el.children].map((c) => (c as HTMLElement).getBoundingClientRect().width));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    document.fonts?.ready.then(read);
    return () => ro.disconnect();
  }, []);

  const spring = (stiffness: number, damping: number) => (reduce ? { duration: 0 } : { type: 'spring' as const, stiffness, damping });

  return (
    <section ref={section} onPointerMove={onMove} aria-label="خانه زبان کرمانشاه"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden transition-colors duration-700" style={{ color: f.ink }}>
      {/* colour layers: each new side pours in as a circle from its tab */}
      {layers.map((l) => (
        <motion.div key={l.key} aria-hidden className="absolute inset-0 -z-20" style={{ backgroundColor: FACETS[l.facet].bg }}
          initial={l.key === 0 ? false : { clipPath: `circle(0% at ${l.x}px ${l.y}px)` }}
          animate={l.key === 0 ? undefined : { clipPath: `circle(150% at ${l.x}px ${l.y}px)` }}
          transition={{ duration: reduce ? 0 : 1.15, ease: [0.7, 0, 0.2, 1] }}
          onAnimationComplete={() => setLayers((ls) => ls.filter((o) => o.key >= l.key))} />
      ))}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-[0.13] [background-image:radial-gradient(currentColor_1.2px,transparent_1.3px)] [background-size:22px_22px] [mask-image:radial-gradient(120%_80%_at_50%_40%,#000,transparent)]" />

      {/* the giant outlined word behind everything */}
      <motion.div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[7%] -z-10 flex justify-center select-none sm:bottom-[4%]" style={{ x: ghostX }}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span key={f.id} dir="ltr" className="block leading-[0.8] font-black whitespace-nowrap"
            style={{ fontSize: 'min(24vw, 30svh)', color: 'transparent', WebkitTextStroke: `2px ${f.ink}`, opacity: 0.2, transformOrigin: '50% 100%' }}
            initial={{ scaleY: 0, scaleX: 1.3 }} animate={{ scaleY: 1, scaleX: 1 }} exit={{ scaleY: 0, scaleX: 0.8, transition: { duration: 0.25 } }}
            transition={{ scaleY: spring(180, 8), scaleX: spring(240, 10) }}>
            {f.ghost}
          </motion.span>
        </AnimatePresence>
      </motion.div>

      <div className="relative mx-auto flex w-full max-w-[1200px] flex-1 flex-col px-4 pt-24 pb-5 sm:px-6 sm:pt-28 2xl:max-w-[1440px] short:pt-20">
        <div className="grid flex-1 items-center gap-4 md:grid-cols-[1.15fr_1fr] md:gap-8">
          <div className="min-w-0">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-current/10 px-3 py-1.5 text-[12.5px] font-bold sm:text-[13.5px]">
              <span className="size-2 rounded-full" style={{ background: f.id === 'kids' ? f.accent : '#f2b54a' }} />
              خانه زبان کرمانشاه · از ۱۳۸۰
            </div>

            <h1 className="relative text-[clamp(2.9rem,min(8.4vw,13svh),8.25rem)] leading-[1.12] font-black tracking-[-0.01em] short:text-[clamp(2.4rem,7vw,3.6rem)]">
              <span className="block">خانه‌ای برای</span>
              <span className="sr-only">{f.word}</span>
              <motion.span aria-hidden className="relative mt-[0.08em] inline-block h-[1.28em] overflow-hidden rounded-[0.3em] align-top"
                initial={false}
                animate={{ width: widths[active] ?? 'auto', backgroundColor: f.ink }}
                transition={{ width: spring(240, 13), backgroundColor: { duration: 0.6 } }}>
                <AnimatePresence initial={false}>
                  <motion.span key={f.id} className="absolute inset-0 grid place-items-center whitespace-nowrap" style={{ color: f.bg, transformOrigin: '50% 100%' }}
                    initial={{ y: '95%', scaleY: 1.9, scaleX: 0.55 }} animate={{ y: '0%', scaleY: 1, scaleX: 1 }}
                    exit={{ y: '-95%', scaleY: 1.6, scaleX: 0.7, transition: { duration: 0.28, ease: [0.5, 0, 0.75, 0] } }}
                    transition={{ y: spring(340, 17), scaleY: spring(230, 7), scaleX: spring(300, 8) }}>
                    {f.word}
                  </motion.span>
                </AnimatePresence>
              </motion.span>
              {/* invisible copies, one per word, with the pill's padding: their widths drive the pill */}
              <span ref={measure} aria-hidden className="pointer-events-none invisible absolute top-0 right-0 flex">
                {FACETS.map((x) => <span key={x.id} className="px-[0.32em] whitespace-nowrap">{x.word}</span>)}
              </span>
            </h1>

            {/* all five lines share one cell, so changing sides never changes the height */}
            <div className="mt-5 grid max-w-[34rem] short:mt-3">
              {FACETS.map((x, i) => (
                <motion.div key={x.id} aria-hidden={i !== active} className={cn('[grid-area:1/1]', i !== active && 'pointer-events-none')}
                  initial={false} animate={{ opacity: i === active ? 1 : 0, y: i === active ? 0 : 10 }} transition={{ duration: reduce ? 0 : 0.35, delay: i === active ? 0.15 : 0 }}>
                  <div className="text-[13px] font-extrabold opacity-80"><Mixed text={x.meta} /></div>
                  <p className="mt-1.5 text-[15.5px] leading-8 font-medium opacity-90 sm:text-[17px]">{x.text}</p>
                </motion.div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 short:mt-4">
              <Magnetic onClick={() => onFollow(f.to)} className="inline-flex h-13 items-center gap-2 rounded-full px-6 text-[15px] font-extrabold shadow-[0_14px_30px_-12px_rgb(18_19_58/0.55)] outline-none transition-colors duration-500 focus-visible:ring-4 focus-visible:ring-current/30"
                style={{ backgroundColor: f.ink, color: f.bg }}>
                {f.cta}<ArrowLeft className="size-4" />
              </Magnetic>
              <Magnetic onClick={() => onFollow('/exam?type=placement')} className="inline-flex h-13 items-center gap-2 rounded-full px-5 text-[15px] font-bold ring-2 ring-current/25 outline-none ring-inset hover:bg-current/10 focus-visible:ring-current/60">
                تعیین سطح رایگان
              </Magnetic>
            </div>
          </div>

          <div className="relative">
            <StickerBox className="relative mx-auto aspect-[4/3] w-full max-w-[min(680px,64svh)] sm:aspect-[16/11] md:aspect-square short:max-w-[440px] short:aspect-[16/9]">
              <AnimatePresence>
                {f.stickers.map((s, i) => <Sticker key={`${f.id}-${i}`} s={s} p={f} i={i} mx={mx} my={my} draggable={fine} />)}
              </AnimatePresence>
            </StickerBox>
            {fine ? (
              <div className="pointer-events-none absolute -bottom-1 left-1/2 hidden -translate-x-1/2 items-center gap-1.5 text-[12px] font-bold opacity-60 md:flex">
                <svg viewBox="0 0 24 24" className="size-4" aria-hidden><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-1.5v-2a1.5 1.5 0 0 1 3 0V12m0-1.5a1.5 1.5 0 0 1 3 0V12m0-.5a1.5 1.5 0 0 1 3 0V16a6 6 0 0 1-6 6h-2a6 6 0 0 1-5-2.7L4 16.3a1.6 1.6 0 0 1 2.5-2L8 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                استیکرها را بکشید و رها کنید
              </div>
            ) : null}
          </div>
        </div>

        {/* the five sides; the active one fills its line while it is on stage */}
        <div className="mt-6 flex items-end justify-between gap-4 short:mt-3">
          <div role="tablist" aria-label="بخش‌های خانه زبان" className="-mx-1 flex min-w-0 gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]"
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)} onPointerLeave={() => setHold(false)}>
            {FACETS.map((x, i) => (
              <button key={x.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" aria-selected={i === active} onClick={() => show(i)}
                className={cn('group flex min-w-[6.5rem] shrink-0 flex-col gap-2 rounded-xl px-3 pt-2.5 pb-2 text-start outline-none transition-colors focus-visible:ring-2 focus-visible:ring-current/60 sm:min-w-[8.5rem]', i === active ? 'bg-current/10' : 'opacity-70 hover:opacity-100')}>
                <span className="flex items-baseline gap-2 whitespace-nowrap">
                  <span className="text-[11px] font-black opacity-60 tabular">۰{fa(i + 1)}</span>
                  <span className="text-[14px] font-extrabold">{x.word}</span>
                </span>
                <span className="block h-[3px] overflow-hidden rounded-full bg-current/20">
                  {i === active ? (
                    <motion.span key={`${cycle}-${playing}`} className="block h-full origin-right rounded-full bg-current"
                      initial={{ scaleX: playing ? 0 : 1 }} animate={{ scaleX: 1 }}
                      transition={playing ? { duration: CYCLE, ease: 'linear' } : { duration: 0 }}
                      onAnimationComplete={() => { if (playing) show((active + 1) % FACETS.length); }} />
                  ) : null}
                </span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => document.getElementById('tiles')?.scrollIntoView({ behavior: 'smooth' })}
            className="hidden shrink-0 items-center gap-2 rounded-full px-3 py-2 text-[13px] font-bold outline-none hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-current/60 lg:flex">
            بیشتر ببینید
            <motion.span animate={reduce ? undefined : { y: [0, 6, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}><ArrowDown className="size-4" /></motion.span>
          </button>
        </div>
      </div>

      {/* tilted ticker: the inverse of the stage colours */}
      <motion.div className="relative -mx-[4%] mt-2 -mb-2 -rotate-[1.6deg] py-3 text-[17px] font-black sm:py-4 sm:text-[22px]" initial={false}
        animate={{ backgroundColor: f.ink, color: f.bg }} transition={{ duration: 0.6 }}>
        <Marquee items={MARQUEE.map((m) => <Mixed key={m} text={m} />)} dot={f.id === 'kids' || f.id === 'ttc' ? '#f2b54a' : f.accent} duration={45} />
      </motion.div>
    </section>
  );
}
