import { ArrowLeft, BookOpen, Briefcase, ChartLine, CircleCheckFill, Clock, Display, FileText, GraduationCap, Headphones, Microphone, Pencil } from '@gravity-ui/icons';
import { Button, Card, cn } from '@heroui/react';
import { useMemo, useState, type ComponentType, type ReactNode, type SVGProps } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Page, PageHeader } from '@/components/ui/Page';
import {
  EXAM_TYPES, examType, GROUP_LABEL, SINGLE_PRICE, SKILL_INFO, SKILL_LABEL, SKILLS, speakingTimes, upcomingSessions,
  type ExamGroup, type ExamKind, type Skill,
} from '@/data/examTypes';
import { formatDateTime } from '@/lib/dates';
import { faNumber, toman } from '@/lib/format';
import { useApp } from '@/store/app';
import type { MockModule } from '@/types';

// /exam: every exam type in the design document, with the options each one takes.

type Icon = ComponentType<SVGProps<SVGSVGElement>>;
const SKILL_ICON: Record<Skill, Icon> = { listening: Headphones, reading: BookOpen, writing: Pencil, speaking: Microphone };
const KIND_ICON: Record<ExamKind, Icon> = { full_online: Display, full_computer: Briefcase, full_paper: FileText, hybrid: Microphone, single: Headphones, placement: GraduationCap, progress: ChartLine };
const DEMO_CLASS_CODE = 'KLS-B1';

/** A row of choices that behaves like a radio group. */
function Choice<T extends string>({ label, value, onChange, options, columns = 2 }: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { id: T; title: ReactNode; sub?: ReactNode; disabled?: boolean }[];
  columns?: 1 | 2 | 4;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 text-[13px] font-semibold text-ink-2">{label}</legend>
      <div role="radiogroup" aria-label={label} className={cn('grid gap-2', columns === 2 && 'grid-cols-2', columns === 4 && 'grid-cols-2 sm:grid-cols-4')}>
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button key={o.id} type="button" role="radio" aria-checked={on} disabled={o.disabled} onClick={() => onChange(o.id)}
              className={cn('min-h-11 rounded-xl border px-3 py-2.5 text-start outline-none transition-[background-color,border-color,box-shadow] focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:opacity-45',
                on ? 'border-accent bg-accent-soft shadow-[inset_0_0_0_1px_var(--accent)]' : 'border-border bg-surface hover:border-line-strong')}>
              <div className={cn('text-[13.5px] font-semibold', on && 'text-accent-soft-foreground')}>{o.title}</div>
              {o.sub ? <div className="mt-0.5 text-[12px] leading-5 text-muted">{o.sub}</div> : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function TypeCard({ id, selected, onSelect }: { id: ExamKind; selected: boolean; onSelect: () => void }) {
  const t = examType(id);
  const KindIcon = KIND_ICON[id];
  return (
    <button type="button" aria-pressed={selected} onClick={onSelect}
      className={cn('group flex w-full gap-3 rounded-2xl border p-4 text-start outline-none transition-[background-color,border-color,box-shadow] focus-visible:ring-2 focus-visible:ring-focus',
        selected ? 'border-accent bg-surface shadow-[inset_0_0_0_1px_var(--accent),0_8px_24px_rgb(47_49_148/0.10)]' : 'border-border bg-surface hover:border-line-strong')}>
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl transition-colors', selected ? 'bg-accent text-white' : 'bg-accent-soft text-accent')}><KindIcon className="size-5" /></span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-[15px] font-bold">{t.title}</span>
          {t.badge ? <span className="rounded-full bg-[var(--kl-saffron-50)] px-2 py-0.5 text-[11px] font-semibold text-[var(--kl-saffron-700)]">{t.badge}</span> : null}
        </span>
        <span className="mt-1 block text-[13px] leading-6 text-ink-2">{t.how}</span>
        <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
          <span className="flex items-center gap-1"><Clock className="size-3.5" />{id === 'single' ? '۱۵ تا ۶۰' : faNumber(t.minutes)} دقیقه</span>
          <span>{t.price ? (id === 'single' ? `از ${toman(SINGLE_PRICE.listening)}` : toman(t.price)) : 'رایگان'}</span>
          {t.skills.length ? <span className="ltr font-semibold tracking-wide">{(id === 'single' ? ['L/R/W/S'] : t.skills.map((s) => SKILL_LABEL[s][0])).join(' ')}</span> : null}
          <span>{t.atCenter ? 'حضوری' : 'آنلاین'}</span>
        </span>
      </span>
      <span aria-hidden className={cn('mt-1 grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors', selected ? 'border-accent bg-accent text-white' : 'border-line-strong')}>
        {selected ? <span className="size-1.5 rounded-full bg-white" /> : null}
      </span>
    </button>
  );
}

export function ChooseExamPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [kind, setKind] = useState<ExamKind>((params.get('type') as ExamKind) || 'full_online');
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

  const type = examType(kind);
  const isIelts = kind !== 'placement' && kind !== 'progress';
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
      speakingAt: kind === 'single' && skill === 'speaking' ? speakingAt : needsSpeakingTime ? speakingAt : type.atCenter ? new Date(new Date(sessionAt).getTime() + 4 * 3_600_000).toISOString() : undefined,
    });
    navigate(id ? (runsNow ? `/exam/${id}` : `/exam/${id}/pass`) : '/');
  };

  const cta = kind === 'placement' ? 'شروع تعیین سطح'
    : kind === 'progress' ? 'ورود به آزمون کلاس'
      : runsNow ? (price ? 'پرداخت و شروع آزمون' : 'شروع آزمون')
        : 'پرداخت و رزرو نوبت';

  const groups: ExamGroup[] = ['full', 'single', 'other'];

  const settings = (
    <Card className="gap-5 p-4 sm:p-5">
            <div>
              <div className="text-[12px] font-semibold text-accent">تنظیمات آزمون</div>
              <h2 className="mt-0.5 text-lg font-extrabold">{type.title}</h2>
            </div>

            {isIelts ? (
              <Choice label="ماژول" value={module} onChange={setModule} options={[
                { id: 'academic', title: <span className="ltr">Academic</span>, sub: 'دانشگاه و مهاجرت تحصیلی' },
                { id: 'general', title: <span className="ltr">General Training</span>, sub: 'کار و مهاجرت' },
              ]} />
            ) : null}

            {kind === 'single' ? (
              <Choice label="مهارت" value={skill} onChange={setSkill} columns={2} options={SKILLS.map((s) => {
                const SkillIcon = SKILL_ICON[s];
                return { id: s, title: <span className="ltr flex items-center gap-1.5"><SkillIcon className="size-4" />{SKILL_LABEL[s]}</span>, sub: `${faNumber(SKILL_INFO[s].minutes)} دقیقه · ${toman(SINGLE_PRICE[s])}` };
              })} />
            ) : null}

            {canChooseWhen ? (
              <Choice label="زمان آزمون کتبی" value={when} onChange={setWhen} options={[
                { id: 'now', title: 'همین حالا', sub: 'در همین مرورگر' },
                { id: 'scheduled', title: 'نوبت ثابت', sub: 'همراه با دیگران' },
              ]} />
            ) : null}

            {scheduled && writtenSkills.length ? (
              <Choice label={type.atCenter ? 'نوبت حضوری' : 'نوبت آزمون'} value={sessionAt} onChange={setSessionAt} columns={2}
                options={sessions.map((at) => ({ id: at, title: formatDateTime(at), sub: type.atCenter ? 'خانه زبان کرمانشاه' : 'آنلاین' }))} />
            ) : null}

            {needsSpeakingTime ? (
              <Choice label={kind === 'hybrid' ? 'نوبت Speaking حضوری' : 'نوبت Speaking (جلسه تصویری)'} value={speakingAt} onChange={setSpeakingAt} columns={2}
                options={times.map((at) => ({ id: at, title: formatDateTime(at), sub: kind === 'hybrid' ? 'در مؤسسه' : 'آنلاین با اگزامینر' }))} />
            ) : null}
            {type.atCenter ? <p className="-mt-2 text-[12.5px] leading-6 text-muted"><span className="ltr">Speaking</span> همان روز، بعد از آزمون کتبی و چهره‌به‌چهره برگزار می‌شود.</p> : null}

            {kind === 'placement' ? (
              <Choice label="گروه سنی" value={audience} onChange={setAudience} options={[
                { id: 'adults', title: 'بزرگسال', sub: '۱۸ سال به بالا' },
                { id: 'teens', title: 'نوجوان', sub: '۱۲ تا ۱۷ سال' },
              ]} />
            ) : null}

            {kind === 'progress' ? (
              <label className="grid gap-2">
                <span className="text-[13px] font-semibold text-ink-2">کد کلاس</span>
                <input value={classCode} onChange={(e) => setClassCode(e.target.value)} dir="ltr" autoComplete="off" placeholder={DEMO_CLASS_CODE}
                  className="h-11 rounded-xl border border-border bg-surface px-3 text-[15px] tracking-wider outline-none transition-[border-color,box-shadow] focus:border-accent focus:shadow-[0_0_0_3px_var(--kl-blue-100)]" />
                <span className="text-[12px] leading-5 text-muted">این آزمون فقط برای زبان‌آموزان کلاس‌های KLS است و کد را مدرس می‌دهد. در این نمونه اولیه: <bdi className="font-semibold">{DEMO_CLASS_CODE}</bdi></span>
                {classCode && !codeOk ? <span role="alert" className="text-[12px] text-danger">این کد پیدا نشد. کد را از مدرس کلاس بگیرید و دوباره وارد کنید.</span> : null}
              </label>
            ) : null}

            <dl className="grid gap-2.5 border-t border-separator pt-4 text-[13px]">
              {skills.length ? (
                <div className="flex items-start justify-between gap-3"><dt className="text-muted">مهارت‌ها</dt>
                  <dd className="ltr flex flex-wrap justify-end gap-1">{skills.map((s) => <span key={s} className="rounded-md bg-surface-secondary px-1.5 py-0.5 text-[12px] font-semibold">{SKILL_LABEL[s]}</span>)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-3"><dt className="text-muted">مدت</dt><dd className="font-semibold">{faNumber(minutes)} دقیقه</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">نمره‌دهی</dt><dd className="text-end font-semibold">{kind === 'single' ? `${SKILL_INFO[skill].scoring}؛ بدون نمره کلی` : type.scoring}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">زمان</dt><dd className="text-end font-semibold">{runsNow ? 'همین حالا' : writtenSkills.length ? formatDateTime(sessionAt) : formatDateTime(speakingAt)}</dd></div>
              <div className="flex justify-between gap-3 border-t border-separator pt-2.5 text-[14px]"><dt className="font-semibold">مبلغ</dt><dd className="font-extrabold">{price ? toman(price) : 'رایگان'}</dd></div>
            </dl>
          </Card>
  );

  return (
    <Page className="pb-0 sm:pb-2">
      <PageHeader
        title="کدام آزمون را می‌خواهید؟"
        description="نوع آزمون را انتخاب کنید و تنظیماتش را مشخص کنید. همه آزمون‌ها ساختار و زمان‌بندی آزمون رسمی آیلتس را دارند."
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid gap-6">
          {groups.map((g) => (
            <section key={g} aria-label={GROUP_LABEL[g]}>
              <h2 className="mb-2.5 px-1 text-[13px] font-bold text-muted">{GROUP_LABEL[g]}</h2>
              <div className="grid gap-2.5">
                {EXAM_TYPES.filter((t) => t.group === g).map((t) => (
                  <div key={t.id} className="grid gap-2.5">
                    <TypeCard id={t.id} selected={kind === t.id} onSelect={() => setKind(t.id)} />
                    {/* On phones the settings open right under the chosen card. */}
                    {kind === t.id ? <div className="lg:hidden">{settings}</div> : null}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="hidden gap-4 lg:sticky lg:top-20 lg:grid">
          {settings}
          <Button size="lg" className="w-full" isDisabled={(kind === 'progress' && !codeOk) || busy} onPress={go}>{cta}<ArrowLeft /></Button>
          <p className="hidden px-1 text-[12px] leading-6 text-muted lg:block">نمونه اولیه: پرداخت شبیه‌سازی می‌شود و مبلغی کسر نمی‌شود.</p>
        </div>
      </div>

      {/* The action stays in reach while the list scrolls. */}
      <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t lg:hidden short:static short:mx-0 short:rounded-2xl short:border border-border bg-surface/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:mx-0 sm:mb-6 sm:rounded-2xl sm:border sm:px-5 sm:shadow-[0_12px_32px_rgb(12_17_23/0.10)]">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[13.5px] font-bold">{type.title}{kind === 'single' ? <> · <span className="ltr">{SKILL_LABEL[skill]}</span></> : null}</div>
            <div className="mt-0.5 flex items-center gap-1 truncate text-[12px] text-muted">
              {runsNow ? <CircleCheckFill className="size-3 shrink-0 text-success" /> : null}
              {price ? toman(price) : 'رایگان'} · {faNumber(minutes)} دقیقه
            </div>
          </div>
          <Button size="lg" className="shrink-0" isDisabled={(kind === 'progress' && !codeOk) || busy} onPress={go}>{cta}<ArrowLeft /></Button>
        </div>
      </div>
    </Page>
  );
}
