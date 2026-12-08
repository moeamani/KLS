import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import {
  RiArrowDownSLine, RiArrowLeftLine, RiCheckLine, RiCheckboxCircleLine, RiComputerLine, RiBuildingLine, RiMicLine, RiQuillPenLine, RiTimeLine, RiUserUnfollowLine, RiAwardLine,
} from '@remixicon/react';
import { Chip } from '@/components/base/badges/chip';
import { Button } from '@/components/base/buttons/button';
import { NumberField } from '@/components/base/number-field/number-field';
import { AlertDialog } from '@/components/base/modal/modal';
import { Tab, TabList, TabPanel, Tabs } from '@/components/base/tabs/tabs';
import { Textarea } from '@/components/base/textarea/textarea';
import { toast } from '@/components/base/toast/toast';
import { StatCards } from '@/components/application/dashboard/stat-cards';
import { BarChart } from '@/features/mock/ExamParts';
import { formatDateTime, formatTime, longDate, relativeTime } from '@/lib/dates';
import { faNumber } from '@/lib/format';
import { criteriaBand, formatBand, MIN_WORDS, SPEAKING_CRITERIA, speakingBand, WRITING_CRITERIA, wordCount, writingBand } from '@/lib/ielts';
import { gradedBy, moduleTitle, sessionOf, speakingQueue, studentOf, writingQueue, type SpeakingItem, type WritingItem } from '@/features/dash/data';
import { DataTable, type ColumnDef } from '@/features/dash/DataTable';
import { Card, Empty, IconTile, PageHead, ToButton } from '@/features/dash/ui';
import { useApp, useSessionUser } from '@/store/app';
import { testFor } from '@/store/selectors';
import type { SpeakingCriterion, WritingCriterion } from '@/types';
import { cx } from '@/utils/cx';

const useExaminer = () => {
  const state = useApp();
  const id = state.session?.userId ?? 'te1';
  return { state, id, writing: writingQueue(state, id), speaking: speakingQueue(state, id) };
};

const daysWaiting = (iso: string) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));

// ---------- home ----------
export function ExaminerHome() {
  const { state, id, writing, speaking } = useExaminer();
  const me = useSessionUser();
  const done = gradedBy(state, id);
  const oldest = writing[0] ? daysWaiting(writing[0].waitingSince) : 0;
  const dueNow = speaking.filter((x) => x.due).length;
  const given = done.flatMap((b) => [b.writing?.examinerId === id ? writingBand(b.writing.t1, b.writing.t2) : null, b.speaking?.examinerId === id ? speakingBand(b.speaking.scores) : null]).filter((x): x is number => x != null);
  const mean = given.length ? given.reduce((a, b) => a + b, 0) / given.length : undefined;

  return (
    <>
      <PageHead eyebrow={longDate()} title={me?.name ?? 'ممتحن'} description="رایتینگ‌هایی که به شما سپرده شده و نوبت‌های اسپیکینگ. قدیمی‌ترین‌ها بالای صف‌اند." />
      <StatCards
        stats={[
          { icon: RiQuillPenLine, label: 'رایتینگ در صف', value: faNumber(writing.length), delta: writing.length ? `قدیمی‌ترین ${faNumber(oldest)} روز` : 'صف خالی', deltaColor: oldest >= 2 ? 'rose' : 'neutral' },
          { icon: RiMicLine, label: 'اسپیکینگ پیش‌رو', value: faNumber(speaking.length), delta: dueNow ? `${faNumber(dueNow)} نوبت الان` : 'نوبت فوری ندارید', deltaColor: dueNow ? 'lime' : 'neutral' },
          { icon: RiCheckboxCircleLine, label: 'تصحیح‌شده', value: faNumber(done.length), delta: 'از ابتدای ترم', deltaColor: 'neutral' },
          { icon: RiAwardLine, label: 'میانگین نمره‌ای که داده‌اید', value: formatBand(mean), delta: `${faNumber(given.length)} نمره`, deltaColor: 'neutral' },
        ]}
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="صف رایتینگ" description="به ترتیب زمان تحویل" action={<ToButton to="/examiner/writing" variant="ghost" size="small" trailingIcon={RiArrowLeftLine}>همه</ToButton>} bodyClassName="px-2 pb-2 sm:px-3 sm:pb-3">
          {writing.length ? <ul className="flex flex-col">{writing.slice(0, 4).map((w) => <WritingRow key={w.booking.id} item={w} />)}</ul>
            : <Empty icon={RiCheckboxCircleLine} title="صف رایتینگ خالی است" body="رایتینگ تازه که برسد، اینجا و در اعلان‌ها می‌آید." className="py-6" />}
        </Card>
        <Card title="نوبت‌های اسپیکینگ" description="به ترتیب ساعت" action={<ToButton to="/examiner/speaking" variant="ghost" size="small" trailingIcon={RiArrowLeftLine}>همه</ToButton>} bodyClassName="px-2 pb-2 sm:px-3 sm:pb-3">
          {speaking.length ? <ul className="flex flex-col">{speaking.slice(0, 4).map((x) => <SpeakingRow key={x.booking.id} item={x} />)}</ul>
            : <Empty icon={RiMicLine} title="نوبت اسپیکینگی ندارید" className="py-6" />}
        </Card>
      </div>
    </>
  );
}

function WritingRow({ item }: { item: WritingItem }) {
  const state = useApp();
  const student = studentOf(state, item.booking.studentId);
  return (
    <li className="flex items-center gap-3 rounded-2xl px-2 py-2.5 hover:bg-background-secondary-default">
      <IconTile icon={RiQuillPenLine} tone={item.remark ? 'saffron' : 'blue'} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-body-medium text-text-primary">{student?.name}</span>
        <span className="truncate text-body-2-regular text-text-tertiary"><span className="latin">{item.booking.code} · {moduleTitle(item.booking.module)}</span> · {relativeTime(item.waitingSince)}</span>
      </div>
      {item.remark ? <Chip variant="caption" color="yellow">بازبینی</Chip> : null}
      <ToButton to={`/examiner/writing/${item.booking.id}`} size="small">تصحیح</ToButton>
    </li>
  );
}

function SpeakingRow({ item }: { item: SpeakingItem }) {
  const state = useApp();
  const student = studentOf(state, item.booking.studentId);
  const online = item.booking.speakingMode === 'online' || (!item.booking.speakingMode && item.booking.delivery === 'online');
  return (
    <li className="flex items-center gap-3 rounded-2xl px-2 py-2.5 hover:bg-background-secondary-default">
      <IconTile icon={online ? RiComputerLine : RiBuildingLine} tone={item.due ? 'saffron' : 'lilac'} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-body-medium text-text-primary">{student?.name}</span>
        <span className="truncate text-body-2-regular text-text-tertiary">{formatDateTime(item.slot.at)} · {online ? 'تصویری' : 'حضوری'}</span>
      </div>
      <ToButton to={`/examiner/speaking/${item.booking.id}`} size="small" variant={item.due ? 'primary' : 'secondary'}>{item.due ? 'نمره‌دهی' : 'جزئیات'}</ToButton>
    </li>
  );
}

// ---------- writing queue ----------
export function ExaminerWriting() {
  const { state, writing } = useExaminer();
  const columns = useMemo<ColumnDef<WritingItem, unknown>[]>(() => [
    { id: 'name', header: 'داوطلب', accessorFn: (w) => studentOf(state, w.booking.studentId)?.name ?? '', cell: ({ row }) => <span className="text-body-medium text-text-primary">{studentOf(state, row.original.booking.studentId)?.name}</span> },
    { id: 'code', header: 'کد', accessorFn: (w) => w.booking.code, cell: ({ row }) => <span className="latin text-body-medium text-text-secondary">{row.original.booking.code}</span> },
    { id: 'module', header: 'ماژول', accessorFn: (w) => w.booking.module, cell: ({ row }) => <span className="latin text-body-medium text-text-primary">{moduleTitle(row.original.booking.module)}</span> },
    { id: 'since', header: 'تحویل', accessorFn: (w) => w.waitingSince, cell: ({ row }) => <span className={cx('whitespace-nowrap text-body-medium', daysWaiting(row.original.waitingSince) >= 2 ? 'text-status-rose-text' : 'text-text-primary')}>{relativeTime(row.original.waitingSince)}</span> },
    { id: 'kind', header: 'نوع', accessorFn: (w) => (w.remark ? 1 : 0), cell: ({ row }) => <Chip variant="subtle" color={row.original.remark ? 'yellow' : 'blue'}>{row.original.remark ? 'بازبینی' : 'تصحیح اول'}</Chip> },
    { id: 'action', header: '', enableSorting: false, cell: ({ row }) => <ToButton to={`/examiner/writing/${row.original.booking.id}`} size="small">تصحیح</ToButton> },
  ], [state]);
  return (
    <>
      <PageHead title="صف رایتینگ" description="هر رایتینگ را با چهار معیار رسمی برای هر تسک نمره بدهید. نمره کلی رایتینگ خودکار حساب می‌شود (تسک دو، دو برابر)." />
      <DataTable
        data={writing}
        columns={columns}
        label="صف رایتینگ"
        noun="رایتینگ در صف"
        rowHeader="name"
        getRowId={(w) => w.booking.id}
        searchText={(w) => `${studentOf(state, w.booking.studentId)?.name} ${w.booking.code}`}
        searchPlaceholder="نام یا کد"
        rowTone={(w) => (daysWaiting(w.waitingSince) >= 2 ? 'attention' : undefined)}
        empty={<span>صف رایتینگ شما خالی است.</span>}
        card={(w) => <ul><WritingRow item={w} /></ul>}
      />
    </>
  );
}

type Scores<K extends string> = Record<K, number>;
const blankWriting = (): Scores<WritingCriterion> => ({ ta: 6, cc: 6, lr: 6, gra: 6 });

/** Four criteria as number fields, with the task's band beside them. */
function CriteriaFields<K extends string>({ criteria, value, onChange, title }: { criteria: { id: K; label: string; en: string }[]; value: Scores<K>; onChange: (v: Scores<K>) => void; title: string }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 flex w-full items-center justify-between">
        <span className="text-headline-semibold text-text-primary">{title}</span>
        <span className="flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-body-semibold text-accent-600 tabular-nums">{formatBand(criteriaBand(value))}</span>
      </legend>
      <div className="grid grid-cols-2 gap-3">
        {criteria.map((c) => (
          <NumberField
            key={c.id}
            label={<span title={c.en}>{c.label}</span>}
            value={value[c.id]}
            onChange={(n) => onChange({ ...value, [c.id]: Number.isFinite(n) ? n : 0 })}
            minValue={0}
            maxValue={9}
            step={1}
          />
        ))}
      </div>
    </fieldset>
  );
}

// ---------- writing grading ----------
export function ExaminerWritingGrade() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const state = useApp();
  const me = state.session?.userId ?? 'te1';
  const booking = state.bookings.find((b) => b.id === id);
  const saveWritingGrade = useApp((s) => s.saveWritingGrade);
  const [t1, setT1] = useState(() => booking?.writing?.t1 ?? blankWriting());
  const [t2, setT2] = useState(() => booking?.writing?.t2 ?? blankWriting());
  const [c1, setC1] = useState(booking?.writing?.comments.t1 ?? '');
  const [c2, setC2] = useState(booking?.writing?.comments.t2 ?? '');
  const [overall, setOverall] = useState(booking?.writing?.comments.overall ?? '');
  const [confirm, setConfirm] = useState(false);
  if (!booking?.attempt) return <Navigate to="/examiner/writing" replace />;
  const session = sessionOf(state, booking);
  const test = testFor(booking, session);
  const student = studentOf(state, booking.studentId);
  const band = writingBand(t1, t2);
  const tasks = [
    { id: 't1' as const, title: 'Task 1', prompt: test.writing.t1.prompt, chart: test.writing.t1.chart, text: booking.attempt.writing.t1 },
    { id: 't2' as const, title: 'Task 2', prompt: test.writing.t2.prompt, text: booking.attempt.writing.t2 },
  ];

  const submit = () => {
    saveWritingGrade(booking.id, { t1, t2, comments: { t1: c1, t2: c2, overall }, examinerId: me, at: new Date().toISOString() });
    toast.success('نمره رایتینگ ثبت شد', { description: `${student?.name} · Writing ${formatBand(band)}` });
    navigate('/examiner/writing');
  };

  return (
    <>
      <PageHead
        eyebrow={<span className="latin">{booking.code} · {moduleTitle(booking.module)}</span>}
        title={`رایتینگ ${student?.name ?? ''}`}
        description={`تحویل ${relativeTime(booking.attempt.submittedAt ?? booking.createdAt)}. متن داوطلب بدون نام او هم قابل ارزیابی است؛ فقط به متن نمره بدهید.`}
        actions={<ToButton to="/examiner/writing" variant="secondary" trailingIcon={RiArrowLeftLine}>بازگشت به صف</ToButton>}
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(340px,1fr)]">
        <Card bodyClassName="pt-3">
          <Tabs defaultSelectedKey="t1">
            <TabList aria-label="تسک‌ها">
              {tasks.map((t) => <Tab key={t.id} id={t.id} count={faNumber(wordCount(t.text))}><span className="latin">{t.title}</span></Tab>)}
            </TabList>
            {tasks.map((t) => {
              const words = wordCount(t.text);
              const min = MIN_WORDS[t.id];
              return (
                <TabPanel key={t.id} id={t.id} className="flex flex-col gap-4 pt-4">
                  <details className="group rounded-2xl bg-background-secondary-default p-3 open:pb-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between text-body-medium text-text-secondary">
                      صورت سؤال
                      <RiArrowDownSLine className="size-5 transition-transform group-open:rotate-180" aria-hidden />
                    </summary>
                    <p dir="ltr" className="exam-text mt-2 whitespace-pre-line text-body-regular text-text-primary">{t.prompt}</p>
                    {'chart' in t && t.chart ? <div dir="ltr" className="mt-3"><BarChart spec={t.chart} /></div> : null}
                  </details>
                  <div className="flex items-center justify-between">
                    <span className="text-body-2-medium text-text-tertiary">پاسخ داوطلب</span>
                    <Chip variant="caption" color={words >= min ? 'lime' : 'rose'}>{faNumber(words)} کلمه · حداقل {faNumber(min)}</Chip>
                  </div>
                  <article dir="ltr" lang="en" className="exam-text max-h-[60dvh] overflow-y-auto whitespace-pre-line rounded-2xl border border-separator-border p-4 text-[15px] leading-7 text-text-primary">
                    {t.text || 'No response.'}
                  </article>
                </TabPanel>
              );
            })}
          </Tabs>
        </Card>

        <form className="flex flex-col gap-5 xl:sticky xl:top-6" onSubmit={(e) => { e.preventDefault(); setConfirm(true); }}>
          <Card>
            <div className="flex flex-col gap-6">
              <CriteriaFields criteria={WRITING_CRITERIA} value={t1} onChange={setT1} title="Task 1" />
              <Textarea className="ltr-fields" label="بازخورد Task 1 (انگلیسی)" value={c1} onChange={setC1} rows={2} placeholder="What to keep, what to fix" />
              <CriteriaFields criteria={WRITING_CRITERIA} value={t2} onChange={setT2} title="Task 2" />
              <Textarea className="ltr-fields" label="بازخورد Task 2 (انگلیسی)" value={c2} onChange={setC2} rows={2} placeholder="What to keep, what to fix" />
              <Textarea label="جمع‌بندی برای داوطلب (فارسی)" value={overall} onChange={setOverall} rows={3} placeholder="یک توصیه روشن برای قدم بعدی" />
            </div>
          </Card>
          <div className="flex items-center justify-between gap-3 rounded-3xl bg-accent-700 p-4 text-white">
            <span className="flex flex-col">
              <span className="text-body-2-medium text-white/70">نمره رایتینگ</span>
              <span className="text-title-1-semibold tabular-nums">{formatBand(band)}</span>
            </span>
            <Button type="submit" leadingIcon={RiCheckLine} className="!bg-none !bg-saffron-400 !text-accent-900">ثبت نمره</Button>
          </div>
        </form>
      </div>
      <AlertDialog
        isOpen={confirm}
        onOpenChange={setConfirm}
        variant="default"
        icon={RiQuillPenLine}
        title={`ثبت رایتینگ ${formatBand(band)} برای ${student?.name ?? ''}؟`}
        description="پس از ثبت، نمره برای مدیر آزمون می‌رود تا با اسپیکینگ منتشر شود. تا پیش از انتشار می‌توانید آن را عوض کنید."
        confirmLabel="ثبت نمره"
        cancelLabel="بررسی دوباره"
        onConfirm={submit}
      />
    </>
  );
}

// ---------- speaking ----------
export function ExaminerSpeaking() {
  const { state, speaking } = useExaminer();
  const markNoShow = useApp((s) => s.speakingNoShow);
  const me = state.session?.userId ?? 'te1';
  const [absent, setAbsent] = useState<SpeakingItem | null>(null);
  const columns = useMemo<ColumnDef<SpeakingItem, unknown>[]>(() => [
    { id: 'at', header: 'ساعت', accessorFn: (x) => x.slot.at, cell: ({ row }) => <span className="whitespace-nowrap text-body-medium text-text-primary">{formatDateTime(row.original.slot.at)}</span> },
    { id: 'name', header: 'داوطلب', accessorFn: (x) => studentOf(state, x.booking.studentId)?.name ?? '', cell: ({ row }) => <span className="text-body-medium text-text-primary">{studentOf(state, row.original.booking.studentId)?.name}</span> },
    { id: 'mode', header: 'شیوه', accessorFn: (x) => x.booking.speakingMode ?? x.booking.delivery, cell: ({ row }) => <Chip variant="subtle" color={(row.original.booking.speakingMode ?? row.original.booking.delivery) === 'online' ? 'blue' : 'purple'}>{(row.original.booking.speakingMode ?? row.original.booking.delivery) === 'online' ? 'تصویری' : 'حضوری'}</Chip> },
    { id: 'module', header: 'ماژول', accessorFn: (x) => x.booking.module, cell: ({ row }) => <span className="latin text-body-medium text-text-secondary">{moduleTitle(row.original.booking.module)}</span> },
    {
      id: 'action', header: '', enableSorting: false,
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-2">
          {row.original.due ? <Button variant="ghost" size="small" leadingIcon={RiUserUnfollowLine} onClick={() => setAbsent(row.original)}>غایب</Button> : null}
          <ToButton to={`/examiner/speaking/${row.original.booking.id}`} size="small" variant={row.original.due ? 'primary' : 'secondary'}>{row.original.due ? 'نمره‌دهی' : 'سؤال‌ها'}</ToButton>
        </div>
      ),
    },
  ], [state]);
  return (
    <>
      <PageHead title="اسپیکینگ" description="نوبت‌های شما به ترتیب ساعت. نوبت‌هایی که وقتشان رسیده، رنگی‌اند. اگر داوطلب نیامد، غیبت را ثبت کنید." />
      <DataTable
        data={speaking}
        columns={columns}
        label="نوبت‌های اسپیکینگ"
        noun="نوبت"
        rowHeader="name"
        getRowId={(x) => x.booking.id}
        searchText={(x) => studentOf(state, x.booking.studentId)?.name ?? ''}
        searchPlaceholder="نام داوطلب"
        rowTone={(x) => (x.due ? 'attention' : undefined)}
        widths={{ at: 'w-[180px]', action: 'w-[200px]' }}
        empty={<span>نوبت اسپیکینگی ندارید.</span>}
        card={(x) => <ul><SpeakingRow item={x} /></ul>}
      />
      <AlertDialog
        isOpen={Boolean(absent)}
        onOpenChange={(open) => !open && setAbsent(null)}
        title={`غیبت ${absent ? studentOf(state, absent.booking.studentId)?.name : ''} ثبت شود؟`}
        description="نمره اسپیکینگ صفر در نظر گرفته می‌شود و نمره کلی با همین حساب می‌شود."
        confirmLabel="ثبت غیبت"
        cancelLabel="انصراف"
        onConfirm={() => { if (absent) { markNoShow(absent.booking.id, me); toast.info('غیبت ثبت شد'); } setAbsent(null); }}
      />
    </>
  );
}

const blankSpeaking = (): Scores<SpeakingCriterion> => ({ fc: 6, lr: 6, gra: 6, p: 6 });

export function ExaminerSpeakingGrade() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const state = useApp();
  const me = state.session?.userId ?? 'te1';
  const booking = state.bookings.find((b) => b.id === id);
  const save = useApp((s) => s.saveSpeakingGrade);
  const [scores, setScores] = useState(() => booking?.speaking?.scores ?? blankSpeaking());
  const [comment, setComment] = useState(booking?.speaking?.comment ?? '');
  if (!booking) return <Navigate to="/examiner/speaking" replace />;
  const session = sessionOf(state, booking);
  const slot = session?.slots.find((x) => x.id === booking.slotId);
  const test = testFor(booking, session);
  const student = studentOf(state, booking.studentId);
  const band = speakingBand(scores);
  const parts = [
    { id: 'p1', title: 'Part 1 · 4–5 min', items: test.speaking.p1 },
    { id: 'p2', title: 'Part 2 · 1 min prep, 2 min talk', items: [test.speaking.p2.topic, ...test.speaking.p2.bullets.map((b) => `• ${b}`), test.speaking.p2.closing] },
    { id: 'p3', title: 'Part 3 · 4–5 min', items: test.speaking.p3 },
  ];

  return (
    <>
      <PageHead
        eyebrow={<span>{slot ? formatDateTime(slot.at) : ''} · <span className="latin">{booking.code}</span></span>}
        title={`اسپیکینگ ${student?.name ?? ''}`}
        description="سؤال‌ها به ترتیب بخش‌ها. نمره هر معیار را از ۰ تا ۹ بدهید؛ نمره اسپیکینگ میانگین چهار معیار است."
        actions={<ToButton to="/examiner/speaking" variant="secondary" trailingIcon={RiArrowLeftLine}>بازگشت</ToButton>}
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(340px,1fr)]">
        <Card title="برگه ممتحن" description="سؤال‌ها را همان‌طور که نوشته شده بپرسید.">
          <ol className="flex flex-col gap-5">
            {parts.map((p) => (
              <li key={p.id} className="flex flex-col gap-2">
                <span className="latin text-body-semibold text-accent-600">{p.title}</span>
                <ul dir="ltr" className="exam-text flex flex-col gap-1.5 border-s-2 border-accent-100 ps-3 text-[15px] leading-7 text-text-primary">
                  {p.items.map((q, i) => <li key={i}>{q}</li>)}
                </ul>
              </li>
            ))}
          </ol>
        </Card>
        <form
          className="flex flex-col gap-5 xl:sticky xl:top-6"
          onSubmit={(e) => {
            e.preventDefault();
            save(booking.id, { scores, comment, examinerId: me, at: new Date().toISOString() });
            toast.success('نمره اسپیکینگ ثبت شد', { description: `${student?.name} · Speaking ${formatBand(band)}` });
            navigate('/examiner/speaking');
          }}
        >
          <Card>
            <div className="flex flex-col gap-6">
              <CriteriaFields criteria={SPEAKING_CRITERIA} value={scores} onChange={setScores} title="Speaking" />
              <Textarea className="ltr-fields" label="بازخورد (انگلیسی)" value={comment} onChange={setComment} rows={3} placeholder="Strengths and one thing to work on" />
            </div>
          </Card>
          <div className="flex items-center justify-between gap-3 rounded-3xl bg-accent-700 p-4 text-white">
            <span className="flex flex-col">
              <span className="text-body-2-medium text-white/70">نمره اسپیکینگ</span>
              <span className="text-title-1-semibold tabular-nums">{formatBand(band)}</span>
            </span>
            <Button type="submit" leadingIcon={RiCheckLine} className="!bg-none !bg-saffron-400 !text-accent-900">ثبت نمره</Button>
          </div>
        </form>
      </div>
      <p className="flex items-center gap-1.5 text-body-2-regular text-text-tertiary"><RiTimeLine className="size-4" aria-hidden /> زمان نوبت: {slot ? formatTime(slot.at) : '—'}</p>
    </>
  );
}
