import { ArrowLeft, BookOpen, CircleCheck, Clock, Display, Headphones, Lock, Microphone, Pencil, PlugConnection, Smartphone } from '@gravity-ui/icons';
import { Button, cn } from '@heroui/react';
import { useEffect, useState, type ComponentType, type ReactNode, type SVGProps } from 'react';
import { useNavigate } from 'react-router';
import { DitherSwap } from '@/components/DitherSwap';
import { EXAM_TYPES } from '@/data/examTypes';
import { LogoMark } from '@/components/Logo';
import { Stagger, StaggerItem } from '@/components/motion';
import { BandTile } from '@/components/ui/Band';
import { testById } from '@/data/mockTests';
import { faNumber, tomanShort } from '@/lib/format';
import { questionsOf } from '@/lib/ielts';
import { useApp } from '@/store/app';

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-[1160px] px-4 sm:px-6', className)}>{children}</div>;
}

// ---------- the showcase card: exam pass → exam in progress → result ----------

const STAGES = ['pass', 'live', 'result'] as const;
type Stage = (typeof STAGES)[number];
const STAGE_LABEL: Record<Stage, string> = { pass: 'کارت آزمون', live: 'در حال آزمون', result: 'کارنامه' };

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-[13px]">
      <span className="text-white/50">{label}</span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  );
}

function PassCard({ minutes }: { minutes: number }) {
  return (
    <div className="flex h-full flex-col gap-4 p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <span className="latin text-[11px] font-semibold tracking-[0.2em] text-white/50">IELTS MOCK · ACADEMIC</span>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80">آنلاین</span>
      </div>
      <div>
        <div className="text-[13px] text-white/55">شروع آزمون</div>
        <div className="latin text-[44px] leading-none font-bold tracking-tight text-white">09:00</div>
      </div>
      <div className="divide-y divide-white/10 border-y border-white/10">
        <Row label="داوطلب" value="سارا رحیمی" />
        <Row label="آزمون کتبی" value={`${faNumber(minutes)} دقیقه`} />
        <Row label="اسپیکینگ" value="فردا · ۱۰:۳۰" />
      </div>
      <div className="mt-auto grid h-11 place-items-center rounded-xl bg-white text-sm font-bold text-[#1b1c3f]">شروع آزمون</div>
    </div>
  );
}

function LiveCard() {
  const answered = [1, 1, 1, 1, 0, 1, 1, 0, 0, 0];
  return (
    <div className="flex h-full flex-col gap-4 p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <span className="latin flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-white/50"><span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />LISTENING · PART 2</span>
        <span className="text-[11px] text-white/50">ذخیره شد</span>
      </div>
      <div>
        <div className="text-[13px] text-white/55">زمان باقی‌مانده</div>
        <div className="latin text-[44px] leading-none font-bold tracking-tight text-white">17:42</div>
      </div>
      <div className="grid grid-cols-3 gap-2" aria-hidden>
        {[1, 0.4, 0].map((v, i) => (
          <div key={i} className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-white" style={{ width: `${v * 100}%` }} /></div>
        ))}
      </div>
      <div className="latin flex flex-wrap gap-1.5" aria-hidden>
        {answered.map((a, i) => (
          <span key={i} className={cn('grid size-8 place-items-center rounded-lg text-[12px] font-bold', a ? 'bg-white text-[#1b1c3f]' : 'text-white/60 ring-1 ring-white/20 ring-inset')}>{i + 11}</span>
        ))}
      </div>
      <div className="mt-auto grid h-11 place-items-center rounded-xl bg-white/10 text-sm font-bold text-white">پایان Listening</div>
    </div>
  );
}

function ResultCard() {
  const bands: [string, string][] = [['Listening', '8.0'], ['Reading', '7.5'], ['Writing', '6.5'], ['Speaking', '7.0']];
  return (
    <div className="flex h-full flex-col gap-4 p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <span className="latin flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.2em] text-emerald-300"><CircleCheck className="size-3.5" />RESULT READY</span>
        <span className="text-[11px] text-white/50">۳ روز بعد</span>
      </div>
      <div>
        <div className="text-[13px] text-white/55">نمره کل</div>
        <div className="flex items-baseline gap-2"><span className="latin text-[44px] leading-none font-bold tracking-tight text-white">7.5</span><span className="text-[13px] text-white/60">کاربر خوب · C1</span></div>
      </div>
      <div className="grid grid-cols-4 gap-2 border-y border-white/10 py-3">
        {bands.map(([k, v]) => (
          <div key={k} className="min-w-0 text-center">
            <div className="latin text-lg font-bold text-white">{v}</div>
            <div className="latin truncate text-[10.5px] text-white/50">{k}</div>
          </div>
        ))}
      </div>
      <div className="mt-auto grid h-11 place-items-center rounded-xl bg-white/10 text-sm font-bold text-white">کارنامه و بازخورد ممتحن</div>
    </div>
  );
}

function Showcase() {
  const minutes = useApp((s) => s.settings.mock.listeningMin + s.settings.mock.readingMin + s.settings.mock.writingMin);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % STAGES.length), 3800);
    return () => window.clearInterval(id);
  }, [paused]);
  const stage = STAGES[i];
  const pill: Record<Stage, ReactNode> = {
    pass: <>یادآوری پیامکی <b className="font-semibold text-white">۲۴ ساعت قبل</b></>,
    live: <>اتصال قطع شد؟ <b className="font-semibold text-white">پاسخ‌ها ذخیره است</b></>,
    result: <>بازخورد رایتینگ با <b className="font-semibold text-white">چهار معیار رسمی</b></>,
  };
  return (
    <div className="mx-auto grid w-full max-w-[380px] gap-3" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <DitherSwap swapKey={stage} tone="dark" reserve={[<PassCard key="p" minutes={minutes} />, <LiveCard key="l" />, <ResultCard key="r" />]} className="overflow-hidden rounded-[28px] border border-white/10 bg-[#15151f] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)]">
        {stage === 'pass' ? <PassCard minutes={minutes} /> : stage === 'live' ? <LiveCard /> : <ResultCard />}
      </DitherSwap>
      <DitherSwap swapKey={stage} tone="dark" duration={1100} className="overflow-hidden rounded-full border border-white/10 bg-[#15151f]">
        <div className="flex items-center gap-3 px-4 py-3 text-[13px] text-white/65">
          <span className="flex -space-x-2 rtl:space-x-reverse" aria-hidden>
            {['#6f73e8', '#e3961a', '#2f9a45'].map((c) => <span key={c} className="size-6 rounded-full ring-2 ring-[#15151f]" style={{ background: c }} />)}
          </span>
          <span className="min-w-0 flex-1 truncate">{pill[stage]}</span>
        </div>
      </DitherSwap>
      <div role="tablist" aria-label="مراحل" className="flex justify-center gap-1.5 pt-1">
        {STAGES.map((s, n) => (
          <button key={s} type="button" role="tab" aria-selected={n === i} onClick={() => { setI(n); setPaused(true); }}
            className={cn('rounded-full px-3 py-1.5 text-[12px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/60', n === i ? 'bg-white text-[#1b1c3f]' : 'text-white/55 hover:text-white')}>
            {STAGE_LABEL[s]}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- page ----------

const FEATURES: { icon: Icon; title: string; text: string }[] = [
  { icon: Smartphone, title: 'روی هر صفحه‌ای', text: 'از گوشی تا لپ‌تاپ؛ متن و سؤال‌ها روی گوشی با یک لمس جابه‌جا می‌شوند و روی صفحه بزرگ کنار هم.' },
  { icon: PlugConnection, title: 'قطع اینترنت؟ مشکلی نیست', text: 'هر پاسخ همان لحظه ذخیره می‌شود و برای اتصال دوباره فرصت دارید.' },
  { icon: Clock, title: 'زمان‌بندی واقعی', text: 'هر بخش زمان خودش را دارد؛ پنج دقیقه و یک دقیقه مانده به پایان هشدار می‌گیرید.' },
  { icon: Lock, title: 'یک پنجره، یک داوطلب', text: 'آزمون فقط در یک پنجره باز می‌ماند؛ مثل سالن آزمون.' },
];

export function LandingPage() {
  const navigate = useNavigate();
  const mock = useApp((s) => s.settings.mock);
  useEffect(() => { document.title = 'آزمون آزمایشی آیلتس · KLS School'; }, []);
  const test = testById('test-a-ac')!;
  const sections: { icon: Icon; en: string; min: number; note: string }[] = [
    { icon: Headphones, en: 'Listening', min: mock.listeningMin, note: `${faNumber(test.listening.length)} بخش · ${faNumber(questionsOf(test, 'listening').length)} سؤال · هر فایل یک بار` },
    { icon: BookOpen, en: 'Reading', min: mock.readingMin, note: `${faNumber(test.reading.length)} متن · ${faNumber(questionsOf(test, 'reading').length)} سؤال` },
    { icon: Pencil, en: 'Writing', min: mock.writingMin, note: 'Task 1 و Task 2 با شمارش کلمه' },
    { icon: Microphone, en: 'Speaking', min: 14, note: 'رودررو با ممتحن، جداگانه' },
  ];
  const total = mock.listeningMin + mock.readingMin + mock.writingMin;

  return (
    <div className="min-h-dvh bg-canvas">
      {/* hero */}
      <section className="relative overflow-hidden bg-[#0b0b13] text-white">
        <div aria-hidden className="pointer-events-none absolute inset-0 [background:radial-gradient(60%_50%_at_75%_30%,rgb(68_71_184/0.35),transparent_70%),radial-gradient(40%_40%_at_10%_90%,rgb(227_150_26/0.12),transparent_70%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:radial-gradient(rgb(255_255_255/0.5)_1px,transparent_1px)] [background-size:14px_14px] [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]" />
        <Container className="relative">
          <header className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2.5">
              <LogoMark className="size-8 [--brand:#fff]" />
              <div className="leading-tight">
                <div className="latin text-[15px] font-extrabold">KLS <span className="font-semibold">School</span></div>
                <div className="text-[11px] text-white/55">خانه زبان کرمانشاه</div>
              </div>
            </div>
            <Button size="sm" className="bg-white text-[#1b1c3f]" onPress={() => navigate('/exam')}>شروع آزمون</Button>
          </header>

          <div className="grid gap-10 pt-8 pb-14 sm:pt-12 sm:pb-20 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
            <Stagger className="min-w-0">
              <StaggerItem>
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[12.5px] text-white/75">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  آزمون ماک فوری · همین حالا، از هر جا
                </div>
              </StaggerItem>
              <StaggerItem>
                <h1 className="text-[34px] leading-[1.3] font-extrabold text-balance sm:text-[50px]">آیلتس را یک بار، پیش از روز آزمون تجربه کنید</h1>
              </StaggerItem>
              <StaggerItem>
                <p className="mt-5 max-w-[52ch] text-[15.5px] leading-8 text-white/70 sm:text-[17px]">
                  لیسنینگ، ریدینگ و رایتینگ با همان ترتیب و زمان‌بندی آزمون اصلی، نمره فوری لیسنینگ و ریدینگ، و کارنامه‌ای که دقیقاً نشان می‌دهد کجا نمره از دست رفته است.
                </p>
              </StaggerItem>
              <StaggerItem>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Button size="lg" className="bg-white text-[#1b1c3f]" onPress={() => navigate('/exam')}>انتخاب آزمون<ArrowLeft /></Button>
                  <Button size="lg" variant="ghost" className="border border-white/20 text-white hover:bg-white/10" onPress={() => navigate('/exam?type=placement')}>تعیین سطح رایگان</Button>
                </div>
              </StaggerItem>
              <StaggerItem>
                <dl className="mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6">
                  {[[faNumber(total), 'دقیقه آزمون کتبی'], [faNumber(4), 'مهارت'], ['فوری', 'نمره L و R']].map(([v, l]) => (
                    <div key={l}><dt className="sr-only">{l}</dt><dd className="text-2xl font-extrabold tabular">{v}</dd><div className="text-[12px] text-white/55">{l}</div></div>
                  ))}
                </dl>
              </StaggerItem>
            </Stagger>
            <Showcase />
          </div>
        </Container>
      </section>

      {/* sections */}
      <section className="py-14 sm:py-20">
        <Container>
          <div className="mb-8 max-w-2xl">
            <h2 className="text-[24px] leading-10 font-extrabold sm:text-[30px]">همان ترتیب، همان زمان</h2>
            <p className="mt-1 text-[15px] leading-7 text-muted">بخش‌ها پشت سر هم برگزار می‌شوند و پس از پایان هر بخش، بازگشت به آن ممکن نیست؛ دقیقاً مثل آزمون کامپیوتری آیلتس.</p>
          </div>
          <ol className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {sections.map((s, n) => (
              <li key={s.en} className="relative overflow-hidden rounded-2xl border border-border bg-surface p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent"><s.icon className="size-5" /></span>
                  <span className="latin text-[12px] font-bold text-ink-3">0{n + 1}</span>
                </div>
                <div className="latin mt-4 text-lg font-bold">{s.en}</div>
                <div className="text-[13px] font-semibold text-ink-2">{faNumber(s.min)} دقیقه</div>
                <p className="mt-1.5 text-[13px] leading-6 text-muted">{s.note}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* exam types */}
      <section className="border-t border-border bg-surface py-14 sm:py-20">
        <Container>
          <div className="mb-8 max-w-2xl">
            <h2 className="text-[24px] leading-10 font-extrabold sm:text-[30px]">هر آزمونی که لازم دارید</h2>
            <p className="mt-1 text-[15px] leading-7 text-muted">ماک کامل آنلاین یا حضوری، فقط یک مهارت، یا تعیین سطح برای شروع کلاس. ماژول Academic یا General Training را هم خودتان انتخاب می‌کنید.</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {EXAM_TYPES.map((t, i) => (
              <li key={t.id} className={i === 0 ? 'sm:col-span-2' : undefined}>
                <button type="button" onClick={() => navigate(`/exam?type=${t.id}`)}
                  className="group flex h-full w-full flex-col rounded-2xl border border-border bg-canvas p-4 text-start outline-none transition-[border-color,box-shadow] hover:border-accent focus-visible:ring-2 focus-visible:ring-focus sm:p-5">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-bold">{t.title}</span>
                    {t.badge ? <span className="rounded-full bg-[var(--kl-saffron-50)] px-2 py-0.5 text-[11px] font-semibold text-[var(--kl-saffron-700)]">{t.badge}</span> : null}
                  </span>
                  <span className="mt-1.5 flex-1 text-[13px] leading-6 text-ink-2">{t.how}</span>
                  <span className="mt-3 flex items-center justify-between gap-2 border-t border-separator pt-3 text-[12.5px]">
                    <span className="text-muted">{t.id === 'single' ? '۱۵ تا ۶۰' : faNumber(t.minutes)} دقیقه · {t.atCenter ? 'حضوری' : 'آنلاین'}</span>
                    <span className="flex items-center gap-1 font-semibold text-accent">{t.price ? (t.id === 'single' ? `از ${tomanShort(450_000)} تومان` : `${tomanShort(t.price)} تومان`) : 'رایگان'}<ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" /></span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* report */}
      <section className="border-y border-border bg-surface py-14 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-[24px] leading-10 font-extrabold sm:text-[30px]">کارنامه‌ای که فقط یک عدد نیست</h2>
            <ul className="mt-5 grid gap-3">
              {['نمره هر مهارت و نمره کل، با همان قاعده گرد کردن آزمون رسمی', 'بازخورد رایتینگ و اسپیکینگ به تفکیک چهار معیار، با یادداشت ممتحن', 'پاسخ‌نامه لیسنینگ و ریدینگ: پاسخ شما، پاسخ درست و نوع هر سؤال', 'تحلیل دقت به تفکیک نوع سؤال، تا بدانید روی چه چیزی کار کنید'].map((t) => (
                <li key={t} className="flex gap-2.5 text-[14.5px] leading-7 text-ink-2"><CircleCheck className="mt-1.5 size-4 shrink-0 text-success" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <BandTile label="Listening" band={8} sub="۳۵ از ۴۰ پاسخ درست" />
            <BandTile label="Reading" band={7.5} sub="۳۲ از ۴۰ پاسخ درست" />
            <BandTile label="Writing" band={6.5} />
            <BandTile label="Speaking" band={7} />
          </div>
        </Container>
      </section>

      {/* features */}
      <section className="py-14 sm:py-20">
        <Container>
          <h2 className="mb-8 max-w-2xl text-[24px] leading-10 font-extrabold sm:text-[30px]">برای هر صفحه‌ای ساخته شده</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex gap-3 rounded-2xl border border-border bg-surface p-4 sm:block sm:p-5">
                <f.icon className="mt-1 size-5 shrink-0 text-accent sm:mt-0" />
                <div>
                  <h3 className="text-[15px] font-bold sm:mt-3">{f.title}</h3>
                  <p className="mt-1 text-[13.5px] leading-7 text-muted">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-3 rounded-2xl border border-dashed border-line-strong p-4 text-[13px] leading-6 text-ink-2">
            <Display className="size-5 shrink-0 text-ink-3" />
            برای تجربه نزدیک‌تر به سالن آزمون، رایتینگ را با صفحه‌کلید و هدفون انجام دهید.
          </div>
        </Container>
      </section>

      {/* final call */}
      <section className="px-4 pb-14 sm:pb-20">
        <div className="relative mx-auto max-w-[1160px] overflow-hidden rounded-[28px] bg-[#0b0b13] px-6 py-12 text-center text-white sm:px-10 sm:py-16">
          <div aria-hidden className="pointer-events-none absolute inset-0 [background:radial-gradient(50%_80%_at_50%_120%,rgb(68_71_184/0.45),transparent_70%)]" />
          <div className="relative">
            <h2 className="text-[26px] leading-10 font-extrabold sm:text-[34px]">آماده‌اید؟ {faNumber(total)} دقیقه وقت بگذارید</h2>
            <p className="mx-auto mt-2 max-w-lg text-[15px] leading-7 text-white/65">هدفون را وصل کنید، جای آرامی پیدا کنید و شروع کنید. نمره لیسنینگ و ریدینگ بلافاصله پس از ثبت آماده است.</p>
            <Button size="lg" className="mt-7 bg-white text-[#1b1c3f]" onPress={() => navigate('/exam')}>شروع آزمون<ArrowLeft /></Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-surface">
        <Container className="flex flex-col gap-2 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© ۱۴۰۵ KLS School · خانه زبان کرمانشاه</span>
          <span>آزمون ماک تمرینی است و آزمون رسمی IELTS نیست و مدرک رسمی صادر نمی‌کند.</span>
        </Container>
      </footer>
    </div>
  );
}
