import { useMemo, useState } from 'react';
import { RiAwardLine, RiCalendarEventLine, RiComputerLine, RiArrowLeftLine, RiBuildingLine, RiTicket2Line, RiTimeLine, RiAddLine } from '@remixicon/react';
import { Badge } from '@/components/shadcn/badge';
import { ToggleGroup, ToggleGroupItem } from '@/components/shadcn/toggle-group';
import { SKILL_LABEL } from '@/data/examTypes';
import { bookingStatus } from '@/data/status';
import { formatDateTime, formatDay, longDate, relativeDay } from '@/lib/dates';
import { cefrOf, bandLabel, formatBand } from '@/lib/ielts';
import { BandTrendCard, SkillBars } from '@/features/dash/charts';
import {
  bandHistory, bookingAction, kindTitle, moduleTitle, myBookings, nextBooking, sessionOf, skillsOf, slotOf,
} from '@/features/dash/data';
import { DataTable, type ColumnDef } from '@/features/dash/DataTable';
import { Card, Empty, IconTile, PageHead, StatusChip, ToButton } from '@/features/dash/ui';
import { useApp } from '@/store/app';
import type { MockBooking } from '@/types';

const useMe = () => {
  const state = useApp();
  const id = state.session?.userId ?? 'st1';
  return { state, id, student: state.students.find((s) => s.id === id) };
};

function SkillChips({ booking }: { booking: MockBooking }) {
  if (skillsOf(booking).length === 4) return <Badge variant="outline">هر چهار مهارت</Badge>;
  return (
    <span className="flex flex-wrap gap-1">
      {skillsOf(booking).map((k) => <Badge key={k} variant="outline" className="latin">{SKILL_LABEL[k]}</Badge>)}
    </span>
  );
}

// ---------- home ----------
export function CandidateHome() {
  const { state, id, student } = useMe();
  const next = nextBooking(state, id);
  const history = useMemo(() => bandHistory(state, id), [state, id]);
  const latest = history[history.length - 1];
  const bookings = myBookings(state, id);
  const recent = [...bookings].reverse().slice(0, 4);
  const waiting = bookings.filter((b) => b.status === 'awaiting_grading' || b.status === 'graded');

  return (
    <>
      <PageHead
        eyebrow={longDate()}
        title={student ? `سلام، ${student.name}` : 'پنل داوطلب'}
        actions={<ToButton to="/exam"><RiAddLine aria-hidden />رزرو آزمون تازه</ToButton>}
      />

      {waiting.length > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-[color:var(--kl-blue-100)] bg-primary-soft p-4 text-body-medium text-[color:var(--kl-blue-900)]">
          <RiTimeLine className="size-5 shrink-0 text-primary-soft-foreground" aria-hidden />
          <span>{waiting.length.toLocaleString('fa-IR')} آزمون در انتظار اعلام نتیجه است. پس از تکمیل تصحیح، همه نمره‌ها با هم منتشر می‌شوند.</span>
        </div>
      )}

      {next ? <NextExam booking={next} /> : (
        <Card>
          <Empty icon={RiTicket2Line} title="آزمون پیش‌رویی ندارید" body="یک ماک کامل یا تک‌مهارت رزرو کنید؛ آزمون آنلاین همین حالا هم شروع می‌شود." action={<ToButton to="/exam">انتخاب آزمون</ToButton>} />
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        {history.some((p) => p.overall != null) && <BandTrendCard points={history} />}
        <Card
          title="آخرین کارنامه"
          description={latest ? `${latest.title} · ${formatDay(latest.at)}` : undefined}
          action={latest ? <ToButton variant="outline" size="sm" to={`/exam/${latest.id}/result`}>کارنامه کامل<RiArrowLeftLine aria-hidden /></ToButton> : undefined}
        >
          {latest ? (
            <div className="flex flex-col gap-4">
              {latest.overall != null && <div className="flex items-end gap-3">
                <span className="text-display-3-semibold text-foreground tabular-nums">{formatBand(latest.overall)}</span>
                <span className="flex flex-col pb-1.5">
                  <span className="text-body-medium text-foreground">{latest.overall != null ? bandLabel(latest.overall) : ''}</span>
                  <span className="latin text-body-2-medium text-muted-foreground">CEFR {latest.overall != null ? cefrOf(latest.overall) : '—'}</span>
                </span>
              </div>}
              <SkillBars point={latest} />
            </div>
          ) : <Empty icon={RiAwardLine} title="هنوز کارنامه‌ای ندارید" body="کارنامه پس از تصحیح رایتینگ و اسپیکینگ اینجا می‌آید." className="py-6" />}
        </Card>
      </div>

      <Card title="آزمون‌های اخیر" action={<ToButton variant="soft" size="sm" to="/me/exams">همه<RiArrowLeftLine aria-hidden /></ToButton>} bodyClassName="px-2 pb-2 sm:px-3 sm:pb-3">
        <ul className="flex flex-col">
          {recent.map((b) => {
            const session = sessionOf(state, b);
            const action = bookingAction(state, b);
            return (
              <li key={b.id} className="flex flex-col gap-2 rounded-2xl px-2 py-2.5 hover:bg-subtle sm:flex-row sm:items-center sm:gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <IconTile icon={b.delivery === 'online' ? RiComputerLine : RiBuildingLine} tone={bookingStatus(b) === 'released' ? 'lilac' : 'blue'} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-body-medium text-foreground">{session?.title ?? kindTitle(b)}</span>
                    <span className="truncate text-body-2-regular text-muted-foreground">{session ? formatDateTime(session.at) : ''} · <span className="latin">{moduleTitle(b.module)}</span></span>
                  </div>
                </div>
                <div className="flex items-center gap-2 ps-[52px] sm:ps-0">
                  <StatusChip booking={b} audience="student" />
                  {action.to ? <ToButton variant="outline" size="sm" to={action.to} className="ms-auto sm:ms-0">{action.label}</ToButton> : null}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}

/** Next session and its available actions. */
function NextExam({ booking }: { booking: MockBooking }) {
  const state = useApp();
  const session = sessionOf(state, booking);
  const slot = slotOf(state, booking);
  const action = bookingAction(state, booking);
  const examiner = state.teachers.find((t) => t.id === slot?.examinerId);
  if (!session) return null;
  const live = action.kind === 'start' || action.kind === 'resume';
  return (
    <section className="rounded-3xl border border-[color:var(--kl-blue-100)] bg-primary-soft p-5 sm:p-6">
      <div className="relative flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="flex min-w-0 flex-col gap-3">
          <span className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 text-body-medium text-primary-soft-foreground">
              <span className="size-2 rounded-full bg-[color:var(--kl-blue-700)] ring-4 ring-[color:var(--kl-blue-100)]" aria-hidden />
              {live ? 'آماده شروع' : relativeDay(session.at)}
            </span>
            <span className="text-body-2-medium text-muted-foreground">آزمون بعدی · کد <span className="latin">{booking.code}</span></span>
          </span>
          <h2 className="text-title-1-semibold">{session.title}</h2>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-body-medium text-muted-foreground">
            <span className="flex items-center gap-1.5"><RiCalendarEventLine className="size-4 text-muted-foreground" aria-hidden />{formatDateTime(session.at)}</span>
            <span className="flex items-center gap-1.5">{booking.delivery === 'online' ? <RiComputerLine className="size-4 text-muted-foreground" aria-hidden /> : <RiBuildingLine className="size-4 text-muted-foreground" aria-hidden />}{booking.delivery === 'online' ? 'آنلاین در همین سایت' : 'حضوری در مؤسسه'}</span>
            {slot ? <span className="flex items-center gap-1.5"><RiTimeLine className="size-4 text-muted-foreground" aria-hidden />Speaking {formatDateTime(slot.at)}{examiner ? ` · ${examiner.name}` : ''}</span> : null}
          </div>
          <span className="flex flex-wrap gap-1">
            {skillsOf(booking).map((skill) => <Badge key={skill} variant="secondary" className="latin">{SKILL_LABEL[skill]}</Badge>)}
          </span>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {action.to ? (
            <ToButton to={action.to}>{live ? <RiTicket2Line aria-hidden /> : null}{action.label}</ToButton>
          ) : null}
          {action.kind !== 'pass' ? <ToButton variant="outline" to={`/exam/${booking.id}/pass`}>کارت ورود</ToButton> : null}
        </div>
      </div>
    </section>
  );
}

// ---------- my exams ----------
type Scope = 'all' | 'upcoming' | 'past';
const isUpcoming = (b: MockBooking) => ['held', 'confirmed', 'in_progress'].includes(bookingStatus(b));

export function CandidateExams() {
  const { state, id } = useMe();
  const [scope, setScope] = useState<Scope>('all');
  const all = myBookings(state, id);
  const rows = all.filter((b) => (scope === 'all' ? true : scope === 'upcoming' ? isUpcoming(b) : !isUpcoming(b)));

  const columns = useMemo<ColumnDef<MockBooking, unknown>[]>(() => [
    {
      id: 'title', header: 'آزمون', accessorFn: (b) => sessionOf(state, b)?.title ?? '',
      cell: ({ row }) => (
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-body-medium text-foreground">{sessionOf(state, row.original)?.title}</span>
          <span className="text-body-2-regular text-muted-foreground">{kindTitle(row.original)} · <span className="latin">{row.original.code}</span></span>
        </div>
      ),
    },
    { id: 'at', header: 'تاریخ', accessorFn: (b) => sessionOf(state, b)?.at ?? '', cell: ({ row }) => <span className="whitespace-nowrap text-body-medium text-foreground">{formatDateTime(sessionOf(state, row.original)?.at ?? row.original.createdAt)}</span> },
    { id: 'skills', header: 'مهارت‌ها', enableSorting: false, cell: ({ row }) => <SkillChips booking={row.original} /> },
    { id: 'status', header: 'وضعیت', accessorFn: (b) => bookingStatus(b), cell: ({ row }) => <StatusChip booking={row.original} audience="student" /> },
    {
      id: 'action', header: '', enableSorting: false,
      cell: ({ row }) => { const a = bookingAction(state, row.original); return a.to ? <ToButton variant={a.kind === 'start' || a.kind === 'resume' ? 'default' : 'outline'} size="sm" to={a.to}>{a.label}</ToButton> : null; },
    },
  ], [state]);

  return (
    <>
      <PageHead title="آزمون‌های من" description="همه رزروها، از آزمون امروز تا کارنامه‌های قبلی. آزمون آنلاین از همین‌جا شروع می‌شود." actions={<ToButton to="/exam"><RiAddLine aria-hidden />رزرو آزمون تازه</ToButton>} />
      <DataTable
        data={rows}
        columns={columns}
        label="آزمون‌های من"
        noun="آزمون"
        rowHeader="title"
        getRowId={(b) => b.id}
        widths={{ title: 'w-[30%]', at: 'w-[20%]', status: 'w-[16%]', action: 'w-[140px]' }}
        filters={
          <ToggleGroup type="single" aria-label="بازه" value={scope} onValueChange={(k) => { if (k) setScope(k as Scope); }}>
            <ToggleGroupItem value="all">همه</ToggleGroupItem>
            <ToggleGroupItem value="upcoming">پیش‌رو</ToggleGroupItem>
            <ToggleGroupItem value="past">گذشته</ToggleGroupItem>
          </ToggleGroup>
        }
        rowTone={(b) => (['start', 'resume'].includes(bookingAction(state, b).kind) ? 'attention' : undefined)}
        empty={<span>در این بازه آزمونی ندارید.</span>}
        card={(b) => {
          const session = sessionOf(state, b);
          const a = bookingAction(state, b);
          return (
            <div className="flex flex-col gap-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col">
                  <span className="text-body-medium text-foreground">{session?.title}</span>
                  <span className="text-body-2-regular text-muted-foreground">{session ? formatDateTime(session.at) : ''}</span>
                </div>
                <StatusChip booking={b} audience="student" />
              </div>
              <SkillChips booking={b} />
              {a.to ? <ToButton variant={a.kind === 'start' || a.kind === 'resume' ? 'default' : 'outline'} size="sm" to={a.to} className="self-start">{a.label}</ToButton> : null}
            </div>
          );
        }}
      />
    </>
  );
}

// ---------- results ----------
export function CandidateResults() {
  const { state, id } = useMe();
  const history = useMemo(() => bandHistory(state, id), [state, id]);
  const waiting = myBookings(state, id).filter((b) => ['awaiting_grading', 'graded'].includes(bookingStatus(b)));

  return (
    <>
      <PageHead title="کارنامه‌ها" description="نمره هر مهارت و نمره کلی هر آزمون. کارنامه کامل پاسخ‌ها و بازخورد ممتحن را هم دارد." />
      {waiting.length ? (
        <Card className="border-[color:var(--kl-saffron-200)] bg-[color:var(--kl-saffron-50)]">
          <p className="text-body-medium text-foreground">{waiting.length.toLocaleString('fa-IR')} آزمون در انتظار اعلام نتیجه است. نمره‌ها و پاسخ‌نامه پس از تکمیل تصحیح یکجا منتشر می‌شوند.</p>
        </Card>
      ) : null}
      {history.filter((p) => p.overall != null).length > 1 ? <BandTrendCard points={history} /> : null}
      {history.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[...history].reverse().map((p) => (
            <Card key={p.id} title={p.title} description={formatDay(p.at)} action={<ToButton variant="outline" size="sm" to={`/exam/${p.id}/result`}>کارنامه کامل</ToButton>}>
              <div className="flex items-center gap-5">
                {p.overall != null && <div className="flex shrink-0 flex-col items-center rounded-2xl bg-primary-soft px-4 py-3">
                  <span className="text-display-4-semibold text-primary-soft-foreground tabular-nums">{formatBand(p.overall)}</span>
                  <span className="latin text-caption-1-medium text-muted-foreground">Overall</span>
                </div>}
                <SkillBars point={p} className="min-w-0 flex-1 !gap-2" />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card><Empty icon={RiAwardLine} title="هنوز کارنامه‌ای منتشر نشده" body="پس از اولین آزمون، کارنامه اینجا می‌آید." action={<ToButton to="/exam">رزرو آزمون</ToButton>} /></Card>
      )}
    </>
  );
}
