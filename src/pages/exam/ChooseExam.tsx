import { BookOpen, ChartLine, Display, GraduationCap, Headphones, Microphone, Pencil } from '@gravity-ui/icons';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { RiArrowRightLine, RiTimeLine, RiCalendarLine, RiLockLine } from '@remixicon/react';
import { Chip } from '@/components/base/badges/chip';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Chips, Options, Panel, Screen, Segmented, Title, type Icon } from '@/components/exam/kit';
import {
  examType, SINGLE_PRICE, SKILL_INFO, SKILL_LABEL, SKILLS, speakingTimes, upcomingSessions, type ExamKind, type Skill,
} from '@/data/examTypes';
import { formatDateTime } from '@/lib/dates';
import { faNumber, toman } from '@/lib/format';
import { useApp } from '@/store/app';
import type { MockModule } from '@/types';

// /exam: pick a family of exam first, then only the options that family takes.
// The summary and the one button stay pinned to the bottom of the screen.

type Family = 'full' | 'single' | 'placement' | 'progress';
const FULL: ExamKind[] = ['full_online', 'hybrid', 'full_computer', 'full_paper'];
const familyOf = (kind: string | null): Family => kind === 'single' || kind === 'placement' || kind === 'progress' ? kind : 'full';

const FAMILY: Record<Family, { title: string; line: string; icon: Icon }> = {
  full: { title: 'ماک کامل آیلتس', line: 'هر چهار مهارت، با زمان‌بندی آزمون رسمی', icon: Display },
  single: { title: 'ماک تک‌مهارت', line: 'فقط همان مهارتی که می‌خواهید تمرین کنید', icon: Headphones },
  placement: { title: 'تعیین سطح', line: 'سطح CEFR و کلاس مناسب شما در ۱۵ دقیقه', icon: GraduationCap },
  progress: { title: 'آزمون کلاس', line: 'ارزیابی پیشرفت، با کدی که مدرس می‌دهد', icon: ChartLine },
};

const DELIVERY: Record<string, { title: string; sub: string }> = {
  full_online: { title: 'آنلاین', sub: 'کتبی در همین سایت؛ Speaking تصویری' },
  hybrid: { title: 'ترکیبی', sub: 'کتبی آنلاین؛ Speaking حضوری' },
  full_computer: { title: 'حضوری، کامپیوتری', sub: 'سالن کامپیوتر مؤسسه' },
  full_paper: { title: 'حضوری، کاغذی', sub: 'پاسخ‌نامه کاغذی در سالن' },
};

const SKILL_ICON: Record<Skill, Icon> = { listening: Headphones, reading: BookOpen, writing: Pencil, speaking: Microphone };
const DEMO_CLASS_CODE = 'KLS-B1';

export function ChooseExamPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initial = params.get('type');
  const [family, setFamily] = useState<Family>(familyOf(initial));
  const [full, setFull] = useState<ExamKind>(FULL.find((entry) => entry === initial) ?? 'full_online');
  const [module, setModule] = useState<MockModule>(params.get('module') === 'general' ? 'general' : 'academic');
  const [skill, setSkill] = useState<Skill>(() => SKILLS.find((item) => item === params.get('skill')) ?? 'listening');
  const [when, setWhen] = useState<'now' | 'scheduled'>('now');
  const sessions = useMemo(upcomingSessions, []);
  const times = useMemo(speakingTimes, []);
  const [sessionAt, setSessionAt] = useState(sessions[0]);
  const [speakingAt, setSpeakingAt] = useState(times[0]);
  const [audience, setAudience] = useState<'adults' | 'teens'>('adults');
  const [classCode, setClassCode] = useState('');
  const [busy, setBusy] = useState(false);
  // A link to /exam?type=… while already on /exam keeps this component mounted: follow it.
  const typeParam = params.get('type');
  const skillParam = params.get('skill');
  useEffect(() => {
    setFamily(familyOf(typeParam));
    setFull(FULL.find((entry) => entry === typeParam) ?? 'full_online');
    setSkill(SKILLS.find((entry) => entry === skillParam) ?? 'listening');
  }, [typeParam, skillParam]);

  const kind: ExamKind = family === 'full' ? full : family;
  const type = examType(kind);
  const isIelts = family === 'full' || family === 'single';
  const skills: Skill[] = kind === 'single' ? [skill] : type.skills;
  const price = kind === 'single' ? SINGLE_PRICE[skill] : type.price;
  const minutes = kind === 'single' ? SKILL_INFO[skill].minutes : type.minutes;
  const writtenSkills = skills.filter((s) => s !== 'speaking');
  // Speaking-only and center exams always need a booked time; the rest may start now.
  const mustSchedule = type.atCenter || (kind === 'single' && skill === 'speaking');
  const canChooseWhen = type.canStartNow && isIelts && !mustSchedule;
  const scheduled = mustSchedule || (canChooseWhen && when === 'scheduled');
  const needsSpeakingTime = skills.includes('speaking') && !type.atCenter;
  const codeOk = classCode.trim().toUpperCase() === DEMO_CLASS_CODE;
  const runsNow = !scheduled && writtenSkills.length > 0;

  const go = () => {
    if (kind === 'placement') return navigate(`/exam/placement?audience=${audience}`);
    setBusy(true);
    const app = useApp.getState();
    if (app.session?.panel !== 'student') app.login('student', 'st1');
    const id = app.demoMock(useApp.getState().session!.userId, module, {
      kind, skills, price,
      at: scheduled && writtenSkills.length ? sessionAt : undefined,
      speakingAt: needsSpeakingTime ? speakingAt : type.atCenter ? new Date(new Date(sessionAt).getTime() + 4 * 3_600_000).toISOString() : undefined,
    });
    navigate(id ? (runsNow ? `/exam/${id}` : `/exam/${id}/pass`) : '/');
  };

  const cta = kind === 'placement' ? 'شروع تعیین سطح'
    : kind === 'progress' ? 'ورود به آزمون'
      : runsNow ? (price ? 'پرداخت و شروع' : 'شروع آزمون')
        : 'پرداخت و رزرو';

  const summary = family === 'full' ? <>{FAMILY.full.title} · {DELIVERY[full].title}</>
    : family === 'single' ? <>تک‌مهارت · <span className="latin">{SKILL_LABEL[skill]}</span></>
      : FAMILY[family].title;
  const whenText = family === 'placement' || family === 'progress' ? 'همین حالا'
    : runsNow ? 'همین حالا' : formatDateTime(writtenSkills.length ? sessionAt : speakingAt);

  const moduleField = (
    <Segmented label="ماژول" value={module} onChange={setModule} options={[
      { id: 'academic', label: <span className="latin">Academic</span> },
      { id: 'general', label: <span className="latin">General Training</span> },
    ]} />
  );
  const whenField = canChooseWhen ? (
    <Segmented label="زمان آزمون کتبی" value={when} onChange={setWhen} options={[
      { id: 'now', label: 'همین حالا' },
      { id: 'scheduled', label: 'نوبت ثابت' },
    ]} />
  ) : null;
  const sessionField = scheduled && writtenSkills.length ? (
    <Chips label={type.atCenter ? 'نوبت حضوری' : 'نوبت آزمون'} hint={type.atCenter ? 'خانه زبان کرمانشاه' : 'آنلاین'} value={sessionAt} onChange={setSessionAt}
      options={sessions.map((at) => ({ id: at, title: formatDateTime(at) }))} />
  ) : null;
  const speakingField = needsSpeakingTime ? (
    <Chips label="نوبت Speaking" hint={kind === 'hybrid' ? 'حضوری در مؤسسه' : 'جلسه تصویری با اگزامینر'} value={speakingAt} onChange={setSpeakingAt}
      options={times.map((at) => ({ id: at, title: formatDateTime(at) }))} />
  ) : null;

  const cannotBook = (kind === 'progress' && !codeOk) || busy;
  const action = (className?: string) => (
    <Button className={className} trailingIcon={RiArrowRightLine} disabled={cannotBook} onClick={go}>{cta}</Button>
  );

  return (
    <Screen width="lg" className="grid content-start gap-5 pb-24 lg:pb-10">
      <Title title="رزرو آزمون" sub="نوع آزمون را انتخاب کنید و جزئیات نوبت را پیش از رزرو بررسی کنید." />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,336px)]">
        <div className="grid min-w-0 gap-4">
          <Panel>
            <Options label="نوع آزمون" value={family} onChange={setFamily} cols={2}
              options={(Object.keys(FAMILY) as Family[]).map((id) => ({ id, title: FAMILY[id].title, sub: FAMILY[id].line, icon: FAMILY[id].icon }))} />
          </Panel>

          <Panel className="grid gap-5">
            <h2 className="text-title-3-semibold">تنظیمات {family === 'placement' ? 'تعیین سطح' : 'آزمون'}</h2>
            {family === 'full' ? (
              <>
                <Options label="شیوه برگزاری" value={full} onChange={setFull} cols={2}
                  options={FULL.map((k) => ({ id: k, title: DELIVERY[k].title, sub: DELIVERY[k].sub, side: toman(examType(k).price) }))} />
                <div className="grid items-start gap-4 sm:grid-cols-2">
                  {moduleField}
                  {whenField}
                </div>
                {sessionField}
                {speakingField}
                {type.atCenter && <p className="text-body-regular text-text-secondary">اسپیکینگ بعد از آزمون کتبی و چهره‌به‌چهره برگزار می‌شود.</p>}
              </>
            ) : family === 'single' ? (
              <>
                <Options label="مهارت" value={skill} onChange={setSkill} cols={2}
                  options={SKILLS.map((s) => ({ id: s, icon: SKILL_ICON[s], title: <span className="latin">{SKILL_LABEL[s]}</span>, sub: `${faNumber(SKILL_INFO[s].minutes)} دقیقه · ${toman(SINGLE_PRICE[s])}` }))} />
                <div className="grid items-start gap-4 sm:grid-cols-2">{moduleField}{whenField}</div>
                {sessionField}
                {speakingField}
              </>
            ) : family === 'placement' ? (
              <>
                <Segmented label="گروه سنی" value={audience} onChange={setAudience} options={[
                  { id: 'adults', label: 'بزرگسال، ۱۸ سال به بالا' },
                  { id: 'teens', label: 'نوجوان، ۱۲ تا ۱۷' },
                ]} />
                <p className="text-body-regular text-text-secondary">۱۵ سؤال دستور و واژگان. در پایان سطح CEFR و کلاس پیشنهادی را می‌بینید.</p>
              </>
            ) : (
              <Input label="کد کلاس" value={classCode} onChange={setClassCode} inputDir="ltr" autoComplete="off" placeholder={DEMO_CLASS_CODE}
                isInvalid={Boolean(classCode) && !codeOk}
                errorMessage="کد پیدا نشد. کد را از مدرس کلاس بگیرید."
                hint={<>کد نمونه <bdi className="latin">{DEMO_CLASS_CODE}</bdi></>} />
            )}
          </Panel>
        </div>

        <Panel className="grid gap-4 lg:sticky lg:top-20">
          <div className="grid gap-1">
            <p className="text-caption-1-medium text-text-secondary">خلاصه رزرو</p>
            <h2 className="text-title-3-semibold">{summary}</h2>
          </div>
          <dl className="grid gap-3 border-y border-separator-border py-4 text-body-medium">
            <div className="flex items-center justify-between gap-2"><dt className="flex items-center gap-2 text-text-secondary"><RiTimeLine aria-hidden />مدت آزمون</dt><dd>{faNumber(minutes)} دقیقه</dd></div>
            <div className="flex items-center justify-between gap-2"><dt className="flex shrink-0 items-center gap-2 text-text-secondary"><RiCalendarLine aria-hidden />زمان</dt><dd className="text-end">{whenText}</dd></div>
            {skills.length > 0 && <div className="flex flex-wrap gap-1">{skills.map((item) => <Chip key={item} className="latin" variant="subtle" color="neutral">{SKILL_LABEL[item]}</Chip>)}</div>}
          </dl>
          <div className="flex items-center justify-between gap-2">
            <span className="text-body-medium text-text-secondary">مبلغ</span>
            <strong className="text-headline-semibold">{price ? toman(price) : 'رایگان'}</strong>
          </div>
          {action("hidden h-11 w-full lg:inline-flex")}
          {price > 0 && <p className="flex items-center gap-1.5 text-caption-1-medium text-text-secondary"><RiLockLine className="shrink-0" aria-hidden />پرداخت نمایشی است و مبلغی کسر نمی‌شود.</p>}
        </Panel>
      </div>
      <div className="no-print fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-separator-border bg-background-primary-default p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <span className="text-body-semibold">{price ? toman(price) : 'رایگان'}</span>
        {action("h-10")}
      </div>
    </Screen>
  );
}
