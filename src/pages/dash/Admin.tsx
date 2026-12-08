import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import {
  RiAddLine, RiArrowLeftLine, RiAwardLine, RiCalendarEventLine, RiCheckLine, RiCloseLine, RiCoinsLine, RiEditLine, RiMore2Fill, RiSave3Line, RiTeamLine, RiUserAddLine,
  RiQuillPenLine, RiSendPlaneLine, RiUserUnfollowLine, RiEyeLine, RiDeleteBin6Line, RiUserStarLine,
} from '@remixicon/react';
import { StatCards } from '@/components/application/dashboard/stat-cards';
import { Avatar } from '@/components/base/avatar/avatar';
import { Chip } from '@/components/base/badges/chip';
import { Button } from '@/components/base/buttons/button';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from '@/components/base/drawer/drawer';
import { Dropdown, DropdownGroup, DropdownItem, DropdownPopover, DropdownTrigger } from '@/components/base/dropdown/dropdown';
import { Input } from '@/components/base/input/input';
import { Meter } from '@/components/base/meter/meter';
import { AlertDialog, Modal, ModalBody, ModalFooter, ModalHeader } from '@/components/base/modal/modal';
import { NumberField } from '@/components/base/number-field/number-field';
import { Select, SelectItem } from '@/components/base/select/select';
import { SwitchCard } from '@/components/base/switch/switch-card';
import { Tab, TabList, TabPanel, Tabs } from '@/components/base/tabs/tabs';
import { toast } from '@/components/base/toast/toast';
import { BOOKING_META, bookingStatus, STAFF_ROLE_LABEL, type EffectiveBooking } from '@/data/status';
import { addDays, formatDateTime, formatDay, iso, longDate, relativeTime } from '@/lib/dates';
import { faNumber, formatMobile, initials, onlyDigits, toman, tomanShort } from '@/lib/format';
import { formatBand } from '@/lib/ielts';
import { BarsCard } from '@/features/dash/charts';
import { bandHistory, bookingChip, examRevenue, gradedBy, kindTitle, moduleTitle, myBookings, sessionOf, speakingQueue, studentOf, TONE_CHIP, writingQueue } from '@/features/dash/data';
import { DataTable, type ColumnDef } from '@/features/dash/DataTable';
import { Card, Empty, Facts, IconTile, PageHead, StatusChip, ToButton } from '@/features/dash/ui';
import { useApp } from '@/store/app';
import { bookingScores, MOCK_SESSION_META, mockSessionState, sessionSeats } from '@/store/selectors';
import type { MockBooking, MockDelivery, MockModule, MockSession, Settings, Staff, StaffRole, Student } from '@/types';

const useAdmin = () => {
  const state = useApp();
  return { state, me: state.session?.userId ?? 'sf1' };
};
const upcoming = (s: MockSession) => !s.cancelled && !s.onDemand && new Date(s.at).getTime() > Date.now() - 8 * 3600_000;

// ---------- overview ----------
export function AdminHome() {
  const { state, me } = useAdmin();
  const release = useApp((s) => s.releaseResults);
  const decide = useApp((s) => s.decideApproval);
  const bookings = state.bookings;
  const count = (k: EffectiveBooking) => bookings.filter((b) => bookingStatus(b) === k).length;
  const graded = bookings.filter((b) => bookingStatus(b) === 'graded');
  const unassigned = bookings.filter((b) => b.status === 'awaiting_grading' && !b.writing && !b.writingExaminerId && (b.skills ?? ['writing']).includes('writing'));
  const approvals = state.approvals.filter((a) => a.status === 'pending' && (a.kind === 'remark' || a.kind === 'refund'));
  const sessions = state.mockSessions.filter((m) => !m.cancelled && !m.onDemand).sort((a, b) => a.at.localeCompare(b.at));
  const next = sessions.filter(upcoming);

  const seatData = sessions.slice(-6).map((m) => ({ label: m.title, short: formatDay(m.at).split(' ').slice(0, 2).join(' '), booked: sessionSeats(state, m).taken, capacity: m.capacity }));
  const bands = bookings.filter((b) => bookingStatus(b) === 'released').map((b) => bookingScores(b, sessionOf(state, b)).overall).filter((x): x is number => x != null);
  const bandData = [4, 5, 6, 7, 8].map((band) => ({ label: `باند ${faNumber(band)} تا ${faNumber(band + 0.5)}`, short: faNumber(band), people: bands.filter((x) => Math.floor(x) === band).length }));
  const mean = bands.length ? bands.reduce((a, b) => a + b, 0) / bands.length : undefined;

  return (
    <>
      <PageHead
        eyebrow={longDate()}
        title="نمای کلی آزمون‌ها"
        description="رزروها، تصحیح و انتشار نتایج. کارهایی که منتظر شماست اول آمده‌اند."
        actions={
          <>
            {graded.length ? <Button variant="secondary" leadingIcon={RiSendPlaneLine} onClick={() => { release(graded.map((b) => b.id), me); toast.success(`${faNumber(graded.length)} نتیجه منتشر شد`); }}>انتشار {faNumber(graded.length)} نتیجه</Button> : null}
            <ToButton to="/admin/sessions?new=1" leadingIcon={RiAddLine}>جلسه تازه</ToButton>
          </>
        }
      />
      <StatCards
        stats={[
          { icon: RiCalendarEventLine, label: 'رزرو قطعی پیش‌رو', value: faNumber(count('confirmed')), delta: `${faNumber(next.length)} جلسه`, deltaColor: 'neutral' },
          { icon: RiQuillPenLine, label: 'در انتظار تصحیح', value: faNumber(count('awaiting_grading')), delta: unassigned.length ? `${faNumber(unassigned.length)} بدون ممتحن` : 'همه سپرده شده', deltaColor: unassigned.length ? 'rose' : 'neutral' },
          { icon: RiAwardLine, label: 'آماده انتشار', value: faNumber(graded.length), delta: `${faNumber(count('released'))} منتشرشده`, deltaColor: graded.length ? 'lime' : 'neutral' },
          { icon: RiCoinsLine, label: 'درآمد آزمون‌ها، پس از بازپرداخت', value: tomanShort(examRevenue(state)), delta: 'تومان', deltaColor: 'neutral' },
        ]}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <BarsCard
          title="ظرفیت جلسه‌ها"
          value={`${faNumber(seatData.reduce((n, d) => n + d.booked, 0))} از ${faNumber(seatData.reduce((n, d) => n + d.capacity, 0))} صندلی`}
          caption="شش جلسه اخیر و پیش‌رو؛ روی ستون‌ها بروید"
          data={seatData}
          series={[{ key: 'booked', label: 'رزرو', color: 'var(--color-chart-1)' }, { key: 'capacity', label: 'ظرفیت', color: 'var(--color-chart-3)' }]}
        />
        <BarsCard
          title="پراکندگی نمره کلی"
          value={`میانگین ${formatBand(mean)}`}
          caption={`${faNumber(bands.length)} کارنامه منتشرشده`}
          data={bandData}
          series={[{ key: 'people', label: 'داوطلب', color: 'var(--color-chart-2)' }]}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Card title="منتظر شما" description="درخواست‌های بازبینی و بازپرداخت، و رایتینگ‌های بی‌ممتحن" bodyClassName="px-2 pb-2 sm:px-3 sm:pb-3">
          {approvals.length || unassigned.length ? (
            <ul className="flex flex-col">
              {approvals.map((a) => (
                <li key={a.id} className="flex flex-col gap-2 rounded-2xl px-2 py-2.5 sm:flex-row sm:items-center sm:gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <IconTile icon={a.kind === 'refund' ? RiCoinsLine : RiQuillPenLine} tone="saffron" />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="text-body-medium text-text-primary">{a.title}</span>
                      <span className="line-clamp-2 text-body-2-regular text-text-tertiary">{a.detail}{a.amount ? ` · ${toman(a.amount)}` : ''}</span>
                    </div>
                  </div>
                  <span className="flex gap-2 ps-[52px] sm:ps-0">
                    <Button size="small" variant="secondary" leadingIcon={RiCloseLine} onClick={() => { decide(a.id, 'rejected', '', me); toast.info('رد شد', { description: a.title }); }}>رد</Button>
                    <Button size="small" leadingIcon={RiCheckLine} onClick={() => { decide(a.id, 'approved', '', me); toast.success('تأیید شد', { description: a.title }); }}>تأیید</Button>
                  </span>
                </li>
              ))}
              {unassigned.map((b) => (
                <li key={b.id} className="flex items-center gap-3 rounded-2xl px-2 py-2.5">
                  <IconTile icon={RiQuillPenLine} tone="blue" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-body-medium text-text-primary">رایتینگ {studentOf(state, b.studentId)?.name}</span>
                    <span className="latin text-body-2-regular text-text-tertiary">{b.code}</span>
                  </div>
                  <ToButton to="/admin/bookings?status=awaiting_grading" size="small" variant="secondary">سپردن</ToButton>
                </li>
              ))}
            </ul>
          ) : <Empty icon={RiCheckLine} title="کاری منتظر شما نیست" className="py-6" />}
        </Card>
        <Card title="جلسه‌های پیش‌رو" action={<ToButton to="/admin/sessions" variant="ghost" size="small" trailingIcon={RiArrowLeftLine}>همه</ToButton>}>
          <ul className="flex flex-col gap-4">
            {next.slice(0, 4).map((m) => {
              const seats = sessionSeats(state, m);
              const meta = MOCK_SESSION_META[mockSessionState(state, m)];
              return (
                <li key={m.id} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-body-medium text-text-primary">{m.title}</span>
                      <span className="text-body-2-regular text-text-tertiary">{formatDateTime(m.at)}</span>
                    </span>
                    <Chip variant="subtle" color={TONE_CHIP[meta.tone]}>{meta.label}</Chip>
                  </div>
                  <Meter aria-label={`صندلی‌های ${m.title}`} value={seats.taken} maxValue={m.capacity} size="sm" tone={seats.free === 0 ? 'warning' : 'accent'} description={`${faNumber(seats.taken)} از ${faNumber(m.capacity)} صندلی`} />
                </li>
              );
            })}
            {next.length === 0 ? <Empty icon={RiCalendarEventLine} title="جلسه پیش‌رویی نیست" className="py-4" /> : null}
          </ul>
        </Card>
      </div>
    </>
  );
}

// ---------- bookings ----------
const STATUS_FILTERS: (EffectiveBooking | 'all')[] = ['all', 'confirmed', 'in_progress', 'awaiting_grading', 'graded', 'released', 'held', 'no_show', 'cancelled', 'expired'];

export function AdminBookings() {
  const { state, me } = useAdmin();
  const [params] = useSearchParams();
  const initial = params.get('status') as EffectiveBooking | null;
  const [status, setStatus] = useState<EffectiveBooking | 'all'>(initial && STATUS_FILTERS.includes(initial) ? initial : 'all');
  const [sessionId, setSessionId] = useState('all');
  const [open, setOpen] = useState<MockBooking | null>(null);
  const [assign, setAssign] = useState<MockBooking | null>(null);
  const [cancel, setCancel] = useState<MockBooking | null>(null);
  const release = useApp((s) => s.releaseResults);
  const cancelBooking = useApp((s) => s.cancelBooking);
  const graded = state.bookings.filter((b) => bookingStatus(b) === 'graded');

  const rows = state.bookings
    .filter((b) => (status === 'all' || bookingStatus(b) === status) && (sessionId === 'all' || b.sessionId === sessionId))
    .sort((a, b) => (sessionOf(state, b)?.at ?? '').localeCompare(sessionOf(state, a)?.at ?? ''));

  const columns = useMemo<ColumnDef<MockBooking, unknown>[]>(() => [
    { id: 'name', header: 'داوطلب', accessorFn: (b) => studentOf(state, b.studentId)?.name ?? '', cell: ({ row }) => <div className="flex min-w-0 flex-col"><span className="truncate text-body-medium text-text-primary">{studentOf(state, row.original.studentId)?.name}</span><span className="latin text-body-2-regular text-text-tertiary">{row.original.code} · {moduleTitle(row.original.module)}</span></div> },
    { id: 'session', header: 'جلسه', accessorFn: (b) => sessionOf(state, b)?.at ?? '', cell: ({ row }) => { const m = sessionOf(state, row.original); return <div className="flex min-w-0 flex-col"><span className="truncate text-body-medium text-text-primary">{m?.title}</span><span className="text-body-2-regular text-text-tertiary">{m ? formatDateTime(m.at) : ''}</span></div>; } },
    { id: 'status', header: 'وضعیت', accessorFn: (b) => bookingStatus(b), cell: ({ row }) => <StatusChip booking={row.original} /> },
    { id: 'band', header: 'نمره کلی', accessorFn: (b) => bookingScores(b, sessionOf(state, b)).overall ?? -1, cell: ({ row }) => <span className="text-body-semibold text-text-primary tabular-nums">{formatBand(bookingScores(row.original, sessionOf(state, row.original)).overall)}</span> },
    { id: 'actions', header: '', enableSorting: false, cell: ({ row }) => <BookingMenu booking={row.original} onOpen={setOpen} onAssign={setAssign} onCancel={setCancel} /> },
  ], [state]);

  return (
    <>
      <PageHead
        title="رزروها"
        description="همه رزروهای آزمون ماک. از منوی هر ردیف: دیدن جزئیات، سپردن رایتینگ، ثبت غیبت، انتشار یا لغو."
        actions={graded.length ? <Button leadingIcon={RiSendPlaneLine} onClick={() => { release(graded.map((b) => b.id), me); toast.success(`${faNumber(graded.length)} نتیجه منتشر شد`); }}>انتشار {faNumber(graded.length)} نتیجه آماده</Button> : undefined}
      />
      <DataTable
        data={rows}
        columns={columns}
        label="رزروها"
        noun="رزرو"
        rowHeader="name"
        getRowId={(b) => b.id}
        searchText={(b) => `${studentOf(state, b.studentId)?.name} ${b.code}`}
        searchPlaceholder="نام یا کد رزرو"
        widths={{ name: 'w-[26%]', session: 'w-[30%]', band: 'w-[110px]', actions: 'w-[72px]' }}
        rowTone={(b) => (bookingStatus(b) === 'graded' ? 'attention' : undefined)}
        filters={
          <>
            <Select aria-label="وضعیت" selectedKey={status} onSelectionChange={(k) => setStatus(String(k) as EffectiveBooking | 'all')} popoverClassName="min-w-48">
              {STATUS_FILTERS.map((k) => <SelectItem key={k} id={k} textValue={k === 'all' ? 'همه وضعیت‌ها' : BOOKING_META[k].label}>{k === 'all' ? 'همه وضعیت‌ها' : BOOKING_META[k].label}</SelectItem>)}
            </Select>
            <Select aria-label="جلسه" selectedKey={sessionId} onSelectionChange={(k) => setSessionId(String(k))} popoverClassName="min-w-56">
              {[{ id: 'all', title: 'همه جلسه‌ها' }, ...state.mockSessions.filter((m) => !m.onDemand)].map((m) => <SelectItem key={m.id} id={m.id} textValue={m.title}>{m.title}</SelectItem>)}
            </Select>
          </>
        }
        card={(b) => {
          const m = sessionOf(state, b);
          return (
            <div className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col">
                  <span className="text-body-medium text-text-primary">{studentOf(state, b.studentId)?.name}</span>
                  <span className="text-body-2-regular text-text-tertiary"><span className="latin">{b.code}</span> · {m?.title}</span>
                </div>
                <BookingMenu booking={b} onOpen={setOpen} onAssign={setAssign} onCancel={setCancel} />
              </div>
              <div className="flex items-center justify-between gap-2">
                <StatusChip booking={b} />
                <span className="text-body-2-medium text-text-secondary">نمره کلی <span className="text-text-primary tabular-nums">{formatBand(bookingScores(b, m).overall)}</span></span>
              </div>
            </div>
          );
        }}
      />
      <BookingDrawer booking={open} onClose={() => setOpen(null)} />
      <AssignModal booking={assign} onClose={() => setAssign(null)} />
      <AlertDialog
        isOpen={Boolean(cancel)}
        onOpenChange={(o) => !o && setCancel(null)}
        variant="danger"
        icon={RiDeleteBin6Line}
        title={`رزرو ${cancel?.code ?? ''} لغو شود؟`}
        description={`اگر بیش از ${faNumber(state.settings.mock.cancelHours)} ساعت به آزمون مانده باشد، درخواست بازپرداخت ${faNumber(state.settings.mock.refundPercent)}٪ برای امور مالی ثبت می‌شود.`}
        confirmLabel="لغو رزرو"
        cancelLabel="نگه داشتن رزرو"
        onConfirm={() => { if (cancel) { cancelBooking(cancel.id, 'لغو توسط مدیر آزمون', me); toast.info('رزرو لغو شد', { description: cancel.code }); } setCancel(null); }}
      />
    </>
  );
}

function BookingMenu({ booking, onOpen, onAssign, onCancel }: { booking: MockBooking; onOpen: (b: MockBooking) => void; onAssign: (b: MockBooking) => void; onCancel: (b: MockBooking) => void }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const me = useApp((s) => s.session?.userId ?? 'sf1');
  const release = useApp((s) => s.releaseResults);
  const noShow = useApp((s) => s.markNoShow);
  const session = useApp((s) => s.mockSessions.find((m) => m.id === booking.sessionId));
  const status = bookingStatus(booking);
  const started = session ? Date.now() >= new Date(session.at).getTime() : false;
  const act = (fn: () => void) => () => { setOpen(false); fn(); };
  const items = [
    { show: true, icon: RiEyeLine, label: 'جزئیات و تاریخچه', run: () => onOpen(booking) },
    { show: status === 'released', icon: RiAwardLine, label: 'کارنامه', run: () => navigate(`/exam/${booking.id}/result`) },
    { show: status === 'graded', icon: RiSendPlaneLine, label: 'انتشار نتیجه', run: () => { release([booking.id], me); toast.success('نتیجه منتشر شد', { description: booking.code }); } },
    { show: status === 'awaiting_grading' && !booking.writing, icon: RiUserStarLine, label: 'سپردن رایتینگ', run: () => onAssign(booking) },
    { show: status === 'confirmed' && started, icon: RiUserUnfollowLine, label: 'ثبت غیبت', run: () => { noShow(booking.id, me); toast.info('غیبت ثبت شد', { description: booking.code }); } },
    { show: status === 'confirmed' || status === 'held', icon: RiDeleteBin6Line, label: 'لغو رزرو', run: () => onCancel(booking) },
  ].filter((x) => x.show);
  return (
    <Dropdown isOpen={open} onOpenChange={setOpen}>
      <DropdownTrigger aria-label={`کارهای رزرو ${booking.code}`} className="inline-flex size-8 shrink-0 items-center justify-center rounded-2lg border border-border-button-default bg-background-primary-default text-foreground-icon-primary shadow-xs outline-none transition-colors hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring">
        <RiMore2Fill className="size-4" aria-hidden />
      </DropdownTrigger>
      <DropdownPopover aria-label={`کارهای رزرو ${booking.code}`} placement="bottom end" className="w-[220px] p-2">
        <DropdownGroup>
          {items.map((x) => (
            <DropdownItem key={x.label} onSelect={act(x.run)} className="px-2 py-1.5">
              <x.icon className="size-[18px] shrink-0 text-foreground-icon-secondary" aria-hidden />
              <span className="text-body-medium text-text-primary">{x.label}</span>
            </DropdownItem>
          ))}
        </DropdownGroup>
      </DropdownPopover>
    </Dropdown>
  );
}

function BookingDrawer({ booking, onClose }: { booking: MockBooking | null; onClose: () => void }) {
  const state = useApp();
  const b = booking ? state.bookings.find((x) => x.id === booking.id) ?? booking : null;
  const session = b ? sessionOf(state, b) : undefined;
  const sc = b ? bookingScores(b, session) : {};
  const chip = b ? bookingChip(b) : null;
  return (
    <Drawer isOpen={Boolean(b)} onOpenChange={(o) => !o && onClose()} aria-label="جزئیات رزرو">
      {b ? (
        <>
          <DrawerHeader title={studentOf(state, b.studentId)?.name ?? ''} description={<span><span className="latin">{b.code}</span> · {session?.title}</span>} closeLabel="بستن" />
          <DrawerBody>
            <div className="flex flex-col gap-5 pb-2">
              {chip ? <Chip variant="subtle" color={chip.color} className="self-start">{chip.label}</Chip> : null}
              <Facts items={[
                { label: 'نوع آزمون', value: kindTitle(b) },
                { label: 'ماژول', value: <span className="latin">{moduleTitle(b.module)}</span> },
                { label: 'زمان', value: session ? formatDateTime(session.at) : '—' },
                { label: 'شیوه', value: b.delivery === 'online' ? 'آنلاین' : 'حضوری' },
              ]} />
              <div className="grid grid-cols-5 gap-1.5 rounded-2xl bg-background-secondary-default p-2 text-center">
                {[['L', sc.listening?.band], ['R', sc.reading?.band], ['W', sc.writing], ['S', sc.speaking], ['All', sc.overall]].map(([k, v]) => (
                  <div key={String(k)} className="flex flex-col gap-0.5 rounded-xl bg-background-primary-default py-2">
                    <span className="latin text-caption-1-medium text-text-tertiary">{k}</span>
                    <span className="text-body-semibold text-text-primary tabular-nums">{formatBand(v as number | undefined)}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-body-2-medium text-text-tertiary">تاریخچه</span>
                <ol className="flex flex-col gap-3 border-s border-separator-border ps-4">
                  {[...b.events].reverse().map((e) => (
                    <li key={e.id} className="relative flex flex-col">
                      <span aria-hidden className="absolute -start-[21px] top-1.5 size-2.5 rounded-full border-2 border-background-primary-default bg-accent-400" />
                      <span className="text-body-medium text-text-primary">{e.title}</span>
                      <span className="text-body-2-regular text-text-tertiary">{relativeTime(e.at)}{e.by ? ` · ${e.by}` : ''}{e.detail ? ` · ${e.detail}` : ''}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </DrawerBody>
          <DrawerFooter>
            <Button variant="secondary" onClick={onClose}>بستن</Button>
            {bookingStatus(b) === 'released' ? <ToButton to={`/exam/${b.id}/result`}>کارنامه</ToButton> : null}
          </DrawerFooter>
        </>
      ) : <span />}
    </Drawer>
  );
}

function AssignModal({ booking, onClose }: { booking: MockBooking | null; onClose: () => void }) {
  const state = useApp();
  const me = state.session?.userId ?? 'sf1';
  const assignWriting = useApp((s) => s.assignWriting);
  const examiners = state.teachers.filter((t) => t.skills.includes('examiner') && t.status === 'active');
  const load = (id: string) => state.bookings.filter((b) => b.writingExaminerId === id && !b.writing && b.status === 'awaiting_grading').length;
  const [pick, setPick] = useState<string | null>(null);
  const chosen = pick ?? booking?.writingExaminerId ?? examiners[0]?.id ?? null;
  return (
    <Modal isOpen={Boolean(booking)} onOpenChange={(o) => !o && onClose()} size="sm">
      <ModalHeader title="سپردن رایتینگ" description={booking ? `${studentOf(state, booking.studentId)?.name} · ${booking.code}` : undefined} icon={RiQuillPenLine} closeLabel="بستن" />
      <ModalBody>
        <Select label="ممتحن" selectedKey={chosen} onSelectionChange={(k) => setPick(String(k))} className="w-full" triggerClassName="w-full">
          {examiners.map((t) => <SelectItem key={t.id} id={t.id} textValue={t.name}>{t.name} · {faNumber(load(t.id))} در صف</SelectItem>)}
        </Select>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>انصراف</Button>
        <Button onClick={() => { if (booking && chosen) { assignWriting(booking.id, chosen, me); toast.success('رایتینگ سپرده شد', { description: state.teachers.find((t) => t.id === chosen)?.name }); } setPick(null); onClose(); }}>سپردن</Button>
      </ModalFooter>
    </Modal>
  );
}

// ---------- sessions ----------
export function AdminSessions() {
  const { state, me } = useAdmin();
  const [params, setParams] = useSearchParams();
  const wantsNew = params.get('new') === '1';
  const [edit, setEdit] = useState<MockSession | 'new' | null>(wantsNew ? 'new' : null);
  const [cancel, setCancel] = useState<MockSession | null>(null);
  const cancelSession = useApp((s) => s.cancelMockSession);
  const rows = state.mockSessions.filter((m) => !m.onDemand).sort((a, b) => b.at.localeCompare(a.at));
  const testTitle = (id?: string) => state.tests.find((t) => t.id === id)?.title.replace('Mock ', '') ?? '—';

  const columns = useMemo<ColumnDef<MockSession, unknown>[]>(() => [
    { id: 'title', header: 'جلسه', accessorFn: (m) => m.title, cell: ({ row }) => <div className="flex min-w-0 flex-col"><span className="truncate text-body-medium text-text-primary">{row.original.title}</span><span className="text-body-2-regular text-text-tertiary">{row.original.deliveries.map((d) => (d === 'online' ? 'آنلاین' : 'حضوری')).join(' و ')} · {toman(row.original.price)}</span></div> },
    { id: 'at', header: 'زمان', accessorFn: (m) => m.at, cell: ({ row }) => <span className="whitespace-nowrap text-body-medium text-text-primary">{formatDateTime(row.original.at)}</span> },
    { id: 'tests', header: 'آزمون', enableSorting: false, cell: ({ row }) => <span className="flex flex-col">{Object.entries(row.original.testIds).map(([k, id]) => <span key={k} className="latin text-body-2-medium text-text-secondary">{testTitle(id)}</span>)}</span> },
    { id: 'seats', header: 'صندلی', accessorFn: (m) => sessionSeats(state, m).taken, cell: ({ row }) => { const s = sessionSeats(state, row.original); return <Meter aria-label="صندلی" value={s.taken} maxValue={Math.max(1, row.original.capacity)} size="sm" tone={s.free === 0 ? 'warning' : 'accent'} description={`${faNumber(s.taken)} از ${faNumber(row.original.capacity)}`} className="w-28" />; } },
    { id: 'state', header: 'وضعیت', accessorFn: (m) => mockSessionState(state, m), cell: ({ row }) => { const meta = MOCK_SESSION_META[mockSessionState(state, row.original)]; return <Chip variant="subtle" color={TONE_CHIP[meta.tone]}>{meta.label}</Chip>; } },
    {
      id: 'actions', header: '', enableSorting: false,
      cell: ({ row }) => upcoming(row.original) ? (
        <div className="flex items-center justify-end gap-2">
          <Button size="small" variant="secondary" leadingIcon={RiEditLine} onClick={() => setEdit(row.original)}>ویرایش</Button>
          <Button size="small" variant="ghost" onClick={() => setCancel(row.original)}>لغو</Button>
        </div>
      ) : null,
    },
  ], [state]);

  return (
    <>
      <PageHead title="جلسه‌های آزمون" description="هر جلسه یک زمان، ظرفیت، آزمون هر ماژول و نوبت‌های اسپیکینگ دارد." actions={<Button leadingIcon={RiAddLine} onClick={() => setEdit('new')}>جلسه تازه</Button>} />
      <DataTable
        data={rows}
        columns={columns}
        label="جلسه‌های آزمون"
        noun="جلسه"
        rowHeader="title"
        getRowId={(m) => m.id}
        searchText={(m) => m.title}
        searchPlaceholder="عنوان جلسه"
        minWidth="min-w-[960px]"
        widths={{ title: 'w-[26%]', actions: 'w-[170px]' }}
        card={(m) => {
          const s = sessionSeats(state, m);
          const meta = MOCK_SESSION_META[mockSessionState(state, m)];
          return (
            <div className="flex flex-col gap-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col">
                  <span className="text-body-medium text-text-primary">{m.title}</span>
                  <span className="text-body-2-regular text-text-tertiary">{formatDateTime(m.at)}</span>
                </div>
                <Chip variant="subtle" color={TONE_CHIP[meta.tone]}>{meta.label}</Chip>
              </div>
              <Meter aria-label="صندلی" value={s.taken} maxValue={Math.max(1, m.capacity)} size="sm" description={`${faNumber(s.taken)} از ${faNumber(m.capacity)} صندلی`} />
              {upcoming(m) ? <div className="flex gap-2"><Button size="small" variant="secondary" leadingIcon={RiEditLine} onClick={() => setEdit(m)}>ویرایش</Button><Button size="small" variant="ghost" onClick={() => setCancel(m)}>لغو</Button></div> : null}
            </div>
          );
        }}
      />
      {edit ? <SessionModal key={edit === 'new' ? 'new' : edit.id} session={edit === 'new' ? undefined : edit} onClose={() => { setEdit(null); if (wantsNew) setParams({}, { replace: true }); }} /> : null}
      <AlertDialog
        isOpen={Boolean(cancel)}
        onOpenChange={(o) => !o && setCancel(null)}
        variant="danger"
        icon={RiDeleteBin6Line}
        title={`«${cancel?.title ?? ''}» لغو شود؟`}
        description="همه رزروهای این جلسه لغو و مبلغشان کامل بازگردانده می‌شود. به هر داوطلب اعلان می‌رود."
        confirmLabel="لغو جلسه"
        cancelLabel="نگه داشتن"
        onConfirm={() => { if (cancel) { cancelSession(cancel.id, 'لغو توسط مدیر آزمون', me); toast.info('جلسه لغو شد', { description: cancel.title }); } setCancel(null); }}
      />
    </>
  );
}

const toLocalInput = (value: string) => {
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

function SessionModal({ session, onClose }: { session?: MockSession; onClose: () => void }) {
  const state = useApp();
  const me = state.session?.userId ?? 'sf1';
  const save = useApp((s) => s.saveMockSession);
  const examinerPool = state.teachers.filter((t) => t.skills.includes('examiner') && t.status === 'active');
  const published = (m: MockModule) => state.tests.filter((t) => t.module === m && (t.status === 'published' || Object.values(session?.testIds ?? {}).includes(t.id)));
  const defaultAt = iso(addDays(new Date(new Date().setHours(9, 0, 0, 0)), 14));
  const [title, setTitle] = useState(session?.title ?? '');
  const [at, setAt] = useState(toLocalInput(session?.at ?? defaultAt));
  const [modules, setModules] = useState<MockModule[]>(session?.modules ?? ['academic', 'general']);
  const [deliveries, setDeliveries] = useState<MockDelivery[]>(session?.deliveries ?? ['center']);
  const [tests, setTests] = useState<Partial<Record<MockModule, string>>>(session?.testIds ?? { academic: published('academic')[0]?.id, general: published('general')[0]?.id });
  const [capacity, setCapacity] = useState(session?.capacity ?? 24);
  const [price, setPrice] = useState(session?.price ?? 1_900_000);
  const [slots, setSlots] = useState(session?.slots.length || 16);
  const [examiners, setExaminers] = useState<string[]>(session ? [...new Set(session.slots.map((x) => x.examinerId))] : examinerPool.slice(0, 2).map((t) => t.id));
  const toggle = <T,>(list: T[], v: T, on: boolean) => (on ? [...new Set([...list, v])] : list.filter((x) => x !== v));
  const valid = title.trim() && at && modules.length && deliveries.length && modules.every((m) => tests[m]) && examiners.length;

  const submit = () => {
    const start = new Date(at);
    const regClose = iso(addDays(new Date(start.getTime()), -2));
    save({
      id: session?.id, title: title.trim(), at: iso(start), modules, deliveries, capacity, price, regClose,
      testIds: Object.fromEntries(modules.map((m) => [m, tests[m]])) as MockSession['testIds'], slotCount: slots, examiners, note: session?.note, cancelled: session?.cancelled,
    }, me);
    toast.success(session ? 'جلسه ذخیره شد' : 'جلسه ساخته شد', { description: title });
    onClose();
  };

  return (
    <Modal isOpen onOpenChange={(o) => !o && onClose()} size="lg">
      <ModalHeader title={session ? 'ویرایش جلسه' : 'جلسه تازه'} description="ثبت‌نام دو روز پیش از آزمون بسته می‌شود." icon={RiCalendarEventLine} closeLabel="بستن" />
      <ModalBody>
        <form id="session-form" className="flex flex-col gap-4 py-1" onSubmit={(e) => { e.preventDefault(); if (valid) submit(); }}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="عنوان" value={title} onChange={setTitle} placeholder="آزمون ماک دی" isRequired />
            <div className="ltr-fields"><Input label="شروع آزمون کتبی" type="datetime-local" value={at} onChange={setAt} hint={at ? formatDateTime(new Date(at)) : undefined} isRequired /></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-body-2-medium text-text-secondary">ماژول</legend>
              {(['academic', 'general'] as const).map((m) => <Checkbox key={m} isSelected={modules.includes(m)} onChange={(on) => setModules(toggle(modules, m, on))}><span className="latin">{m === 'academic' ? 'Academic' : 'General Training'}</span></Checkbox>)}
            </fieldset>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-body-2-medium text-text-secondary">شیوه برگزاری</legend>
              {(['center', 'online'] as const).map((d) => <Checkbox key={d} isSelected={deliveries.includes(d)} onChange={(on) => setDeliveries(toggle(deliveries, d, on))}>{d === 'center' ? 'حضوری در مؤسسه' : 'آنلاین در سایت'}</Checkbox>)}
            </fieldset>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {modules.map((m) => (
              <Select key={m} label={`آزمون ${m === 'academic' ? 'Academic' : 'General'}`} selectedKey={tests[m] ?? null} onSelectionChange={(k) => setTests({ ...tests, [m]: String(k) })} className="w-full" triggerClassName="w-full" placeholder="یک آزمون منتشرشده">
                {published(m).map((t) => <SelectItem key={t.id} id={t.id} textValue={t.title}><span className="latin">{t.title}</span></SelectItem>)}
              </Select>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <NumberField label="ظرفیت" value={capacity} onChange={setCapacity} minValue={1} maxValue={200} />
            <NumberField label="هزینه (تومان)" value={price} onChange={setPrice} minValue={0} step={50_000} />
            <NumberField label="نوبت اسپیکینگ" value={slots} onChange={setSlots} minValue={0} maxValue={200} isDisabled={Boolean(session?.slots.length)} hint={session?.slots.length ? 'نوبت‌ها ساخته شده‌اند' : 'هر ۱۵ دقیقه، از ۴ ساعت بعد'} />
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-body-2-medium text-text-secondary">ممتحن‌های اسپیکینگ</legend>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {examinerPool.map((t) => <Checkbox key={t.id} isSelected={examiners.includes(t.id)} onChange={(on) => setExaminers(toggle(examiners, t.id, on))}>{t.name}</Checkbox>)}
            </div>
          </fieldset>
        </form>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>انصراف</Button>
        <Button type="submit" form="session-form" disabled={!valid} leadingIcon={RiCheckLine}>{session ? 'ذخیره' : 'ساختن جلسه'}</Button>
      </ModalFooter>
    </Modal>
  );
}


// ---------- candidates ----------
export function AdminCandidates() {
  const state = useApp();
  const [open, setOpen] = useState<Student | null>(null);
  const withBookings = state.students.filter((st) => state.bookings.some((b) => b.studentId === st.id));
  const latest = (id: string) => myBookings(state, id)[0];
  const last = (id: string) => bandHistory(state, id).at(-1);

  const columns = useMemo<ColumnDef<Student, unknown>[]>(() => [
    { id: 'name', header: 'داوطلب', accessorFn: (st) => st.name, cell: ({ row }) => <div className="flex min-w-0 items-center gap-3"><Avatar size="sm" color="blue" initials={initials(row.original.name)} /><span className="flex min-w-0 flex-col"><span className="truncate text-body-medium text-text-primary">{row.original.name}</span><span className="text-body-2-regular text-text-tertiary">{formatMobile(row.original.mobile)}</span></span></div> },
    { id: 'count', header: 'آزمون‌ها', accessorFn: (st) => myBookings(state, st.id).length, cell: ({ getValue }) => <span className="text-body-medium text-text-primary tabular-nums">{faNumber(getValue() as number)}</span> },
    { id: 'latest', header: 'آخرین رزرو', accessorFn: (st) => sessionOf(state, latest(st.id))?.at ?? '', cell: ({ row }) => { const b = latest(row.original.id); return b ? <div className="flex min-w-0 flex-col items-start gap-1"><span className="truncate text-body-2-medium text-text-secondary">{sessionOf(state, b)?.title}</span><StatusChip booking={b} /></div> : null; } },
    { id: 'band', header: 'آخرین نمره', accessorFn: (st) => last(st.id)?.overall ?? -1, cell: ({ row }) => <span className="text-body-semibold text-text-primary tabular-nums">{formatBand(last(row.original.id)?.overall)}</span> },
    { id: 'actions', header: '', enableSorting: false, cell: ({ row }) => <Button size="small" variant="secondary" onClick={() => setOpen(row.original)}>پرونده</Button> },
  ], [state]);

  return (
    <>
      <PageHead title="داوطلب‌ها" description="همه کسانی که دست‌کم یک آزمون ماک رزرو کرده‌اند، با آخرین وضعیت و نمره‌شان." />
      <DataTable
        data={withBookings}
        columns={columns}
        label="داوطلب‌ها"
        noun="داوطلب"
        rowHeader="name"
        getRowId={(st) => st.id}
        searchText={(st) => `${st.name} ${st.mobile}`}
        searchPlaceholder="نام یا موبایل"
        widths={{ name: 'w-[30%]', count: 'w-[110px]', band: 'w-[120px]', actions: 'w-[110px]' }}
        card={(st) => {
          const b = latest(st.id);
          return (
            <button type="button" onClick={() => setOpen(st)} className="flex w-full flex-col gap-2 text-start outline-none">
              <span className="flex items-center gap-3">
                <Avatar size="sm" color="blue" initials={initials(st.name)} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-body-medium text-text-primary">{st.name}</span>
                  <span className="text-body-2-regular text-text-tertiary">{faNumber(myBookings(state, st.id).length)} آزمون · آخرین نمره {formatBand(last(st.id)?.overall)}</span>
                </span>
              </span>
              {b ? <StatusChip booking={b} className="self-start" /> : null}
            </button>
          );
        }}
      />
      <CandidateDrawer student={open} onClose={() => setOpen(null)} />
    </>
  );
}

function CandidateDrawer({ student, onClose }: { student: Student | null; onClose: () => void }) {
  const state = useApp();
  const list = student ? myBookings(state, student.id) : [];
  const history = student ? bandHistory(state, student.id) : [];
  return (
    <Drawer isOpen={Boolean(student)} onOpenChange={(o) => !o && onClose()} aria-label="پرونده داوطلب">
      {student ? (
        <>
          <DrawerHeader title={student.name} description={formatMobile(student.mobile)} closeLabel="بستن" />
          <DrawerBody>
            <div className="flex flex-col gap-5 pb-2">
              <Facts items={[
                { label: 'ایمیل', value: student.email ? <span className="latin">{student.email}</span> : '—' },
                { label: 'ثبت‌نام', value: student.source === 'online' ? 'از سایت' : 'در پذیرش' },
                { label: 'عضو از', value: formatDay(student.createdAt) },
                { label: 'بهترین نمره', value: formatBand(history.reduce<number | undefined>((m, p) => (p.overall != null && (m == null || p.overall > m) ? p.overall : m), undefined)) },
              ]} />
              <div className="flex flex-col gap-2">
                <span className="text-body-2-medium text-text-tertiary">آزمون‌ها</span>
                <ul className="flex flex-col divide-y divide-separator-border rounded-2xl border border-border-button-default">
                  {list.map((b) => {
                    const m = sessionOf(state, b);
                    return (
                      <li key={b.id} className="flex items-center gap-3 px-3 py-2.5">
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-body-medium text-text-primary">{m?.title}</span>
                          <span className="text-body-2-regular text-text-tertiary"><span className="latin">{b.code}</span> · {m ? formatDay(m.at) : ''}</span>
                        </span>
                        <span className="flex flex-col items-end gap-1">
                          <StatusChip booking={b} />
                          <span className="text-body-2-medium text-text-secondary tabular-nums">{formatBand(bookingScores(b, m).overall)}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </DrawerBody>
          <DrawerFooter>
            <Button variant="secondary" onClick={onClose}>بستن</Button>
          </DrawerFooter>
        </>
      ) : <span />}
    </Drawer>
  );
}

// ---------- team ----------
const STAFF_STATUS: Record<Staff['status'], { label: string; color: 'lime' | 'yellow' | 'neutral' }> = {
  active: { label: 'فعال', color: 'lime' },
  invited: { label: 'دعوت‌شده', color: 'yellow' },
  disabled: { label: 'غیرفعال', color: 'neutral' },
};

export function AdminTeam() {
  const state = useApp();
  const [invite, setInvite] = useState(false);
  const examiners = state.teachers.filter((t) => t.skills.includes('examiner'));
  const upcomingSlots = (id: string) => state.mockSessions.filter(upcoming).flatMap((m) => m.slots).filter((x) => x.examinerId === id && x.bookingId).length;

  return (
    <>
      <PageHead title="تیم آزمون" description="ممتحن‌ها و کسانی که به پنل‌ها دسترسی دارند." actions={<Button leadingIcon={RiUserAddLine} onClick={() => setInvite(true)}>دعوت کاربر</Button>} />
      <Tabs defaultSelectedKey="examiners" className="flex flex-col gap-4">
        <TabList aria-label="تیم">
          <Tab id="examiners" icon={RiUserStarLine} count={faNumber(examiners.length)}>ممتحن‌ها</Tab>
          <Tab id="staff" icon={RiTeamLine} count={faNumber(state.staff.length)}>کاربران پنل</Tab>
        </TabList>
        <TabPanel id="examiners">
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {examiners.map((t) => {
              const writing = writingQueue(state, t.id).length;
              const speaking = speakingQueue(state, t.id).length;
              const graded = gradedBy(state, t.id).length;
              return (
                <li key={t.id} className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-4">
                  <div className="flex items-center gap-3">
                    <Avatar size="md" color="blue" initials={initials(t.name)} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-body-medium text-text-primary">{t.name}</span>
                      <span className="text-body-2-regular text-text-tertiary">{formatMobile(t.mobile)}</span>
                    </span>
                    <Chip variant="subtle" color={t.status === 'active' ? 'lime' : 'neutral'}>{t.status === 'active' ? 'فعال' : 'غیرفعال'}</Chip>
                  </div>
                  <dl className="grid grid-cols-3 gap-2 text-center">
                    {[['رایتینگ در صف', writing], ['اسپیکینگ پیش‌رو', Math.max(speaking, upcomingSlots(t.id))], ['تصحیح‌شده', graded]].map(([label, value]) => (
                      <div key={String(label)} className="flex flex-col gap-0.5 rounded-2xl bg-background-secondary-default px-1 py-2.5">
                        <dd className="text-headline-semibold text-text-primary tabular-nums">{faNumber(Number(value))}</dd>
                        <dt className="text-caption-1-medium text-text-tertiary">{label}</dt>
                      </div>
                    ))}
                  </dl>
                </li>
              );
            })}
          </ul>
        </TabPanel>
        <TabPanel id="staff">
          <Card bodyClassName="p-2 sm:p-3">
            <ul className="flex flex-col divide-y divide-separator-border">
              {state.staff.map((u) => (
                <li key={u.id} className="flex flex-wrap items-center gap-3 px-2 py-3">
                  <Avatar size="sm" color={u.role === 'author' ? 'pink' : 'blue'} initials={initials(u.name)} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-body-medium text-text-primary">{u.name}</span>
                    <span className="text-body-2-regular text-text-tertiary">{STAFF_ROLE_LABEL[u.role]}{u.lastActiveAt ? ` · ${relativeTime(u.lastActiveAt)}` : ''}</span>
                  </span>
                  <Chip variant="subtle" color={STAFF_STATUS[u.status].color}>{STAFF_STATUS[u.status].label}</Chip>
                </li>
              ))}
            </ul>
          </Card>
        </TabPanel>
      </Tabs>
      {invite ? <InviteModal onClose={() => setInvite(false)} /> : null}
    </>
  );
}

function InviteModal({ onClose }: { onClose: () => void }) {
  const me = useApp((s) => s.session?.userId ?? 'sf1');
  const saveStaff = useApp((s) => s.saveStaff);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [role, setRole] = useState<StaffRole>('author');
  const phone = onlyDigits(mobile);
  const valid = name.trim().length > 2 && /^09\d{9}$/.test(phone);
  const submit = () => {
    saveStaff({ name: name.trim(), mobile: phone, nationalId: onlyDigits(nationalId), role }, me);
    toast.success('دعوت فرستاده شد', { description: `${name.trim()} · ${STAFF_ROLE_LABEL[role]}` });
    onClose();
  };
  return (
    <Modal isOpen onOpenChange={(o) => !o && onClose()} size="sm">
      <ModalHeader title="دعوت کاربر" description="پیامک ورود به این شماره فرستاده می‌شود." icon={RiUserAddLine} closeLabel="بستن" />
      <ModalBody>
        <form id="invite-form" className="flex flex-col gap-4 py-1" onSubmit={(e) => { e.preventDefault(); if (valid) submit(); }}>
          <Input label="نام و نام خانوادگی" value={name} onChange={setName} isRequired />
          <Input label="موبایل" value={mobile} onChange={setMobile} inputMode="numeric" placeholder="۰۹۱۲ ۰۰۰ ۰۰۰۰" isRequired />
          <Input label="کد ملی" value={nationalId} onChange={setNationalId} inputMode="numeric" hint="اختیاری" />
          <Select label="نقش" selectedKey={role} onSelectionChange={(k) => setRole(String(k) as StaffRole)} className="w-full" triggerClassName="w-full">
            {(Object.keys(STAFF_ROLE_LABEL) as StaffRole[]).map((k) => <SelectItem key={k} id={k} textValue={STAFF_ROLE_LABEL[k]}>{STAFF_ROLE_LABEL[k]}</SelectItem>)}
          </Select>
        </form>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>انصراف</Button>
        <Button type="submit" form="invite-form" disabled={!valid} leadingIcon={RiSendPlaneLine}>فرستادن دعوت</Button>
      </ModalFooter>
    </Modal>
  );
}

// ---------- settings ----------
type MockSettings = Settings['mock'];
const MINUTES: { key: keyof MockSettings; label: string }[] = [
  { key: 'listeningMin', label: 'لیسنینگ' },
  { key: 'readingMin', label: 'ریدینگ' },
  { key: 'writingMin', label: 'رایتینگ' },
  { key: 'graceMin', label: 'فرصت ورود دیرهنگام' },
];
const MONEY: { key: keyof MockSettings; label: string }[] = [
  { key: 'onDemandPrice', label: 'آزمون آنلاین فوری' },
  { key: 'correctionPrice', label: 'تصحیح رایتینگ' },
  { key: 'correctionExpressPrice', label: 'تصحیح فوری رایتینگ' },
  { key: 'remarkFee', label: 'درخواست بازبینی' },
];

/** BoardUI's switch card keeps its text on one line; settings copy needs to wrap on phones. */
const Wrap = ({ children }: { children: string }) => <span className="block whitespace-normal">{children}</span>;

export function AdminSettings() {
  const me = useApp((s) => s.session?.userId ?? 'sf1');
  const saved = useApp((s) => s.settings.mock);
  const update = useApp((s) => s.updateSettings);
  const [draft, setDraft] = useState<MockSettings>(saved);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const set = <K extends keyof MockSettings>(k: K, v: MockSettings[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const save = () => { update({ mock: draft }, me); toast.success('تنظیمات ذخیره شد'); };

  return (
    <>
      <PageHead title="تنظیمات آزمون" description="زمان بخش‌ها، قانون‌های جلسه، لغو و بازپرداخت، و هزینه خدمات." actions={<Button leadingIcon={RiSave3Line} disabled={!dirty} onClick={save}>ذخیره</Button>} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="زمان بخش‌ها" description="به دقیقه؛ اسپیکینگ نوبت جدا دارد.">
          <div className="grid grid-cols-2 gap-4">
            {MINUTES.map((f) => <NumberField key={f.key} label={f.label} value={draft[f.key] as number} onChange={(v) => set(f.key, v as never)} minValue={0} maxValue={180} />)}
          </div>
        </Card>
        <Card title="جلسه آنلاین" description="وقتی اتصال داوطلب قطع می‌شود چه پیش بیاید.">
          <div className="flex flex-col gap-3">
            <Select label="زمان‌سنج هنگام قطعی" selectedKey={draft.timerOnDisconnect} onSelectionChange={(k) => set('timerOnDisconnect', String(k) as MockSettings['timerOnDisconnect'])} className="w-full" triggerClassName="w-full">
              <SelectItem id="run" textValue="ادامه می‌یابد">ادامه می‌یابد، مثل آزمون واقعی</SelectItem>
              <SelectItem id="pause" textValue="می‌ایستد">می‌ایستد تا داوطلب برگردد</SelectItem>
            </Select>
            <NumberField label="بیشترین دفعه بازگشت به آزمون" value={draft.maxResumes} onChange={(v) => set('maxResumes', v)} minValue={0} maxValue={10} />
            <SwitchCard title="فقط یک دستگاه" description={<Wrap>ورود هم‌زمان از دستگاه دوم بسته است.</Wrap>} isSelected={draft.singleSession} onChange={(v) => set('singleSession', v)} />
          </div>
        </Card>
        <Card title="نتیجه‌ها" description="لیسنینگ و ریدینگ خودکار تصحیح می‌شوند.">
          <div className="flex flex-col gap-3">
            <SwitchCard title="نمره لیسنینگ و ریدینگ بلافاصله" description={<Wrap>داوطلب همان لحظه پایان آزمون این دو نمره را می‌بیند.</Wrap>} isSelected={draft.instantLR} onChange={(v) => set('instantLR', v)} />
            <SwitchCard title="انتشار خودکار کارنامه" description={<Wrap>بعد از تصحیح رایتینگ و اسپیکینگ، بدون تأیید مدیر.</Wrap>} isSelected={draft.autoRelease} onChange={(v) => set('autoRelease', v)} />
          </div>
        </Card>
        <Card title="لغو و بازپرداخت">
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="مهلت لغو (ساعت پیش از آزمون)" value={draft.cancelHours} onChange={(v) => set('cancelHours', v)} minValue={0} maxValue={240} />
            <NumberField label="بازپرداخت (درصد)" value={draft.refundPercent} onChange={(v) => set('refundPercent', v)} minValue={0} maxValue={100} />
          </div>
        </Card>
        <Card title="هزینه خدمات" description="به تومان." className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MONEY.map((f) => <NumberField key={f.key} label={f.label} value={draft[f.key] as number} onChange={(v) => set(f.key, v as never)} minValue={0} step={50_000} hint={toman(draft[f.key] as number)} />)}
          </div>
        </Card>
      </div>
      {dirty ? (
        <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-accent-700 p-3 ps-5 text-white shadow-lg">
          <span className="text-body-medium">تغییرهای ذخیره‌نشده دارید.</span>
          <span className="flex gap-2">
            <Button variant="ghost" size="small" className="!bg-white/10 !text-white" onClick={() => setDraft(saved)}>لغو تغییرها</Button>
            <Button size="small" leadingIcon={RiSave3Line} className="!bg-none !bg-saffron-400 !text-accent-900" onClick={save}>ذخیره</Button>
          </span>
        </div>
      ) : null}
    </>
  );
}
