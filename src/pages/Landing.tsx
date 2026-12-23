import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Link, useHref } from 'react-router';
import {
  RiArrowDownLine, RiArrowLeftLine, RiArrowRightLine, RiBookOpenLine, RiCalendarLine, RiCheckboxCircleLine,
  RiGraduationCapLine, RiHeadphoneLine, RiLayoutGridLine, RiLoginBoxLine, RiMenuLine,
  RiMicLine, RiPencilLine, RiPhoneLine, RiQuestionAnswerLine, RiTimeLine,
} from '@remixicon/react';
import { Accordion, AccordionItem } from '@/components/base/accordion/accordion';
import { Chip } from '@/components/base/badges/chip';
import { Button, ButtonLink } from '@/components/base/buttons/button';
import { Drawer, DrawerBody, DrawerHeader } from '@/components/base/drawer/drawer';
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
import { Tabs, TabList, Tab, TabPanel } from '@/components/base/tabs/tabs';
import { LogoMark } from '@/components/Logo';
import { AGES, calendar, DOWNLOADS, history, ielts, INSTAGRAM, path, PHONES, programs, system, TELEGRAM, WHY } from './landing/content';
import './landing/stage.css';

const navigation = [
  { id: 'exams', label: 'آزمون‌ها' },
  { id: 'courses', label: 'دوره‌ها' },
  { id: 'about', label: 'درباره مؤسسه' },
  { id: 'contact', label: 'تماس' },
];

const offerings = [
  { title: 'ماک کامل آیلتس', detail: 'هر چهار مهارت در شرایط آزمون، با کارنامه و بازخورد ممتحن.', to: '/exam', icon: RiLayoutGridLine },
  { title: 'ماک تک‌مهارت', detail: 'یک مهارت را انتخاب کنید و همان بخش را تمرین کنید.', to: '/exam?type=single', icon: RiHeadphoneLine },
  { title: 'تعیین سطح زبان', detail: 'سطح زبان و دوره مناسب خود را با ۱۵ سؤال پیدا کنید.', to: '/exam?type=placement', icon: RiGraduationCapLine },
  { title: 'آزمون کلاس', detail: 'با کد مدرس وارد آزمون ارزیابی پیشرفت شوید.', to: '/exam?type=progress', icon: RiBookOpenLine },
];

const skills = [
  { id: 'listening', name: 'Listening', icon: RiHeadphoneLine, time: '30 min', title: 'Community library', detail: 'Listen to a conversation and complete the notes.', prompt: 'Membership includes access to…' },
  { id: 'reading', name: 'Reading', icon: RiBookOpenLine, time: '60 min', title: 'Designing greener cities', detail: 'Read the passage and match each heading to a paragraph.', prompt: 'Which heading fits paragraph B?' },
  { id: 'writing', name: 'Writing', icon: RiPencilLine, time: '60 min', title: 'Compare the figures', detail: 'Summarise the information and report the main features.', prompt: 'Write at least 150 words.' },
  { id: 'speaking', name: 'Speaking', icon: RiMicLine, time: '15 min', title: 'A place you like to visit', detail: 'Describe the place and explain why it matters to you.', prompt: 'Prepare for a conversation with your examiner.' },
] as const;

const ease = [0.22, 1, 0.36, 1] as const;
const appear = { opacity: 0, scale: 0.95, filter: 'blur(2px)' };
const settle = { opacity: 1, scale: 1, filter: 'blur(0px)' };

function Jump({ id, children, onSelect }: { id: string; children: ReactNode; onSelect?: () => void }) {
  const reduced = useReducedMotion();
  const href = useHref('/');
  return (
    <a href={href} onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      onSelect?.();
      document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
    }} className="flex min-h-10 items-center rounded-xl px-3 text-body-medium text-text-secondary outline-none transition-colors hover:bg-background-secondary-hover hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring">
      {children}
    </a>
  );
}

function ExamPreview() {
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState<(typeof skills)[number]['id']>('listening');
  const skill = skills.find((entry) => entry.id === selected)!;
  return (
    <motion.div initial={reduced ? false : appear} animate={settle} transition={{ duration: reduced ? 0 : 0.4, ease, delay: reduced ? 0 : 0.08 }}
      className="landing-window text-text-primary">
      <div className="landing-window-bar">
        <span className="landing-skilled-icon"><RiLayoutGridLine className="size-4" aria-hidden /></span>
        <span className="text-body-medium">پیش‌نمایش آزمون</span>
        <span className="ms-auto"><Chip variant="subtle" color="neutral">نمونه</Chip></span>
      </div>
      <div className="grid min-w-0 gap-3 p-3 sm:gap-4 sm:p-4" dir="ltr" lang="en">
        <SegmentedControl className="w-full flex-wrap justify-stretch" aria-label="Exam skill preview" selectedKeys={[selected]} onSelectionChange={(keys) => {
          const next = skills.find((entry) => keys.has(entry.id));
          if (next) setSelected(next.id);
        }}>
          {skills.map((entry) => <SegmentedControlItem key={entry.id} id={entry.id} className="min-w-0 flex-1 px-1.5">{entry.name}</SegmentedControlItem>)}
        </SegmentedControl>
        <AnimatePresence initial={false} mode="wait">
          <motion.div key={selected} initial={reduced ? false : appear} animate={settle} exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.22, ease }} className="landing-preview" aria-live="polite">
            <div className="flex items-center justify-between gap-3">
              <span className="landing-skilled-icon"><skill.icon aria-hidden className="size-5" /></span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-background-secondary-default px-2 py-1.5 text-caption-1-medium text-text-secondary"><RiTimeLine aria-hidden />{skill.time}</span>
            </div>
            <div className="grid gap-1">
              <h2 className="text-title-2-semibold">{skill.title}</h2>
              <p className="text-body-regular text-text-secondary">{skill.detail}</p>
            </div>
            {selected === 'listening' ? (
              <div aria-hidden className="landing-wave">
                {[8, 15, 13, 23, 18, 32, 24, 35, 30, 12, 26, 37, 22, 30, 16, 25, 10, 17, 8, 12, 9, 5, 10, 7, 12, 8, 15, 6].map((height, i) => (
                  <motion.span key={i} style={{ height }} initial={reduced ? false : { scaleY: 0.25 }}
                    animate={{ scaleY: 1 }} transition={{ duration: reduced ? 0 : 0.36, delay: reduced ? 0 : i * 0.016, ease }}
                    className={i < 15 ? 'bg-accent-500' : 'bg-accent-200'} />
                ))}
              </div>
            ) : <div aria-hidden className="grid h-12 content-center gap-2 px-1"><span className="h-1.5 w-full rounded-full bg-accent-200" /><span className="h-1.5 w-4/5 rounded-full bg-accent-100" /><span className="h-1.5 w-2/3 rounded-full bg-accent-100" /></div>}
            <div className="flex items-center gap-2 border-t border-separator-border pt-3 text-body-medium text-text-primary">
              <RiQuestionAnswerLine className="size-4 shrink-0 text-text-tertiary" aria-hidden />{skill.prompt}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-separator-border px-4 py-2.5 text-caption-1-medium text-text-secondary">
        <span className="flex items-center gap-1.5"><RiCheckboxCircleLine className="size-4 text-accent-600" aria-hidden />آشنایی با محیط آزمون</span>
        <bdi className="latin">KLS EXAMS</bdi>
      </div>
    </motion.div>
  );
}

function SectionHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="grid max-w-2xl gap-2">
      <h2 className="text-title-1-semibold text-text-primary">{title}</h2>
      {children ? <p className="text-body-regular text-text-secondary">{children}</p> : null}
    </div>
  );
}

export function LandingPage() {
  const reduced = useReducedMotion();
  const [menu, setMenu] = useState(false);
  const href = useHref('/');
  const book = useHref('/exam');
  const placement = useHref('/exam?type=placement');
  const login = useHref('/login');
  useEffect(() => {
    document.title = 'خانه زبان کرمانشاه · KLS School';
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bui landing bg-background-full text-text-primary">
      <header className="landing-header">
        <div className="landing-container flex h-16 items-center justify-between gap-2 sm:gap-5">
          <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
            <LogoMark className="size-8" />
            <span className="grid text-body-semibold">خانه زبان کرمانشاه<span className="latin text-caption-1-medium text-text-secondary">KLS School</span></span>
          </Link>
          <nav className="hidden items-center md:flex" aria-label="منوی اصلی">{navigation.map((item) => <Jump key={item.id} id={item.id}>{item.label}</Jump>)}</nav>
          <div className="flex items-center gap-2">
            <ButtonLink href={login} variant="secondary" leadingIcon={RiLoginBoxLine}>ورود به پنل</ButtonLink>
            <Button className="md:hidden" variant="secondary" iconOnly leadingIcon={RiMenuLine} aria-label="منو" aria-expanded={menu} onClick={() => setMenu(true)} />
          </div>
        </div>
      </header>
      <Drawer isOpen={menu} onOpenChange={setMenu} placement="start" size="sm" aria-label="منو">
        <DrawerHeader title="خانه زبان کرمانشاه" />
        <DrawerBody>{navigation.map((item) => <Jump key={item.id} id={item.id} onSelect={() => setMenu(false)}>{item.label}</Jump>)}</DrawerBody>
      </Drawer>
      <main>
        <section className="landing-hero">
          <div className="landing-container grid items-center gap-8 py-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:py-16">
            <motion.div initial={reduced ? false : appear} animate={settle} transition={{ duration: reduced ? 0 : 0.4, ease }} className="grid justify-items-start gap-5">
              <span className="landing-hero-label"><span className="size-2 rounded-full bg-accent-300" aria-hidden />آزمون‌ها و آموزش زبان</span>
              <h1 className="max-w-2xl text-display-2-semibold sm:text-display-1-semibold">
                برای آیلتس<br className="hidden sm:block" /> <span className="text-accent-300">آماده‌تر باشید.</span>
              </h1>
              <p className="landing-hero-copy max-w-md text-headline-regular">
                هر چهار مهارت را در آزمون آزمایشی تمرین کنید و پس از تصحیح ممتحن، کارنامه کامل خود را بگیرید.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <ButtonLink href={book} trailingIcon={RiArrowRightLine} className="landing-cta">رزرو آزمون ماک</ButtonLink>
                <ButtonLink href={placement} variant="secondary" className="landing-secondary">تعیین سطح رایگان</ButtonLink>
              </div>
            </motion.div>
            <ExamPreview />
          </div>
          <div className="landing-container flex items-center justify-between gap-3 border-t border-current/15 py-3">
            <span className="latin text-caption-1-semibold text-accent-200">IELTS ACADEMIC / GENERAL TRAINING</span>
            <a href={href} onClick={(event) => { event.preventDefault(); document.getElementById('exams')?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' }); }}
              className="inline-flex items-center gap-1 text-body-medium text-accent-100 hover:underline">انواع آزمون<RiArrowDownLine aria-hidden /></a>
          </div>
        </section>

        <section id="exams" className="landing-container landing-section">
          <SectionHeading title="آزمون مناسب خود را انتخاب کنید" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {offerings.map(({ title, detail, icon: Icon, to }, index) => (
              <motion.div key={to} initial={reduced ? false : appear} whileInView={settle} viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: reduced ? 0 : 0.36, delay: reduced ? 0 : index * 0.045, ease }}>
                <Link to={to} className="landing-choice group h-full">
                  <div className="flex items-center justify-between"><span className="landing-skilled-icon"><Icon className="size-5" aria-hidden /></span><RiArrowLeftLine className="size-5 text-text-tertiary group-hover:text-accent-600" aria-hidden /></div>
                  <div className="grid gap-1"><h3 className="text-headline-semibold">{title}</h3><p className="text-body-regular text-text-secondary">{detail}</p></div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        <section id="ielts" className="landing-band">
          <div className="landing-container landing-section lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <SectionHeading title="از رزرو تا کارنامه">{ielts.note}</SectionHeading>
            <ol className="divide-y divide-separator-border rounded-3xl border border-border-button-default bg-background-primary-default">
              {[
                { title: 'آزمون را رزرو کنید', copy: 'ماژول Academic یا General Training و شیوه برگزاری را انتخاب کنید.', icon: RiCalendarLine },
                { title: 'در آزمون شرکت کنید', copy: 'بخش‌های کتبی زمان‌بندی شده‌اند. نوبت Speaking جداگانه است.', icon: RiHeadphoneLine },
                { title: 'کارنامه کامل را دریافت کنید', copy: 'بعد از ثبت نمره رایتینگ و اسپیکینگ، همه نمره‌ها با هم در پنل منتشر می‌شوند.', icon: RiCheckboxCircleLine },
              ].map(({ title, copy, icon: Icon }) => <li key={title} className="flex items-start gap-3 p-4 sm:p-5">
                <span className="landing-skilled-icon"><Icon className="size-5" aria-hidden /></span>
                <div className="grid flex-1 gap-1"><h3 className="text-headline-semibold">{title}</h3><p className="text-body-regular text-text-secondary">{copy}</p></div>
              </li>)}
            </ol>
          </div>
        </section>

        <section id="courses" className="landing-container landing-section">
          <SectionHeading title="دوره‌های زبان انگلیسی">{system.statement}</SectionHeading>
          <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="landing-card grid gap-4">
              <Tabs defaultSelectedKey="adults">
                <TabList aria-label="رده سنی">{Object.entries(AGES).map(([id, item]) => <Tab key={id} id={id}>{item.label}</Tab>)}</TabList>
                {Object.entries(AGES).map(([id, item]) => <TabPanel key={id} id={id} className="grid gap-3">
                  <h3 className="text-title-3-semibold">{item.label} · {item.range}</h3>
                  <p className="text-body-regular text-text-secondary">{item.intro}</p>
                  <ul className="grid gap-2.5 pt-1 sm:grid-cols-2">
                    {item.reasons.map(([title, detail]) => <li key={title} className="flex gap-2"><RiCheckboxCircleLine className="mt-0.5 size-4 shrink-0 text-accent-600" aria-hidden /><div><p className="text-body-semibold">{title}</p><p className="text-body-2-regular text-text-secondary">{detail}</p></div></li>)}
                  </ul>
                </TabPanel>)}
              </Tabs>
            </div>
            <div className="landing-card grid content-start gap-4">
              <h3 className="text-title-3-semibold">دوره‌های ویژه</h3>
              <Accordion variant="divided">
                {[programs.private, programs.workshops, programs.ttc, programs.corporate, ...ielts.items.slice(0, 3).map((item) => ({ title: item.title, body: item.text }))].map(({ title, body }) => (
                  <AccordionItem key={title} id={title} title={title}><p className="text-body-regular text-text-secondary">{body}</p></AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>

        <section id="about" className="landing-band">
          <div className="landing-container landing-section lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <SectionHeading title={history.heading}>{history.body}</SectionHeading>
            <Accordion variant="separated">
              <AccordionItem id="levels" title="سطح‌های زبان از A1 تا C2">
                <ul className="grid gap-3 sm:grid-cols-2">{path.levels.map((entry) => <li key={entry.code}><p className="text-body-semibold"><bdi className="latin">{entry.code}</bdi> · {entry.name}</p><p className="text-body-regular text-text-secondary">{entry.body}</p></li>)}</ul>
              </AccordionItem>
              <AccordionItem id="calendar" title="تقویم آموزشی"><p className="text-body-regular text-text-secondary">{calendar.body}</p><ul className="mt-3 grid gap-2">{calendar.rows.map((row) => <li key={row.who + row.mode + row.days} className="text-body-medium">{row.who} · {row.mode} · {row.days}</li>)}</ul></AccordionItem>
              <AccordionItem id="history" title="تاریخچه مؤسسه"><ul className="grid gap-3">{history.items.map((row) => <li key={row.year}><p className="text-body-semibold">{row.year} · {row.title}</p><p className="text-body-regular text-text-secondary">{row.body}</p></li>)}</ul></AccordionItem>
              <AccordionItem id="why" title="امکانات و شیوه آموزش"><ul className="list-disc space-y-1 ps-4 text-body-regular text-text-secondary">{WHY.map((line) => <li key={line}>{line}</li>)}</ul></AccordionItem>
              <AccordionItem id="downloads" title="منابع آموزشی"><ul className="grid gap-2">{DOWNLOADS.map((row) => <li key={row.group} className="text-body-regular">{row.group} · {row.books} کتاب · فایل صوتی{row.image ? ' و تصویری' : ''}</li>)}</ul></AccordionItem>
            </Accordion>
          </div>
        </section>
      </main>

      <footer id="contact" className="landing-container landing-section">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="grid content-start gap-3">
            <SectionHeading title="مشاوره و ثبت‌نام">برای انتخاب دوره یا هماهنگی آزمون با خانه زبان کرمانشاه تماس بگیرید.</SectionHeading>
            <div className="flex gap-2"><ButtonLink href={placement}>تعیین سطح رایگان</ButtonLink><ButtonLink href={login} variant="secondary">ورود به پنل</ButtonLink></div>
          </div>
          <div className="flex flex-wrap items-start gap-2 sm:justify-end">
            {PHONES.map((phone) => <ButtonLink key={phone.value} href={`tel:${phone.value}`} variant="secondary" leadingIcon={RiPhoneLine}><bdi>{phone.show}</bdi></ButtonLink>)}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-separator-border pt-4 text-body-2-regular text-text-secondary">
          <span>خانه زبان کرمانشاه</span>
          <div className="flex gap-4"><a href={INSTAGRAM} className="hover:underline">اینستاگرام</a><a href={TELEGRAM} className="hover:underline">تلگرام</a></div>
        </div>
      </footer>
    </div>
  );
}
