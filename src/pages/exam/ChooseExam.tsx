import { ArrowLeft, BookOpen, ChartLine, Display, GraduationCap, Headphones, Microphone, Pencil } from '@gravity-ui/icons';
import { Button, cn } from '@heroui/react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Chips, Label, Options, Panel, Screen, Segmented, ShapeBadge, Title, type Icon } from '@/components/exam/kit';
import {
  examType, SINGLE_PRICE, SKILL_INFO, SKILL_LABEL, SKILLS, speakingTimes, upcomingSessions, type ExamKind, type Skill,
} from '@/data/examTypes';
import { formatDateTime } from '@/lib/dates';
import { faNumber, toman } from '@/lib/format';
import { C } from '@/pages/landing/content';
import type { ShapeKind } from '@/pages/landing/shapes';
import { useApp } from '@/store/app';
import type { MockModule } from '@/types';

// /exam: pick a family of exam first, then only the options that family takes.
// The summary and the one button stay pinned to the bottom of the screen.

type Family = 'full' | 'single' | 'placement' | 'progress';
const FULL: ExamKind[] = ['full_online', 'hybrid', 'full_computer', 'full_paper'];
const familyOf = (k: ExamKind): Family => (FULL.includes(k) ? 'full' : (k as Family));

const FAMILY: Record<Family, { title: string; line: string; time: string; price: string; shape: ShapeKind; color: string; icon: Icon; ink: string }> = {
  full: { title: 'ماک کامل آیلتس', line: 'هر چهار مهارت، با زمان‌بندی آزمون رسمی', time: '۱۶۵ دقیقه', price: `از ${toman(1_600_000)}`, shape: 'star', color: C.blue, icon: Display, ink: 'text-white' },
  single: { title: 'ماک تک‌مهارت', line: 'فقط همان مهارتی که می‌خواهید تمرین کنید', time: '۱۵ تا ۶۰ دقیقه', price: `از ${toman(450_000)}`, shape: 'circle', color: C.saffron, icon: Headphones, ink: 'text-[#1e1f63]' },
  placement: { title: 'تعیین سطح', line: 'سطح CEFR و کلاس مناسب شما در ۱۵ دقیقه', time: '۱۵ دقیقه', price: 'رایگان', shape: 'flower', color: C.lilac, icon: GraduationCap, ink: 'text-[#1e1f63]' },
  progress: { title: 'آزمون کلاس', line: 'ارزیابی پیشرفت، با کدی که مدرس می‌دهد', time: '۹۰ دقیقه', price: 'رایگان', shape: 'tile', color: C.navy, icon: ChartLine, ink: 'text-white' },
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
  const initial = (params.get('type') as ExamKind) || 'full_online';
  const [family, setFamily] = useState<Family>(familyOf(initial));
  const [full, setFull] = useState<ExamKind>(FULL.includes(initial) ? initial : 'full_online');
  const [module, setModule] = useState<MockModule>(params.get('module') === 'general' ? 'general' : 'academic');
  const [skill, setSkill] = useState<Skill>('listening');
  const [when, setWhen] = useState<'now' | 'scheduled'>('now');
  const sessions = useMemo(upcomingSessions, []);
  const times = useMemo(speakingTimes, []);
  const [sessionAt, setSessionAt] = useState(sessions[0]);
  const [speakingAt, setSpeakingAt] = useState(times[0]);
  const [audience, setAudience] = useState<'adults' | 'teens'>('adults');
  const [classCode, setClassCode] = useState('');
  const [busy, setBusy] = useState(false);
  // A link to /exam?type=… while already on /exam keeps this component mounted: follow it.
  const typeParam = params.get('type') as ExamKind | null;
  useEffect(() => {
    if (!typeParam) return;
    setFamily(familyOf(typeParam));
    if (FULL.includes(typeParam)) setFull(typeParam);
  }, [typeParam]);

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

  const bar = (
    <>
      <div className="min-w-0 flex-1 leading-tight">
        <div className="truncate text-[14px] font-black">{summary}</div>
        <div className="mt-1 truncate text-[12.5px] text-ink-2">
          <span className="max-sm:hidden">{faNumber(minutes)} دقیقه · </span><b className="font-extrabold text-[#1e1f63]">{price ? toman(price) : 'رایگان'}</b> · {whenText}
        </div>
      </div>
      <Button size="lg" className="shrink-0" isDisabled={(kind === 'progress' && !codeOk) || busy} onPress={go}>
        {cta}
        <ArrowLeft />
      </Button>
    </>
  );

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

  return (
    <Screen width="lg" bar={bar}>
      <Title className="low:[&>p:last-child]:hidden" eyebrow="آزمون‌های خانه زبان کرمانشاه" title="کدام آزمون را می‌خواهید؟" sub="همه آزمون‌های آیلتس ساختار و زمان‌بندی آزمون رسمی را دارند. نوع آزمون را انتخاب کنید؛ فقط گزینه‌های همان آزمون را می‌بینید." />

      <div role="radiogroup" aria-label="نوع آزمون" className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:grid-cols-4 sm:gap-3 low:sm:mt-5 short:mt-4">
        {(Object.keys(FAMILY) as Family[]).map((f) => {
          const x = FAMILY[f];
          const on = f === family;
          return (
            <button key={f} type="button" role="radio" aria-checked={on} onClick={() => setFamily(f)}
              className={cn('relative flex flex-col items-start rounded-[22px] p-3.5 text-start outline-none transition-[background-color,box-shadow,translate] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:ring-2 focus-visible:ring-focus lg:p-4 short:flex-row short:items-center short:gap-2.5 short:rounded-2xl short:p-2.5',
                on ? 'bg-white ring-2 ring-[#2f3194] shadow-[0_14px_30px_-18px_rgb(47_49_148/0.6)]' : 'bg-white/70 ring-1 ring-[#1e1f63]/[0.08] hover:-translate-y-0.5 hover:bg-white')}>
              <ShapeBadge kind={x.shape} color={x.color} icon={x.icon} iconClass={x.ink} className="size-10 lg:size-12 short:size-9" />
              <span className="mt-3 block min-w-0 short:mt-0">
                <span className="block text-[15px] leading-6 font-black lg:text-[16px] short:truncate short:text-[14px]">{x.title}</span>
                <span className="mt-0.5 hidden text-[13px] leading-6 text-ink-2 lg:block low:hidden">{x.line}</span>
                <span className="mt-1 flex flex-wrap gap-x-2.5 text-[12px] leading-5 lg:mt-2 short:mt-0">
                  <span className="text-[#1e1f63]/55">{x.time}</span>
                  <span className="font-bold text-[#1e1f63]/80 short:hidden">{x.price}</span>
                </span>
              </span>
              <span aria-hidden className={cn('absolute top-3.5 left-3.5 grid size-5 place-items-center rounded-full transition-colors lg:top-4 lg:left-4 short:hidden', on ? 'bg-[#2f3194]' : 'ring-2 ring-[#1e1f63]/15')}>
                {on ? <span className="size-1.5 rounded-full bg-white" /> : null}
              </span>
            </button>
          );
        })}
      </div>

      <Panel className="mt-3 sm:mt-4">
        {family === 'full' ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-x-10">
            <Options label="شیوه برگزاری" value={full} onChange={setFull} cols={1}
              options={FULL.map((k) => ({ id: k, title: DELIVERY[k].title, sub: DELIVERY[k].sub, side: toman(examType(k).price) }))} />
            <div className="grid content-start gap-6">
              {moduleField}
              {whenField}
              {sessionField}
              {speakingField}
              {type.atCenter ? <p className="-mt-3 text-[12.5px] leading-6 text-ink-2"><span className="latin">Speaking</span> همان روز، بعد از آزمون کتبی و چهره‌به‌چهره برگزار می‌شود.</p> : null}
            </div>
          </div>
        ) : family === 'single' ? (
          <div className="grid gap-6">
            <Options label="مهارت" value={skill} onChange={setSkill} cols={4}
              options={SKILLS.map((s) => ({ id: s, icon: SKILL_ICON[s], title: <span className="latin">{SKILL_LABEL[s]}</span>, sub: `${faNumber(SKILL_INFO[s].minutes)} دقیقه · ${toman(SINGLE_PRICE[s])}` }))} />
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-x-10">
              {moduleField}
              {whenField}
              {sessionField}
              {speakingField}
            </div>
          </div>
        ) : family === 'placement' ? (
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-x-10">
            <Segmented label="گروه سنی" value={audience} onChange={setAudience} options={[
              { id: 'adults', label: 'بزرگسال، ۱۸ سال به بالا' },
              { id: 'teens', label: 'نوجوان، ۱۲ تا ۱۷' },
            ]} />
            <div>
              <Label>چه چیزی می‌گیرید</Label>
              <p className="text-[14px] leading-7 text-ink-2">۱۵ سؤال دستور و واژگان از <span className="latin">A1</span> تا <span className="latin">C1</span>. نتیجه سطح <span className="latin">CEFR</span> و کلاس پیشنهادی است، نه نمره آیلتس.</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-x-10">
            <label className="block">
              <Label>کد کلاس</Label>
              <input value={classCode} onChange={(e) => setClassCode(e.target.value)} dir="ltr" autoComplete="off" placeholder={DEMO_CLASS_CODE}
                aria-invalid={Boolean(classCode) && !codeOk}
                className="latin h-12 w-full rounded-full bg-white px-5 text-[16px] font-semibold tracking-wider ring-1 ring-[#1e1f63]/15 outline-none transition-shadow focus:ring-2 focus:ring-[#2f3194]" />
              {classCode && !codeOk
                ? <span role="alert" className="mt-2 block text-[12.5px] text-danger">این کد پیدا نشد. کد را از مدرس کلاس بگیرید و دوباره وارد کنید.</span>
                : <span className="mt-2 block text-[12.5px] text-muted">در این نمونه اولیه: <bdi className="latin font-bold">{DEMO_CLASS_CODE}</bdi></span>}
            </label>
            <div>
              <Label>چه چیزی می‌گیرید</Label>
              <p className="text-[14px] leading-7 text-ink-2"><span className="latin">Listening</span> و <span className="latin">Reading</span> با تصحیح خودکار. نتیجه برای مدرس و مدیر دپارتمان هم فرستاده می‌شود.</p>
            </div>
          </div>
        )}
      </Panel>
      {price ? <p className="mt-3 px-1 text-[12px] text-muted">نمونه اولیه: پرداخت شبیه‌سازی می‌شود و مبلغی کسر نمی‌شود.</p> : null}
    </Screen>
  );
}
