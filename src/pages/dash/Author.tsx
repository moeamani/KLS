import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import {
  RiAddLine, RiArchiveLine, RiArrowGoBackLine, RiArrowLeftLine, RiBook2Line, RiCheckboxCircleLine, RiDeleteBin6Line, RiDraftLine, RiErrorWarningLine,
  RiFileCopyLine, RiHeadphoneLine, RiArticleLine, RiMicLine, RiQuillPenLine, RiSave3Line, RiSendPlaneLine, RiCalendarEventLine, RiQuestionLine,
} from '@remixicon/react';
import { toast } from 'sonner';
import { Badge, type BadgeVariant } from '@/components/shadcn/badge';
import { Button } from '@/components/shadcn/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger,
} from '@/components/shadcn/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/shadcn/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/shadcn/toggle-group';
import { BarChart } from '@/features/mock/ExamParts';
import { formatDateTime, longDate, relativeTime } from '@/lib/dates';
import { faNumber } from '@/lib/format';
import { QUESTION_TYPE_LABEL } from '@/lib/ielts';
import { DataTable, type ColumnDef } from '@/features/dash/DataTable';
import { ConfirmDialog, SelectField, SwitchField, TabCount, TextAreaField, TextField } from '@/features/dash/fields';
import { Card, Empty, IconTile, PageHead, StatCards, ToButton } from '@/features/dash/ui';
import { testGaps, useApp, useSessionUser } from '@/store/app';
import type { ListeningPart, MockModule, MockTest, Passage, Question, QuestionGroup, QuestionType } from '@/types';
import { cn as cx } from '@/lib/utils';

const STATUS: Record<MockTest['status'], { label: string; color: BadgeVariant }> = {
  published: { label: 'منتشرشده', color: 'success' },
  draft: { label: 'پیش‌نویس', color: 'warning' },
  retired: { label: 'بایگانی', color: 'secondary' },
};
const SECTIONS = ['Listening', 'Reading', 'Writing', 'Speaking'] as const;

const questionCount = (t: MockTest) =>
  [...t.listening, ...t.reading].reduce((n, p) => n + p.groups.reduce((m, g) => m + g.questions.length, 0), 0);
const moduleLabel = (m: MockModule) => (m === 'academic' ? 'Academic' : 'General Training');

/** Sessions that will run this test (not cancelled, not yet over). */
const upcomingUses = (sessions: ReturnType<typeof useApp.getState>['mockSessions'], id: string) =>
  sessions.filter((m) => !m.cancelled && Object.values(m.testIds).includes(id) && new Date(m.at).getTime() > Date.now() - 8 * 3600_000);

function StatusChip({ status }: { status: MockTest['status'] }) {
  return <Badge variant={STATUS[status].color}>{STATUS[status].label}</Badge>;
}

/** Four section pills: filled when the section is ready to publish. */
function Readiness({ test, className }: { test: MockTest; className?: string }) {
  const gaps = testGaps(test);
  return (
    <span className={cx('flex flex-wrap gap-1', className)}>
      {SECTIONS.map((s) => {
        const ok = !gaps.includes(s);
        return (
          <span key={s} className={cx('latin flex items-center gap-1 rounded-md px-1.5 py-0.5 text-caption-1-medium', ok ? 'bg-primary-soft text-primary-soft-foreground' : 'bg-subtle text-muted-foreground')}>
            {ok ? <RiCheckboxCircleLine className="size-3.5" aria-hidden /> : null}{s}
          </span>
        );
      })}
    </span>
  );
}

function NewTestButton({ variant = 'primary' }: { variant?: 'primary' | 'secondary' }) {
  const navigate = useNavigate();
  const createTest = useApp((s) => s.createTest);
  const me = useApp((s) => s.session?.userId ?? 'sf5');
  const make = (m: MockModule) => navigate(`/author/tests/${createTest(m, me)}`);
  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <Button variant={variant === 'primary' ? 'default' : 'outline'}><RiAddLine aria-hidden />آزمون تازه</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="text-caption-1-medium text-muted-foreground">ماژول</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={() => make('academic')}><span className="latin">Academic</span></DropdownMenuItem>
          <DropdownMenuItem onSelect={() => make('general')}><span className="latin">General Training</span></DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ---------- home ----------
export function AuthorHome() {
  const state = useApp();
  const me = useSessionUser();
  const tests = state.tests;
  const drafts = tests.filter((t) => t.status === 'draft');
  const live = tests.filter((t) => upcomingUses(state.mockSessions, t.id).length);
  return (
    <>
      <PageHead eyebrow={longDate()} title={me?.name ?? 'طراح آزمون'} description="آزمون‌ها را بنویسید، کامل کنید و منتشر کنید. فقط آزمون منتشرشده در جلسه‌ها استفاده می‌شود." actions={<NewTestButton />} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card title="ادامه کار" description="پیش‌نویس‌ها و بخش‌هایی که مانده" action={<ToButton variant="soft" size="sm" to="/author/tests">بانک آزمون<RiArrowLeftLine aria-hidden /></ToButton>} bodyClassName="px-2 pb-2 sm:px-3 sm:pb-3">
          {drafts.length ? (
            <ul className="flex flex-col">
              {drafts.map((t) => (
                <li key={t.id} className="flex flex-col gap-2 rounded-2xl px-2 py-2.5 hover:bg-subtle sm:flex-row sm:items-center sm:gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <IconTile icon={RiDraftLine} tone="saffron" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="latin truncate text-body-medium text-foreground">{t.title}</span>
                      <Readiness test={t} />
                    </div>
                  </div>
                  <ToButton size="sm" to={`/author/tests/${t.id}`} className="ms-[52px] self-start sm:ms-0 sm:self-auto">ادامه</ToButton>
                </li>
              ))}
            </ul>
          ) : <Empty icon={RiCheckboxCircleLine} title="پیش‌نویسی ندارید" body="همه آزمون‌ها کامل و منتشر شده‌اند." className="py-6" />}
        </Card>
        <Card title="در جلسه‌های پیش‌رو" description="این آزمون‌ها به‌زودی برگزار می‌شوند؛ تغییرشان را با احتیاط ذخیره کنید." bodyClassName="px-2 pb-2 sm:px-3 sm:pb-3">
          <ul className="flex flex-col">
            {state.mockSessions.filter((m) => !m.cancelled && new Date(m.at).getTime() > Date.now() - 8 * 3600_000).sort((a, b) => a.at.localeCompare(b.at)).slice(0, 5).map((m) => (
              <li key={m.id} className="flex items-center gap-3 rounded-2xl px-2 py-2.5">
                <IconTile icon={RiCalendarEventLine} tone="lilac" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-body-medium text-foreground">{m.title}</span>
                  <span className="truncate text-body-2-regular text-muted-foreground">{formatDateTime(m.at)}</span>
                </div>
                <span className="flex flex-col items-end gap-0.5">
                  {Object.values(m.testIds).map((id) => <span key={id} className="latin text-body-2-medium text-muted-foreground">{state.tests.find((t) => t.id === id)?.title.replace('Mock ', '') ?? id}</span>)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <StatCards
        stats={[
          { icon: RiBook2Line, label: 'منتشرشده', value: faNumber(tests.filter((t) => t.status === 'published').length), delta: 'آماده استفاده', deltaTone: 'success' },
          { icon: RiDraftLine, label: 'پیش‌نویس', value: faNumber(drafts.length), delta: drafts.length ? 'نیمه‌کاره' : 'هیچ', deltaTone: drafts.length ? 'danger' : 'neutral' },
          { icon: RiCalendarEventLine, label: 'در جلسه‌های پیش‌رو', value: faNumber(live.length), delta: 'آزمون', deltaTone: 'neutral' },
          { icon: RiQuestionLine, label: 'سؤال در بانک', value: faNumber(tests.reduce((n, t) => n + questionCount(t), 0)), delta: 'Listening و Reading', deltaTone: 'neutral' },
        ]}
      />
    </>
  );
}

// ---------- bank ----------
type StatusFilter = 'all' | MockTest['status'];
export function AuthorTests() {
  const state = useApp();
  const navigate = useNavigate();
  const duplicate = useApp((s) => s.duplicateTest);
  const me = state.session?.userId ?? 'sf5';
  const [filter, setFilter] = useState<StatusFilter>('all');
  const rows = state.tests.filter((t) => filter === 'all' || t.status === filter);

  const columns = useMemo<ColumnDef<MockTest, unknown>[]>(() => [
    { id: 'title', header: 'آزمون', accessorFn: (t) => t.title, cell: ({ row }) => <div className="flex min-w-0 flex-col gap-1"><span className="latin truncate text-body-medium text-foreground">{row.original.title}</span><Readiness test={row.original} /></div> },
    { id: 'module', header: 'ماژول', accessorFn: (t) => t.module, cell: ({ row }) => <span className="latin text-body-medium text-muted-foreground">{moduleLabel(row.original.module)}</span> },
    { id: 'status', header: 'وضعیت', accessorFn: (t) => t.status, cell: ({ row }) => <StatusChip status={row.original.status} /> },
    { id: 'questions', header: 'سؤال', accessorFn: questionCount, cell: ({ row }) => <span className="text-body-medium text-foreground tabular-nums">{faNumber(questionCount(row.original))}</span> },
    { id: 'uses', header: 'جلسه پیش‌رو', accessorFn: (t) => upcomingUses(state.mockSessions, t.id).length, cell: ({ row }) => <span className="text-body-medium text-foreground tabular-nums">{faNumber(upcomingUses(state.mockSessions, row.original.id).length)}</span> },
    { id: 'updated', header: 'آخرین تغییر', accessorFn: (t) => t.updatedAt, cell: ({ row }) => <span className="whitespace-nowrap text-body-medium text-muted-foreground">{relativeTime(row.original.updatedAt)}</span> },
    {
      id: 'actions', header: '', enableSorting: false,
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="icon-sm" aria-label={`کپی ${row.original.title}`} onClick={() => { const id = duplicate(row.original.id, me); toast.success('یک کپی پیش‌نویس ساخته شد'); navigate(`/author/tests/${id}`); }}><RiFileCopyLine aria-hidden /></Button>
          <ToButton variant="outline" size="sm" to={`/author/tests/${row.original.id}`}>ویرایش</ToButton>
        </div>
      ),
    },
  ], [state, duplicate, me, navigate]);

  return (
    <>
      <PageHead title="بانک آزمون" description="هر آزمون چهار بخش دارد. وقتی هر چهار بخش کامل شد، می‌توانید منتشرش کنید." actions={<NewTestButton />} />
      <DataTable
        data={rows}
        columns={columns}
        label="بانک آزمون"
        noun="آزمون"
        rowHeader="title"
        getRowId={(t) => t.id}
        searchText={(t) => t.title}
        searchPlaceholder="عنوان آزمون"
        widths={{ title: 'w-[30%]', actions: 'w-[150px]' }}
        minWidth="min-w-[900px]"
        filters={
          <ToggleGroup type="single" aria-label="وضعیت" value={filter} onValueChange={(k) => { if (k) setFilter(k as StatusFilter); }}>
            <ToggleGroupItem value="all">همه</ToggleGroupItem>
            <ToggleGroupItem value="published">منتشرشده</ToggleGroupItem>
            <ToggleGroupItem value="draft">پیش‌نویس</ToggleGroupItem>
            <ToggleGroupItem value="retired">بایگانی</ToggleGroupItem>
          </ToggleGroup>
        }
        card={(t) => (
          <div className="flex flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <span className="latin text-body-medium text-foreground">{t.title}</span>
              <StatusChip status={t.status} />
            </div>
            <Readiness test={t} />
            <div className="flex items-center justify-between gap-2">
              <span className="text-body-2-regular text-muted-foreground">{faNumber(questionCount(t))} سؤال · {relativeTime(t.updatedAt)}</span>
              <ToButton variant="outline" size="sm" to={`/author/tests/${t.id}`}>ویرایش</ToButton>
            </div>
          </div>
        )}
      />
    </>
  );
}

// ---------- editor ----------
const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const TYPES: QuestionType[] = ['gap', 'mcq', 'tfng', 'ynng', 'match'];
const FIXED_OPTIONS: Partial<Record<QuestionType, string[]>> = { tfng: ['TRUE', 'FALSE', 'NOT GIVEN'], ynng: ['YES', 'NO', 'NOT GIVEN'] };

/** Questions are numbered straight through a section, the way candidates see them. */
const renumber = <P extends { groups: QuestionGroup[] }>(parts: P[]): P[] => {
  let n = 0;
  return parts.map((p) => ({ ...p, groups: p.groups.map((g) => ({ ...g, questions: g.questions.map((q) => ({ ...q, n: ++n })) })) }));
};
const lines = (text: string) => text.split('\n').map((x) => x.trim()).filter(Boolean);

/** Keyed by id so moving to another test starts from that test's saved copy. */
export function AuthorEditor() {
  const { id = '' } = useParams();
  return <Editor key={id} id={id} />;
}

function Editor({ id }: { id: string }) {
  const saved = useApp((s) => s.tests.find((t) => t.id === id));
  const sessions = useApp((s) => s.mockSessions);
  const me = useApp((s) => s.session?.userId ?? 'sf5');
  const saveTest = useApp((s) => s.saveTest);
  const setStatus = useApp((s) => s.setTestStatus);
  const [draft, setDraft] = useState<MockTest | undefined>(saved);
  const [confirm, setConfirm] = useState<MockTest['status'] | null>(null);
  if (!saved || !draft) return <Navigate to="/author/tests" replace />;

  const dirty = JSON.stringify({ ...draft, updatedAt: '' }) !== JSON.stringify({ ...saved, updatedAt: '' });
  const gaps = testGaps(draft);
  const uses = upcomingUses(sessions, draft.id);
  const patch = (p: Partial<MockTest>) => setDraft({ ...draft, ...p });
  const save = () => { saveTest(draft, me); toast.success('ذخیره شد', { description: draft.title }); };
  const changeStatus = (status: MockTest['status']) => {
    if (dirty) saveTest(draft, me);
    const result = setStatus(draft.id, status, me);
    if (!result.ok) { toast.error('انجام نشد', { description: result.error }); return; }
    setDraft({ ...draft, status });
    toast.success(status === 'published' ? 'آزمون منتشر شد' : status === 'retired' ? 'آزمون بایگانی شد' : 'به پیش‌نویس برگشت');
  };

  return (
    <>
      <PageHead
        eyebrow={<span className="flex items-center gap-2"><span className="latin">{moduleLabel(draft.module)}</span><StatusChip status={draft.status} />{dirty ? <Badge variant="warning">ذخیره‌نشده</Badge> : null}</span>}
        title={<span className="latin">{draft.title || 'Untitled test'}</span>}
        description={uses.length ? `در ${faNumber(uses.length)} جلسه پیش‌رو استفاده می‌شود. تغییرها از جلسه بعدی اعمال می‌شود.` : 'هنوز در جلسه‌ای استفاده نشده است.'}
        actions={
          <>
            <ToButton variant="soft" to="/author/tests">بانک<RiArrowLeftLine aria-hidden /></ToButton>
            {draft.status === 'draft' ? (
              <Button variant="outline" disabled={gaps.length > 0} onClick={() => setConfirm('published')} title={gaps.length ? `کامل نیست: ${gaps.join('، ')}` : undefined}><RiSendPlaneLine aria-hidden />انتشار</Button>
            ) : draft.status === 'published' ? (
              <Button variant="outline" onClick={() => setConfirm('retired')}><RiArchiveLine aria-hidden />بایگانی</Button>
            ) : (
              <Button variant="outline" onClick={() => changeStatus('draft')}><RiArrowGoBackLine aria-hidden />بازگرداندن</Button>
            )}
            <Button disabled={!dirty} onClick={save}><RiSave3Line aria-hidden />ذخیره</Button>
          </>
        }
      />

      <Card>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <TextField className="ltr-fields" label="عنوان آزمون" value={draft.title} onChange={(v) => patch({ title: v })} />
          <div className="flex flex-col gap-1.5">
            <span className="text-body-2-medium text-muted-foreground">آمادگی برای انتشار</span>
            <Readiness test={draft} />
          </div>
        </div>
        {gaps.length ? (
          <p className="mt-3 text-body-2-regular text-muted-foreground"><RiErrorWarningLine className="me-1 inline size-4 align-[-3px] text-[color:var(--kl-saffron-500)]" aria-hidden />برای انتشار، این بخش‌ها را کامل کنید: <span className="latin inline-block">{gaps.join(' · ')}</span></p>
        ) : null}
      </Card>

      <Tabs defaultValue="listening" className="gap-4">
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <TabsList variant="line" aria-label="بخش‌های آزمون" className="w-full justify-start">
            <TabsTrigger value="listening" className="group/tab"><RiHeadphoneLine aria-hidden /><span className="latin">Listening</span><TabCount>{faNumber(draft.listening.length)}</TabCount></TabsTrigger>
            <TabsTrigger value="reading" className="group/tab"><RiArticleLine aria-hidden /><span className="latin">Reading</span><TabCount>{faNumber(draft.reading.length)}</TabCount></TabsTrigger>
            <TabsTrigger value="writing" className="group/tab"><RiQuillPenLine aria-hidden /><span className="latin">Writing</span></TabsTrigger>
            <TabsTrigger value="speaking" className="group/tab"><RiMicLine aria-hidden /><span className="latin">Speaking</span></TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="listening" className="flex flex-col gap-4">
          <PartsEditor
            kind="listening"
            parts={draft.listening}
            onChange={(listening) => patch({ listening: renumber(listening) })}
          />
        </TabsContent>
        <TabsContent value="reading" className="flex flex-col gap-4">
          <PartsEditor
            kind="reading"
            parts={draft.reading}
            onChange={(reading) => patch({ reading: renumber(reading) })}
          />
        </TabsContent>
        <TabsContent value="writing" className="flex flex-col gap-4">
          <Card title="Task 1" description={draft.module === 'general' ? 'نامه' : 'توصیف نمودار'}>
            <div className="ltr-fields flex flex-col gap-4">
              <TextAreaField label="صورت سؤال" value={draft.writing.t1.prompt} onChange={(v) => patch({ writing: { ...draft.writing, t1: { ...draft.writing.t1, prompt: v } } })} rows={6} maxRows={14} />
              <SwitchField checked={Boolean(draft.writing.t1.letter)} onCheckedChange={(on) => patch({ writing: { ...draft.writing, t1: { ...draft.writing.t1, letter: on || undefined } } })}>نامه (General Training)</SwitchField>
              {draft.writing.t1.chart ? (
                <div className="flex flex-col gap-2">
                  <span className="text-body-2-medium text-muted-foreground">نمودار همراه سؤال</span>
                  <div dir="ltr" className="rounded-2xl border border-border p-3"><BarChart spec={draft.writing.t1.chart} /></div>
                </div>
              ) : null}
            </div>
          </Card>
          <Card title="Task 2" description="مقاله">
            <div className="ltr-fields">
              <TextAreaField label="صورت سؤال" value={draft.writing.t2.prompt} onChange={(v) => patch({ writing: { ...draft.writing, t2: { prompt: v } } })} rows={6} maxRows={14} />
            </div>
          </Card>
        </TabsContent>
        <TabsContent value="speaking" className="flex flex-col gap-4">
          <Card title="Part 1" description="سؤال‌های آشنایی؛ هر سؤال در یک خط">
            <div className="ltr-fields"><LinesField label="سؤال‌ها" value={draft.speaking.p1} onChange={(p1) => patch({ speaking: { ...draft.speaking, p1 } })} /></div>
          </Card>
          <Card title="Part 2" description="کارت موضوع">
            <div className="ltr-fields flex flex-col gap-4">
              <TextField label="موضوع" value={draft.speaking.p2.topic} onChange={(topic) => patch({ speaking: { ...draft.speaking, p2: { ...draft.speaking.p2, topic } } })} placeholder="Describe a…" />
              <LinesField label="نکته‌های کارت (هر خط یکی)" value={draft.speaking.p2.bullets} onChange={(bullets) => patch({ speaking: { ...draft.speaking, p2: { ...draft.speaking.p2, bullets } } })} />
              <TextField label="جمله پایانی" value={draft.speaking.p2.closing} onChange={(closing) => patch({ speaking: { ...draft.speaking, p2: { ...draft.speaking.p2, closing } } })} placeholder="and explain why…" />
            </div>
          </Card>
          <Card title="Part 3" description="بحث؛ هر سؤال در یک خط">
            <div className="ltr-fields"><LinesField label="سؤال‌ها" value={draft.speaking.p3} onChange={(p3) => patch({ speaking: { ...draft.speaking, p3 } })} /></div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save stays reachable on long forms */}
      {dirty ? (
        <div className="sticky bottom-4 z-20 flex items-center justify-between gap-3 flex-wrap rounded-[22px] border border-border bg-card p-3 ps-5 text-foreground shadow-pop">
          <span className="text-body-medium">تغییرهای ذخیره‌نشده دارید.</span>
          <span className="flex gap-2">
            <Button variant="soft" size="sm" onClick={() => setDraft(saved)}>لغو تغییرها</Button>
            <Button size="sm" onClick={save}><RiSave3Line aria-hidden />ذخیره</Button>
          </span>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => !open && setConfirm(null)}
        variant={confirm === 'retired' ? 'danger' : 'default'}
        icon={confirm === 'retired' ? RiArchiveLine : RiSendPlaneLine}
        title={confirm === 'published' ? 'آزمون منتشر شود؟' : 'آزمون بایگانی شود؟'}
        description={confirm === 'published' ? 'آزمون منتشرشده را مدیر آزمون می‌تواند برای جلسه‌ها انتخاب کند.' : 'آزمون بایگانی‌شده دیگر برای جلسه‌های تازه انتخاب نمی‌شود. کارنامه‌های قبلی سر جایشان می‌مانند.'}
        confirmLabel={confirm === 'published' ? 'انتشار' : 'بایگانی'}
        cancelLabel="انصراف"
        onConfirm={() => { if (confirm) changeStatus(confirm); setConfirm(null); }}
      />
    </>
  );
}

function LinesField({ label, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState(value.join('\n'));
  return <TextAreaField label={label} value={text} onChange={(v) => { setText(v); onChange(lines(v)); }} rows={4} maxRows={12} />;
}

type AnyPart = ListeningPart | Passage;

function PartsEditor<P extends AnyPart>({ kind, parts, onChange }: { kind: 'listening' | 'reading'; parts: P[]; onChange: (parts: P[]) => void }) {
  const [remove, setRemove] = useState<number | null>(null);
  const label = kind === 'listening' ? 'Part' : 'Passage';
  const add = () => {
    const blank = kind === 'listening'
      ? ({ id: newId('lp'), title: `Part ${parts.length + 1}`, context: '', script: '', groups: [] } satisfies ListeningPart)
      : ({ id: newId('rp'), title: '', text: '', groups: [] } satisfies Passage);
    onChange([...parts, blank as unknown as P]);
  };
  const setPart = (i: number, p: P) => onChange(parts.map((x, j) => (j === i ? p : x)));

  return (
    <>
      {parts.length === 0 ? (
        <Card><Empty icon={kind === 'listening' ? RiHeadphoneLine : RiArticleLine} title={`هنوز ${label} ندارد`} body={kind === 'listening' ? 'آزمون استاندارد چهار پارت دارد. با پارت اول شروع کنید.' : 'آزمون استاندارد سه متن دارد.'} action={<Button onClick={add}><RiAddLine aria-hidden />{`افزودن ${label}`}</Button>} /></Card>
      ) : null}
      {parts.map((part, i) => (
        <Card
          key={part.id}
          title={<span className="latin">{label} {i + 1}</span>}
          description={`${faNumber(part.groups.reduce((n, g) => n + g.questions.length, 0))} سؤال`}
          action={<Button variant="ghost" size="icon-sm" aria-label={`حذف ${label} ${i + 1}`} onClick={() => setRemove(i)}><RiDeleteBin6Line aria-hidden /></Button>}
        >
          <div className="ltr-fields flex flex-col gap-4">
            {'script' in part ? (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <TextField label="عنوان" value={part.title} onChange={(title) => setPart(i, { ...part, title })} />
                  <TextField label="موقعیت (به داوطلب نشان داده می‌شود)" value={part.context} onChange={(context) => setPart(i, { ...part, context })} placeholder="A man phones a community centre…" />
                </div>
                <TextAreaField label="متن فایل صوتی" hint="صدا از روی همین متن ساخته یا ضبط می‌شود." value={part.script} onChange={(script) => setPart(i, { ...part, script })} rows={5} maxRows={14} />
              </>
            ) : (
              <>
                <TextField label="عنوان متن" value={part.title} onChange={(title) => setPart(i, { ...part, title })} />
                <TextAreaField label="متن" hint="پاراگراف‌ها را با یک خط خالی جدا کنید." value={part.text} onChange={(text) => setPart(i, { ...part, text })} rows={8} maxRows={20} />
              </>
            )}
            <GroupsEditor groups={part.groups} prefix={kind === 'listening' ? 'L' : 'R'} onChange={(groups) => setPart(i, { ...part, groups })} />
          </div>
        </Card>
      ))}
      {parts.length ? <Button variant="outline" onClick={add} className="self-start"><RiAddLine aria-hidden />{`افزودن ${label}`}</Button> : null}
      <ConfirmDialog
        open={remove !== null}
        onOpenChange={(open) => !open && setRemove(null)}
        title={`${label} ${remove != null ? remove + 1 : ''} حذف شود؟`}
        description="متن و همه سؤال‌های آن حذف می‌شود. پیش از ذخیره می‌توانید با «لغو تغییرها» برگردانید."
        confirmLabel="حذف"
        cancelLabel="انصراف"
        onConfirm={() => { if (remove != null) onChange(parts.filter((_, j) => j !== remove)); setRemove(null); }}
      />
    </>
  );
}

function GroupsEditor({ groups, prefix, onChange }: { groups: QuestionGroup[]; prefix: string; onChange: (g: QuestionGroup[]) => void }) {
  const setGroup = (i: number, g: QuestionGroup) => onChange(groups.map((x, j) => (j === i ? g : x)));
  const addGroup = () => onChange([...groups, { instructions: '', questions: [] }]);
  return (
    <div className="flex flex-col gap-3">
      <span className="text-body-semibold text-foreground">گروه‌های سؤال</span>
      {groups.map((g, gi) => (
        <div key={gi} className="flex flex-col gap-3 rounded-2xl bg-subtle p-3">
          <div className="flex items-end gap-2">
            <TextField className="min-w-0 flex-1" label={`دستور گروه ${faNumber(gi + 1)}`} value={g.instructions} onChange={(instructions) => setGroup(gi, { ...g, instructions })} placeholder="Choose the correct letter, A, B or C." />
            <Button variant="ghost" size="icon-sm" aria-label={`حذف گروه ${gi + 1}`} onClick={() => onChange(groups.filter((_, j) => j !== gi))} className="mb-0.5"><RiDeleteBin6Line aria-hidden /></Button>
          </div>
          {g.questions.some((q) => q.type === 'match') ? (
            <LinesField label="گزینه‌های تطبیق (هر خط یکی، با حرف شروع شود)" value={g.matchOptions ?? []} onChange={(matchOptions) => setGroup(gi, { ...g, matchOptions })} />
          ) : null}
          <ul className="flex flex-col gap-2">
            {g.questions.map((q, qi) => (
              <QuestionRow
                key={q.id}
                q={q}
                onChange={(next) => setGroup(gi, { ...g, questions: g.questions.map((x, j) => (j === qi ? next : x)) })}
                onRemove={() => setGroup(gi, { ...g, questions: g.questions.filter((_, j) => j !== qi) })}
              />
            ))}
          </ul>
          <Button variant="soft" size="sm"
           
           
           
            className="self-start"
            onClick={() => {
              const last = g.questions[g.questions.length - 1];
              const type = last?.type ?? 'gap';
              setGroup(gi, { ...g, questions: [...g.questions, { id: newId(prefix), n: 0, type, prompt: '', answer: [], options: type === 'mcq' ? ['', '', ''] : undefined }] });
            }}><RiAddLine aria-hidden />
            سؤال تازه
          </Button>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={addGroup} className="self-start"><RiAddLine aria-hidden />گروه تازه</Button>
    </div>
  );
}

function QuestionRow({ q, onChange, onRemove }: { q: Question; onChange: (q: Question) => void; onRemove: () => void }) {
  const fixed = FIXED_OPTIONS[q.type];
  return (
    <li className="flex flex-col gap-2 rounded-xl bg-card p-2.5 shadow-card">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-2 md:grid-cols-[auto_150px_minmax(0,2fr)_minmax(0,1fr)_auto]">
        <span className="grid h-9 min-w-9 place-items-center rounded-2lg bg-primary-soft px-2 text-body-semibold text-primary-soft-foreground tabular-nums">{faNumber(q.n)}</span>
        <SelectField
          aria-label="نوع سؤال"
          value={q.type}
          onValueChange={(k) => { const type = k as QuestionType; onChange({ ...q, type, options: type === 'mcq' ? q.options ?? ['', '', ''] : undefined, answer: FIXED_OPTIONS[type] ? [] : q.answer }); }}
          options={TYPES.map((t) => ({ value: t, label: QUESTION_TYPE_LABEL[t] }))}
          triggerClassName="w-full"
          contentClassName="min-w-48"
        />
        <Button variant="ghost" size="icon-sm" aria-label={`حذف سؤال ${q.n}`} onClick={onRemove} className="mb-0.5 md:order-last"><RiDeleteBin6Line aria-hidden /></Button>
        <TextField aria-label="صورت سؤال" className="col-span-3 md:col-span-1" value={q.prompt} onChange={(prompt) => onChange({ ...q, prompt })} placeholder={q.type === 'gap' ? 'Surname: ________' : 'Question'} />
        {fixed ? (
          <SelectField
            aria-label="پاسخ"
            value={q.answer[0] ?? null}
            onValueChange={(k) => onChange({ ...q, answer: [k] })}
            options={fixed.map((o) => ({ value: o, label: <span className="latin">{o}</span>, text: o }))}
            placeholder="پاسخ"
            className="col-span-3 md:col-span-1"
            triggerClassName="w-full"
          />
        ) : (
          <TextField aria-label="پاسخ درست" className="col-span-3 md:col-span-1" value={q.answer.join(' / ')} onChange={(v) => onChange({ ...q, answer: v.split('/').map((x) => x.trim()).filter(Boolean) })} placeholder={q.type === 'gap' ? 'Hartley / hartley' : 'A'} />
        )}
      </div>
      {q.type === 'mcq' ? (
        <div className="grid gap-2 md:grid-cols-3">
          {(q.options ?? []).map((o, i) => (
            <TextField key={i} aria-label={`گزینه ${String.fromCharCode(65 + i)}`} leading={<span className="latin ps-3 text-body-medium text-muted-foreground">{String.fromCharCode(65 + i)}</span>} value={o} onChange={(v) => onChange({ ...q, options: (q.options ?? []).map((x, j) => (j === i ? v : x)) })} />
          ))}
        </div>
      ) : null}
    </li>
  );
}
