import { useEffect, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router';
import {
  RiArrowLeftLine, RiBookOpenLine, RiCalendarLine, RiCheckLine, RiCheckboxCircleLine, RiGraduationCapLine,
  RiHeadphoneLine, RiInstagramLine, RiLayoutGridLine, RiMicLine, RiPencilLine, RiPhoneLine, RiQuestionAnswerLine,
  RiTelegram2Line, RiTimeLine,
} from '@remixicon/react';
import { LogoMark } from '@/components/Logo';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/shadcn/accordion';
import { Badge } from '@/components/shadcn/badge';
import { Button } from '@/components/shadcn/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/shadcn/tabs';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SECTIONS, useGoToSection, useScrollToRequestedSection } from '@/components/site/sections';
import { cn } from '@/lib/utils';
import { AGES, calendar, history, ielts, INSTAGRAM, path, PHONES, programs, system, TELEGRAM, WHY, type Age } from './landing/content';
import './landing/stage.css';

const offerings = [
  { title: 'ماک کامل آیلتس', detail: 'هر چهار مهارت در شرایط آزمون، با کارنامه و بازخورد ممتحن.', to: '/exam', icon: RiLayoutGridLine, tag: 'چهار مهارت' },
  { title: 'ماک تک‌مهارت', detail: 'یک مهارت را انتخاب کنید و فقط همان بخش را تمرین کنید.', to: '/exam?type=single', icon: RiHeadphoneLine, tag: 'یک مهارت' },
  { title: 'تعیین سطح زبان', detail: 'سطح زبان و دوره مناسب خود را با ۱۵ سؤال پیدا کنید.', to: '/exam?type=placement', icon: RiGraduationCapLine, tag: 'رایگان', highlight: true },
  { title: 'آزمون کلاس', detail: 'با کدی که مدرس داده، وارد آزمون ارزیابی پیشرفت شوید.', to: '/exam?type=progress', icon: RiBookOpenLine, tag: 'با کد مدرس' },
];

const steps = [
  { title: 'آزمون را رزرو کنید', copy: 'ماژول Academic یا General Training و شیوه برگزاری را انتخاب کنید.', icon: RiCalendarLine },
  { title: 'در آزمون شرکت کنید', copy: 'بخش‌های کتبی زمان‌بندی شده‌اند. نوبت Speaking جداگانه است.', icon: RiHeadphoneLine },
  { title: 'کارنامه کامل را بگیرید', copy: 'بعد از ثبت نمره رایتینگ و اسپیکینگ، همه نمره‌ها با هم در پنل منتشر می‌شوند.', icon: RiCheckboxCircleLine },
];

const skills = [
  { id: 'listening', name: 'Listening', icon: RiHeadphoneLine, time: '30 min', title: 'Community library', detail: 'Listen to a conversation and complete the notes.', prompt: 'Membership includes access to…' },
  { id: 'reading', name: 'Reading', icon: RiBookOpenLine, time: '60 min', title: 'Designing greener cities', detail: 'Read the passage and match each heading to a paragraph.', prompt: 'Which heading fits paragraph B?' },
  { id: 'writing', name: 'Writing', icon: RiPencilLine, time: '60 min', title: 'Compare the figures', detail: 'Summarise the information and report the main features.', prompt: 'Write at least 150 words.' },
  { id: 'speaking', name: 'Speaking', icon: RiMicLine, time: '15 min', title: 'A place you like to visit', detail: 'Describe the place and explain why it matters to you.', prompt: 'Prepare for a conversation with your examiner.' },
] as const;

const WEEK = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
const WAVE = [8, 15, 13, 23, 18, 32, 24, 35, 30, 12, 26, 37, 22, 30, 16, 25, 10, 17, 8, 12, 9, 5, 10, 7, 12, 8, 15, 6];

const ease = [0.22, 1, 0.36, 1] as const;
const appear = { opacity: 0, y: 8, filter: 'blur(2px)' };
const settle = { opacity: 1, y: 0, filter: 'blur(0px)' };

/** Fades a block in once as it scrolls into view. */
function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div className={className} initial={reduced ? false : appear} whileInView={settle} viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduced ? 0 : 0.4, delay: reduced ? 0 : delay, ease }}>
      {children}
    </motion.div>
  );
}

function SectionHeading({ eyebrow, title, children, className }: { eyebrow?: string; title: string; children?: ReactNode; className?: string }) {
  return (
    <div className={cn('grid max-w-2xl content-start gap-2.5', className)}>
      {eyebrow ? <span className="text-body-semibold text-primary">{eyebrow}</span> : null}
      <h2 className="text-title-1-semibold text-balance text-card-foreground">{title}</h2>
      {children ? <p className="text-headline-regular text-pretty text-muted-foreground">{children}</p> : null}
    </div>
  );
}

function IconTile({ icon: Icon, className }: { icon: typeof RiCheckLine; className?: string }) {
  return (
    <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-soft-foreground', className)}>
      <Icon className="size-5" aria-hidden />
    </span>
  );
}

function ExamPreview() {
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState<string>('listening');
  return (
    <motion.div initial={reduced ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reduced ? 0 : 0.5, ease, delay: reduced ? 0 : 0.1 }}
      className="landing-window text-card-foreground">
      <div className="landing-window-bar">
        <IconTile icon={RiLayoutGridLine} className="size-9 rounded-[10px]" />
        <span className="text-body-semibold">پیش‌نمایش آزمون</span>
        <Badge variant="secondary" className="ms-auto">نمونه</Badge>
      </div>
      <Tabs value={selected} onValueChange={setSelected} dir="ltr" className="min-w-0 gap-3 p-3 sm:gap-4 sm:p-4">
        <TabsList aria-label="Exam skill preview" className="w-full">
          {skills.map((entry) => <TabsTrigger key={entry.id} value={entry.id} className="latin min-w-0 px-1.5 sm:px-3">{entry.name}</TabsTrigger>)}
        </TabsList>
        {skills.map((skill) => (
          <TabsContent key={skill.id} value={skill.id} lang="en" className="landing-preview text-start">
            <div className="flex items-center justify-between gap-3">
              <IconTile icon={skill.icon} className="size-9 rounded-[10px]" />
              <span className="latin inline-flex items-center gap-1.5 rounded-lg bg-subtle-strong px-2 py-1.5 text-caption-1-medium text-muted-foreground"><RiTimeLine className="size-3.5" aria-hidden />{skill.time}</span>
            </div>
            <div className="latin grid gap-1">
              <h2 className="text-title-2-semibold">{skill.title}</h2>
              <p className="text-body-regular text-muted-foreground">{skill.detail}</p>
            </div>
            {skill.id === 'listening' ? (
              <div aria-hidden className="landing-wave">
                {WAVE.map((height, i) => (
                  <motion.span key={i} style={{ height }} initial={reduced ? false : { scaleY: 0.25 }} animate={{ scaleY: 1 }}
                    transition={{ duration: reduced ? 0 : 0.36, delay: reduced ? 0 : i * 0.016, ease }}
                    className={i < 15 ? 'bg-primary' : 'bg-[color:var(--kl-blue-200)]'} />
                ))}
              </div>
            ) : (
              <div aria-hidden className="grid h-12 content-center gap-2 px-1">
                <span className="h-1.5 w-full rounded-full bg-[color:var(--kl-blue-200)]" />
                <span className="h-1.5 w-4/5 rounded-full bg-[color:var(--kl-blue-100)]" />
                <span className="h-1.5 w-2/3 rounded-full bg-[color:var(--kl-blue-100)]" />
              </div>
            )}
            <div className="latin flex items-center gap-2 border-t border-border pt-3 text-body-medium">
              <RiQuestionAnswerLine className="size-4 shrink-0 text-muted-foreground" aria-hidden />{skill.prompt}
            </div>
          </TabsContent>
        ))}
      </Tabs>
      <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-caption-1-medium text-muted-foreground">
        <span className="flex items-center gap-1.5"><RiCheckboxCircleLine className="size-4 text-primary" aria-hidden />آشنایی با محیط آزمون</span>
        <bdi className="latin tracking-wide">KLS EXAMS</bdi>
      </div>
    </motion.div>
  );
}

function Hero() {
  const reduced = useReducedMotion();
  return (
    <section className="landing-hero relative overflow-hidden">
      <div aria-hidden className="landing-hero-grid" />
      <div className="landing-container relative grid items-center gap-10 py-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:py-20">
        <motion.div initial={reduced ? false : appear} animate={settle} transition={{ duration: reduced ? 0 : 0.45, ease }} className="grid justify-items-start gap-5">
          <span className="landing-hero-label"><span className="size-2 rounded-full bg-accent-300" aria-hidden />آزمون‌ها و آموزش زبان</span>
          <h1 className="max-w-2xl text-display-2-semibold text-balance sm:text-display-1-semibold">
            برای آیلتس<br className="hidden sm:block" /> <span className="text-accent-300">آماده‌تر باشید.</span>
          </h1>
          <p className="landing-hero-copy max-w-md text-headline-regular text-pretty">
            هر چهار مهارت را در آزمون آزمایشی تمرین کنید و پس از تصحیح ممتحن، کارنامه کامل خود را بگیرید.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Button asChild size="lg" className="bg-accent-300 text-accent-950 shadow-none hover:bg-accent-200 active:bg-accent-200">
              <Link to="/exam">رزرو آزمون ماک<RiArrowLeftLine aria-hidden /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-accent-500 bg-transparent text-accent-50 shadow-none hover:border-accent-400 hover:bg-accent-800">
              <Link to="/exam?type=placement">تعیین سطح رایگان</Link>
            </Button>
          </div>
        </motion.div>
        <ExamPreview />
      </div>
      <div className="landing-container relative">
        <dl className="grid grid-cols-2 border-t border-white/10 sm:grid-cols-4">
          {system.stats.map((stat, i) => (
            <div key={stat.label} className={cn('grid gap-0.5 py-5 sm:py-6', i % 2 === 1 && 'border-s border-white/10 ps-5', i > 1 && 'border-t border-white/10 sm:border-t-0', i >= 1 && 'sm:border-s sm:ps-6')}>
              <dt className="order-2 text-body-regular text-accent-200">{stat.label}</dt>
              <dd className={cn('order-1 text-title-1-semibold text-white', stat.latin && 'latin')}>{stat.latin ? <bdi>{stat.value}</bdi> : stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Exams() {
  return (
    <section id="exams" className="landing-container landing-section">
      <SectionHeading eyebrow="آزمون‌ها" title="آزمون مناسب خود را انتخاب کنید">برای هر هدف یک مسیر: آمادگی آیلتس، پیدا کردن سطح، یا سنجش پیشرفت در کلاس.</SectionHeading>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {offerings.map(({ title, detail, icon, to, tag, highlight }, index) => (
          <Reveal key={to} delay={index * 0.05}>
            <Link to={to} className="group grid h-full content-between gap-8 rounded-3xl border border-border bg-card p-5 shadow-card outline-none transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[color:var(--kl-blue-200)] hover:shadow-card-hover focus-visible:ring-[3px] focus-visible:ring-ring/30">
              <div className="flex items-start justify-between gap-3">
                <IconTile icon={icon} className="transition-colors group-hover:bg-primary group-hover:text-primary-foreground" />
                <Badge variant={highlight ? 'highlight' : 'secondary'}>{tag}</Badge>
              </div>
              <div className="grid gap-1.5">
                <h3 className="text-headline-semibold text-card-foreground">{title}</h3>
                <p className="text-body-regular text-muted-foreground">{detail}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-body-semibold text-primary">
                  شروع<RiArrowLeftLine className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Steps() {
  return (
    <section id="ielts" className="landing-band">
      <div className="landing-container landing-section">
        <SectionHeading eyebrow={ielts.eyebrow} title="از رزرو تا کارنامه">{ielts.note}</SectionHeading>
        <ol className="grid gap-3 md:grid-cols-3">
          {steps.map(({ title, copy, icon }, i) => (
            <Reveal key={title} delay={i * 0.06} className="h-full">
              <li className="relative grid h-full content-start gap-4 rounded-3xl border border-border bg-card p-5 shadow-card">
                <div className="flex items-center justify-between">
                  <IconTile icon={icon} />
                  <span className="text-display-4-semibold text-[color:var(--kl-blue-100)]" aria-hidden>{['۱', '۲', '۳'][i]}</span>
                </div>
                <div className="grid gap-1">
                  <h3 className="text-headline-semibold"><span className="sr-only">گام {i + 1}: </span>{title}</h3>
                  <p className="text-body-regular text-muted-foreground">{copy}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Courses() {
  const special = [
    { title: programs.private.title, body: programs.private.body },
    { title: programs.workshops.title, body: programs.workshops.body, list: programs.workshops.items },
    { title: programs.ttc.title, body: programs.ttc.body, chips: programs.ttc.chips },
    { title: programs.corporate.title, body: programs.corporate.body },
    ...ielts.items.slice(0, 3).map((item) => ({ title: item.title, body: item.text })),
  ];
  return (
    <section id="courses" className="landing-container landing-section">
      <SectionHeading eyebrow={system.eyebrow} title="دوره‌های زبان انگلیسی">{system.statement}</SectionHeading>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Reveal className="h-full">
          <Tabs defaultValue="adults" className="h-full gap-0 rounded-3xl border border-border bg-card shadow-card">
            <div className="border-b border-border px-5 pt-2 sm:px-6">
              <TabsList variant="line" aria-label="رده سنی" className="border-b-0">
                {(Object.keys(AGES) as Age[]).map((id) => <TabsTrigger key={id} value={id}>{AGES[id].label}</TabsTrigger>)}
              </TabsList>
            </div>
            {(Object.keys(AGES) as Age[]).map((id) => {
              const item = AGES[id];
              return (
                <TabsContent key={id} value={id} className="flex flex-col gap-5 p-5 sm:p-6">
                  <div className="grid gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-title-3-semibold">{item.label}</h3>
                      <Badge variant="soft">{item.range}</Badge>
                      <Badge variant="secondary"><RiCalendarLine aria-hidden />{item.when}</Badge>
                    </div>
                    <p className="text-body-regular text-pretty text-muted-foreground">{item.intro}</p>
                  </div>
                  <ul className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
                    {item.reasons.map(([title, detail]) => (
                      <li key={title} className="flex gap-3">
                        <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><RiCheckLine className="size-3.5" aria-hidden /></span>
                        <div className="grid gap-0.5"><p className="text-body-semibold">{title}</p><p className="text-body-2-regular text-muted-foreground">{detail}</p></div>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-border pt-5">
                    <Button asChild><Link to="/exam?type=placement">تعیین سطح رایگان<RiArrowLeftLine aria-hidden /></Link></Button>
                    <span className="text-body-2-regular text-muted-foreground">برای ثبت‌نام، اول سطح خود را بسنجید.</span>
                  </div>
                </TabsContent>
              );
            })}
          </Tabs>
        </Reveal>
        <Reveal delay={0.06} className="h-full">
          <div className="grid h-full content-start gap-1 rounded-3xl border border-border bg-card px-5 pt-5 pb-1 shadow-card sm:px-6">
            <h3 className="text-title-3-semibold">{programs.eyebrow}</h3>
            <Accordion type="single" collapsible>
              {special.map(({ title, body, list, chips }) => (
                <AccordionItem key={title} value={title}>
                  <AccordionTrigger>{title}</AccordionTrigger>
                  <AccordionContent className="grid gap-3 text-muted-foreground">
                    <p>{body}</p>
                    {chips ? <div className="flex flex-wrap gap-1.5">{chips.map((chip) => <Badge key={chip} variant="soft">{chip}</Badge>)}</div> : null}
                    {list ? <ul className="grid gap-2">{list.map(([t, d]) => <li key={t}><span className="text-body-semibold text-card-foreground">{t}: </span>{d}</li>)}</ul> : null}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="landing-band">
      <div className="landing-container landing-section lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-12">
        <div className="grid gap-8">
          <SectionHeading eyebrow={history.eyebrow} title={history.heading}>{history.body}</SectionHeading>
          <ol className="relative grid gap-5 border-s border-[color:var(--kl-blue-200)] ps-6">
            {history.items.map((row) => (
              <li key={row.year} className="relative grid gap-0.5">
                <span aria-hidden className="absolute -start-[29.5px] top-1.5 size-2.5 rounded-full border-2 border-[color:var(--kl-blue-50)] bg-primary ring-1 ring-[color:var(--kl-blue-200)]" />
                <p className="text-body-semibold"><span className="text-primary">{row.year}</span> · {row.title}</p>
                <p className="text-body-2-regular text-muted-foreground">{row.body}</p>
              </li>
            ))}
          </ol>
        </div>
        <Reveal>
          <Accordion type="single" collapsible defaultValue="levels" className="rounded-3xl border border-border bg-card px-5 shadow-card sm:px-6">
            <AccordionItem value="levels">
              <AccordionTrigger className="py-5"><span>سطح‌های زبان از <bdi className="latin">A1</bdi> تا <bdi className="latin">C2</bdi></span></AccordionTrigger>
              <AccordionContent className="grid gap-4">
                <p className="text-muted-foreground">{path.note}</p>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {path.levels.map((entry, i) => (
                    <li key={entry.code} className="flex gap-3 rounded-2xl bg-subtle p-3">
                      <span className="latin grid h-8 w-10 shrink-0 place-items-center rounded-lg text-body-semibold text-primary-foreground" style={{ background: `color-mix(in oklab, var(--kl-blue-500) ${45 + i * 11}%, var(--kl-blue-200))` }}>{entry.code}</span>
                      <div className="grid gap-0.5"><p className="text-body-semibold">{entry.name}</p><p className="text-body-2-regular text-muted-foreground">{entry.body}</p></div>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="calendar">
              <AccordionTrigger className="py-5">{calendar.eyebrow}</AccordionTrigger>
              <AccordionContent className="grid gap-4">
                <p className="text-muted-foreground">{calendar.body}</p>
                <ul className="grid divide-y divide-border rounded-2xl border border-border">
                  {calendar.rows.map((row) => (
                    <li key={row.who + row.mode + row.days} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                      <div className="grid"><span className="text-body-semibold">{row.who}</span><span className="text-body-2-regular text-muted-foreground">{row.mode} · {row.days}</span></div>
                      <div className="flex gap-1" aria-label={`روزها: ${row.on.map((d) => WEEK[d]).join('، ')}`}>
                        {WEEK.map((day, d) => <span key={day} className={cn('grid size-7 place-items-center rounded-lg text-caption-1-semibold', row.on.includes(d) ? 'bg-primary text-primary-foreground' : 'bg-subtle-strong text-muted-foreground')}>{day}</span>)}
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="text-caption-1-regular text-muted-foreground">{calendar.note}</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="why">
              <AccordionTrigger className="py-5">امکانات و شیوه آموزش</AccordionTrigger>
              <AccordionContent>
                <ul className="grid gap-x-5 gap-y-2.5 sm:grid-cols-2">
                  {WHY.map((line) => <li key={line} className="flex gap-2 text-body-regular"><RiCheckLine className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />{line}</li>)}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  const goTo = useGoToSection();
  return (
    <footer id="contact">
      <div className="landing-container landing-section">
        <Reveal>
          <div className="landing-hero relative grid gap-8 overflow-hidden rounded-[2rem] p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div aria-hidden className="landing-hero-grid" />
            <div className="relative grid gap-3">
              <h2 className="text-title-1-semibold text-balance text-white">مشاوره و ثبت‌نام</h2>
              <p className="landing-hero-copy max-w-lg text-headline-regular">برای انتخاب دوره یا هماهنگی آزمون با خانه زبان کرمانشاه تماس بگیرید، یا با تعیین سطح رایگان شروع کنید.</p>
              <div className="flex flex-wrap gap-2.5 pt-3">
                <Button asChild size="lg" className="bg-accent-300 text-accent-950 shadow-none hover:bg-accent-200"><Link to="/exam?type=placement">تعیین سطح رایگان<RiArrowLeftLine aria-hidden /></Link></Button>
                <Button asChild size="lg" variant="outline" className="border-accent-500 bg-transparent text-accent-50 shadow-none hover:border-accent-400 hover:bg-accent-800">
                  <a href={`tel:${PHONES[0].value}`}><RiPhoneLine aria-hidden />تماس: <bdi>{PHONES[0].show}</bdi></a>
                </Button>
              </div>
            </div>
            <ul className="relative grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
              {PHONES.slice(1).map((phone) => (
                <li key={phone.value}>
                  <a href={`tel:${phone.value}`} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-body-medium text-accent-50 transition-colors hover:bg-white/10">
                    <RiPhoneLine className="size-4 text-accent-300" aria-hidden />{phone.label}: <bdi>{phone.show}</bdi>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
      <div className="border-t border-border">
        <div className="landing-container flex flex-col gap-5 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <LogoMark className="size-7" />
            <span className="text-body-semibold">خانه زبان کرمانشاه</span>
          </div>
          <nav aria-label="پیوندهای پایین صفحه" className="flex flex-wrap gap-x-5 gap-y-2">
            {SECTIONS.map((item) => (
              <button key={item.id} type="button" onClick={() => goTo(item.id)} className="cursor-pointer text-body-2-medium text-muted-foreground hover:text-card-foreground">{item.label}</button>
            ))}
          </nav>
          <div className="flex gap-1">
            <Button asChild variant="ghost" size="icon" aria-label="اینستاگرام"><a href={INSTAGRAM} target="_blank" rel="noreferrer"><RiInstagramLine className="size-5" /></a></Button>
            <Button asChild variant="ghost" size="icon" aria-label="تلگرام"><a href={TELEGRAM} target="_blank" rel="noreferrer"><RiTelegram2Line className="size-5" /></a></Button>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function LandingPage() {
  useScrollToRequestedSection();
  useEffect(() => { document.title = 'خانه زبان کرمانشاه · KLS School'; }, []);

  return (
    <div className="landing min-h-dvh bg-[color:var(--kl-stone-25)] text-card-foreground">
      <SiteHeader />
      <main>
        <Hero />
        <Exams />
        <Steps />
        <Courses />
        <About />
      </main>
      <Footer />
    </div>
  );
}
