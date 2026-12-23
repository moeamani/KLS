import { useMemo, useState } from 'react';
import { RiAwardLine, RiCalendarEventLine, RiComputerLine, RiArrowLeftLine, RiBuildingLine, RiTicket2Line, RiTimeLine, RiAddLine } from '@remixicon/react';
import { Chip } from '@/components/base/badges/chip';
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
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
import { cx } from '@/utils/cx';

const useMe = () => {
  const state = useApp();
  const id = state.session?.userId ?? 'st1';
  return { state, id, student: state.students.find((s) => s.id === id) };
};

function SkillChips({ booking }: { booking: MockBooking }) {
  if (skillsOf(booking).length === 4) return <Chip variant="caption" color="soft">هر چهار مهارت</Chip>;
  return (
    <span className="flex flex-wrap gap-1">
      {skillsOf(booking).map((k) => <Chip key={k} variant="caption" color="soft" className="latin">{SKILL_LABEL[k]}</Chip>)}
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
  const recent = bookings.slice(0, 4);
  const waiting = bookings.filter((b) => b.status === 'awaiting_grading' || b.status === 'graded');

  return (
    <>
      <PageHead
        eyebrow={longDate()}
        title={student ? `سلام، ${student.name}` : 'پنل داوطلب'}
        actions={<ToButton to="/exam" leadingIcon={RiAddLine}>رزرو آزمون تازه</ToButton>}
      />

      {waiting.length > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-orange-100 bg-orange-50 p-4 text-body-medium text-orange-950">
          <RiTimeLine className="size-5 shrink-0 text-orange-600" aria-hidden />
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
          action={latest ? <ToButton to={`/exam/${latest.id}/result`} variant="secondary" size="small" trailingIcon={RiArrowLeftLine}>کارنامه کامل</ToButton> : undefined}
        >
          {latest ? (
            <div className="flex flex-col gap-4">
              {latest.overall != null && <div className="flex items-end gap-3">
                <span className="text-display-3-semibold text-text-primary tabular-nums">{formatBand(latest.overall)}</span>
                <span className="flex flex-col pb-1.5">
                  <span className="text-body-medium text-text-primary">{latest.overall != null ? bandLabel(latest.overall) : ''}</span>
                  <span className="latin text-body-2-medium text-text-tertiary">CEFR {latest.overall != null ? cefrOf(latest.overall) : '—'}</span>
                </span>
              </div>}
              <SkillBars point={latest} />
            </div>
          ) : <Empty icon={RiAwardLine} title="هنوز کارنامه‌ای ندارید" body="کارنامه پس از تصحیح رایتینگ و اسپیکینگ اینجا می‌آید." className="py-6" />}
        </Card>
      </div>

      <Card title="آزمون‌های اخیر" action={<ToButton to="/me/exams" variant="ghost" size="small" trailingIcon={RiArrowLeftLine}>همه</ToButton>} bodyClassName="px-2 pb-2 sm:px-3 sm:pb-3">
        <ul className="flex flex-col">
          {recent.map((b) => {
            const session = sessionOf(state, b);
            const action = bookingAction(state, b);
            return (
              <li key={b.id} className="flex flex-col gap-2 rounded-2xl px-2 py-2.5 hover:bg-background-secondary-default sm:flex-row sm:items-center sm:gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <IconTile icon={b.delivery === 'online' ? RiComputerLine : RiBuildingLine} tone={bookingStatus(b) === 'released' ? 'lilac' : 'blue'} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-body-medium text-text-primary">{session?.title ?? kindTitle(b)}</span>
                    <span className="truncate text-body-2-regular text-text-tertiary">{session ? formatDateTime(session.at) : ''} · <span className="latin">{moduleTitle(b.module)}</span></span>
                  </div>
                </div>
                <div className="flex items-center gap-2 ps-[52px] sm:ps-0">
                  <StatusChip booking={b} audience="student" />
                  {action.to ? <ToButton to={action.to} variant="secondary" size="small" className="ms-auto sm:ms-0">{action.label}</ToButton> : null}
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
    <section className="rounded-[22px] border border-border-button-default bg-white p-5 shadow-[0_2px_4px_rgb(14_27_45/0.025)] sm:p-6">
      <div className="relative flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="flex min-w-0 flex-col gap-3">
          <span className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2.5 ps-1 text-body-medium text-orange-700">
              <span className="size-2 rounded-full bg-orange-500 ring-4 ring-orange-100" aria-hidden />
              {live ? 'آماده شروع' : relativeDay(session.at)}
            </span>
            <span className="text-body-2-medium text-text-tertiary">آزمون بعدی · کد <span className="latin">{booking.code}</span></span>
          </span>
          <h2 className="text-title-1-semibold">{session.title}</h2>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-body-medium text-text-secondary">
            <span className="flex items-center gap-1.5"><RiCalendarEventLine className="size-4 text-foreground-icon-secondary" aria-hidden />{formatDateTime(session.at)}</span>
            <span className="flex items-center gap-1.5">{booking.delivery === 'online' ? <RiComputerLine className="size-4 text-foreground-icon-secondary" aria-hidden /> : <RiBuildingLine className="size-4 text-foreground-icon-secondary" aria-hidden />}{booking.delivery === 'online' ? 'آنلاین در همین سایت' : 'حضوری در مؤسسه'}</span>
            {slot ? <span className="flex items-center gap-1.5"><RiTimeLine className="size-4 text-foreground-icon-secondary" aria-hidden />Speaking {formatDateTime(slot.at)}{examiner ? ` · ${examiner.name}` : ''}</span> : null}
          </div>
          <span className="flex flex-wrap gap-1">
            {skillsOf(booking).map((k) => <span key={k} className={cx('latin rounded-lg px-2.5 py-1 text-body-2-medium', {
              listening: 'bg-blue-50 text-blue-700', reading: 'bg-teal-50 text-teal-800',
              writing: 'bg-orange-50 text-orange-800', speaking: 'bg-pink-50 text-pink-800',
            }[k])}>{SKILL_LABEL[k]}</span>)}
          </span>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {action.to ? (
            <ToButton to={action.to} leadingIcon={live ? RiTicket2Line : undefined}>{action.label}</ToButton>
          ) : null}
          {action.kind !== 'pass' ? <ToButton to={`/exam/${booking.id}/pass`} variant="secondary">کارت ورود</ToButton> : null}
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
          <span className="truncate text-body-medium text-text-primary">{sessionOf(state, row.original)?.title}</span>
          <span className="text-body-2-regular text-text-tertiary">{kindTitle(row.original)} · <span className="latin">{row.original.code}</span></span>
        </div>
      ),
    },
    { id: 'at', header: 'تاریخ', accessorFn: (b) => sessionOf(state, b)?.at ?? '', cell: ({ row }) => <span className="whitespace-nowrap text-body-medium text-text-primary">{formatDateTime(sessionOf(state, row.original)?.at ?? row.original.createdAt)}</span> },
    { id: 'skills', header: 'مهارت‌ها', enableSorting: false, cell: ({ row }) => <SkillChips booking={row.original} /> },
    { id: 'status', header: 'وضعیت', accessorFn: (b) => bookingStatus(b), cell: ({ row }) => <StatusChip booking={row.original} audience="student" /> },
    {
      id: 'action', header: '', enableSorting: false,
      cell: ({ row }) => { const a = bookingAction(state, row.original); return a.to ? <ToButton to={a.to} variant={a.kind === 'start' || a.kind === 'resume' ? 'primary' : 'secondary'} size="small">{a.label}</ToButton> : null; },
    },
  ], [state]);

  return (
    <>
      <PageHead title="آزمون‌های من" description="همه رزروها، از آزمون امروز تا کارنامه‌های قبلی. آزمون آنلاین از همین‌جا شروع می‌شود." actions={<ToButton to="/exam" leadingIcon={RiAddLine}>رزرو آزمون تازه</ToButton>} />
      <DataTable
        data={rows}
        columns={columns}
        label="آزمون‌های من"
        noun="آزمون"
        rowHeader="title"
        getRowId={(b) => b.id}
        widths={{ title: 'w-[30%]', at: 'w-[20%]', status: 'w-[16%]', action: 'w-[140px]' }}
        filters={
          <SegmentedControl aria-label="بازه" selectedKeys={[scope]} onSelectionChange={(keys) => { const k = [...(keys as Set<string>)][0]; if (k) setScope(k as Scope); }}>
            <SegmentedControlItem id="all">همه</SegmentedControlItem>
            <SegmentedControlItem id="upcoming">پیش‌رو</SegmentedControlItem>
            <SegmentedControlItem id="past">گذشته</SegmentedControlItem>
          </SegmentedControl>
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
                  <span className="text-body-medium text-text-primary">{session?.title}</span>
                  <span className="text-body-2-regular text-text-tertiary">{session ? formatDateTime(session.at) : ''}</span>
                </div>
                <StatusChip booking={b} audience="student" />
              </div>
              <SkillChips booking={b} />
              {a.to ? <ToButton to={a.to} size="small" variant={a.kind === 'start' || a.kind === 'resume' ? 'primary' : 'secondary'} className="self-start">{a.label}</ToButton> : null}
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
        <Card className="border-saffron-200 bg-saffron-50">
          <p className="text-body-medium text-text-primary">{waiting.length.toLocaleString('fa-IR')} آزمون در انتظار اعلام نتیجه است. نمره‌ها و پاسخ‌نامه پس از تکمیل تصحیح یکجا منتشر می‌شوند.</p>
        </Card>
      ) : null}
      {history.filter((p) => p.overall != null).length > 1 ? <BandTrendCard points={history} /> : null}
      {history.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[...history].reverse().map((p) => (
            <Card key={p.id} title={p.title} description={formatDay(p.at)} action={<ToButton to={`/exam/${p.id}/result`} variant="secondary" size="small">کارنامه کامل</ToButton>}>
              <div className="flex items-center gap-5">
                {p.overall != null && <div className="flex shrink-0 flex-col items-center rounded-2xl bg-accent-50 px-4 py-3">
                  <span className="text-display-4-semibold text-accent-600 tabular-nums">{formatBand(p.overall)}</span>
                  <span className="latin text-caption-1-medium text-text-tertiary">Overall</span>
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
