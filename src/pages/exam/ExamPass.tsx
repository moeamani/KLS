import { ArrowLeft, Clock, MapPin, Microphone, Printer } from '@gravity-ui/icons';
import { Button } from '@heroui/react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { DitherSwap } from '@/components/DitherSwap';
import { Panel, Screen, Ticket, Title } from '@/components/exam/kit';
import { examType, SKILL_INFO, SKILL_LABEL, type Skill } from '@/data/examTypes';
import { MODULE_LABEL } from '@/data/status';
import { formatDateTime } from '@/lib/dates';
import { faNumber } from '@/lib/format';
import { useApp } from '@/store/app';

// The entry pass for a booked exam: what, when, where, and what to bring.

const WRITTEN: Skill[] = ['listening', 'reading', 'writing'];

export function ExamPassPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const booking = useApp((s) => s.bookings.find((b) => b.id === id));
  const session = useApp((s) => s.mockSessions.find((m) => m.id === booking?.sessionId));
  const student = useApp((s) => s.students.find((x) => x.id === booking?.studentId));
  const slot = session?.slots.find((x) => x.id === booking?.slotId);
  const examiner = useApp((s) => s.teachers.find((t) => t.id === slot?.examinerId));
  if (!booking || !session || !student) return <Navigate to="/exam" replace />;

  const type = examType(booking.kind ?? 'full_online');
  const skills = booking.skills ?? type.skills;
  const written = skills.filter((s) => WRITTEN.includes(s));
  const center = type.atCenter;
  const writtenMinutes = written.reduce((sum, s) => sum + SKILL_INFO[s].minutes, 0);
  const bring = center
    ? ['کارت ملی یا گذرنامه (همان مدرکی که با آن ثبت‌نام کردید)', ...(booking.kind === 'full_paper' ? ['مداد، پاک‌کن و تراش'] : []), '۳۰ دقیقه زودتر برای پذیرش و تحویل تلفن همراه']
    : ['هدفون و اینترنت پایدار', ...(skills.includes('speaking') ? ['دوربین و میکروفون برای جلسه Speaking'] : []), 'یک اتاق آرام برای کل زمان آزمون'];

  const canTry = written.length > 0 && booking.kind !== 'full_paper';
  const rows = [
    ...(written.length ? [{ id: 'w', icon: Clock, title: written.map((s) => SKILL_LABEL[s]).join(' · '), detail: `${formatDateTime(session.at)} · ${faNumber(writtenMinutes)} دقیقه · ${center ? 'سالن کامپیوتر مؤسسه' : 'آنلاین در سایت'}` }] : []),
    ...(skills.includes('speaking') ? [{ id: 's', icon: Microphone, title: 'Speaking', detail: `${slot ? formatDateTime(slot.at) : 'زمان آن پیامک می‌شود'} · ۱۵ دقیقه · ${booking.speakingMode === 'center' ? 'حضوری' : 'جلسه تصویری'}${examiner ? ` با ${examiner.name}` : ''}` }] : []),
  ];
  const bar = (
    <>
      <Button variant="secondary" isIconOnly className="sm:hidden" aria-label="چاپ کارت ورود" onPress={() => window.print()}><Printer /></Button>
      <Button variant="secondary" className="max-sm:hidden" onPress={() => window.print()}><Printer />چاپ کارت ورود</Button>
      <span className="flex-1 max-sm:hidden" />
      {canTry
        ? <Button size="lg" className="max-sm:flex-1" onPress={() => navigate(`/exam/${booking.id}?start=1`)}>دیدن محیط آزمون<ArrowLeft /></Button>
        : <Button size="lg" className="max-sm:flex-1" onPress={() => navigate('/')}>صفحه اصلی<ArrowLeft /></Button>}
    </>
  );

  return (
    <Screen width="sm" bar={bar}>
      <Title eyebrow="نوبت شما رزرو شد" title="کارت ورود به آزمون" sub={`کارت را نگه دارید. یادآوری پیامکی ۲۴ ساعت قبل از آزمون ${center ? 'همراه آدرس سالن' : 'همراه لینک ورود'} برایتان فرستاده می‌شود.`} />

      <DitherSwap swapKey={booking.id} appear duration={1400} className="mt-6 rounded-[28px] short:mt-4">
        <Ticket head={
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="latin w-fit text-[11.5px] font-semibold tracking-[0.18em] text-white/60">ENTRY PASS · {booking.module === 'academic' ? 'ACADEMIC' : 'GENERAL TRAINING'}</div>
              <div className="mt-1.5 text-[19px] leading-8 font-black sm:text-[22px]">{type.title}{booking.kind === 'single' ? <> · <span className="latin">{SKILL_LABEL[skills[0]]}</span></> : null}</div>
              <div className="mt-0.5 truncate text-[13px] text-white/70">{student.name} · {MODULE_LABEL[booking.module]}</div>
            </div>
            <div className="shrink-0 text-end">
              <div className="text-[12px] text-white/60">کد ورود</div>
              <div className="latin text-[24px] leading-9 font-black tracking-wider text-[#f2b54a]">{booking.code}</div>
            </div>
          </div>
        }>
          <ol className="grid gap-4">
            {rows.map((r) => (
              <li key={r.id} className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10"><r.icon className="size-[18px] text-[#f2b54a]" /></span>
                <div className="min-w-0 flex-1">
                  <div className="latin w-fit text-[14.5px] font-bold">{r.title}</div>
                  <div className="mt-0.5 text-[12.5px] leading-6 text-white/75">{r.detail}</div>
                </div>
              </li>
            ))}
          </ol>
          {center || booking.speakingMode === 'center' ? (
            <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-4 text-[13px] text-white/85"><MapPin className="size-4 shrink-0 text-[#f2b54a]" />خانه زبان کرمانشاه</div>
          ) : null}
        </Ticket>
      </DitherSwap>

      <Panel className="mt-4">
        <h2 className="text-[15.5px] font-black text-[#1e1f63]">همراه داشته باشید</h2>
        <ul className="mt-3 grid gap-2">
          {bring.map((b) => (
            <li key={b} className="flex gap-3 text-[14px] leading-7 text-ink-2">
              <span aria-hidden className="mt-[11px] size-1.5 shrink-0 rounded-full bg-[#e3961a]" />
              <span className="min-w-0">{b}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 border-t border-[#1e1f63]/[0.07] pt-3 text-[12.5px] leading-6 text-muted">تا ۴۸ ساعت قبل از آزمون می‌توانید نوبت را تغییر دهید یا لغو کنید.</p>
      </Panel>
      {canTry ? <p className="no-print mt-3 px-1 text-[12px] leading-6 text-muted">نمونه اولیه: آزمون را همین حالا و در همان محیطی که روز آزمون می‌بینید امتحان کنید.</p> : null}
    </Screen>
  );
}
