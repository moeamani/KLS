import { ArrowLeft, CircleCheckFill, Clock, MapPin, Printer } from '@gravity-ui/icons';
import { Button, Card } from '@heroui/react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { DitherSwap } from '@/components/DitherSwap';
import { Page } from '@/components/ui/Page';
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

  return (
    <Page width="narrow">
      <div className="grid gap-5">
        <div className="flex flex-col items-center pt-2 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-success-soft text-success"><CircleCheckFill className="size-7" /></span>
          <h1 className="mt-4 text-[22px] font-bold">نوبت شما رزرو شد</h1>
          <p className="mt-2 max-w-md text-sm leading-7 text-ink-2">کارت ورود را نگه دارید. یادآوری پیامکی ۲۴ ساعت قبل از آزمون {center ? 'و آدرس سالن' : 'همراه لینک ورود'} برایتان فرستاده می‌شود.</p>
        </div>

        <DitherSwap swapKey={booking.id} appear duration={1400} className="overflow-hidden rounded-2xl">
          <div className="rounded-2xl bg-[var(--kl-blue-600)] p-5 text-white shadow-[0_12px_32px_rgb(47_49_148/0.25)] sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="latin w-fit text-[11.5px] font-semibold tracking-[0.18em] text-white/65">ENTRY PASS · {booking.module === 'academic' ? 'ACADEMIC' : 'GENERAL TRAINING'}</div>
                <div className="mt-1.5 text-xl font-extrabold">{type.title}{booking.kind === 'single' ? <> · <span className="ltr">{SKILL_LABEL[skills[0]]}</span></> : null}</div>
                <div className="mt-1 text-[13px] text-white/75">{student.name} · {MODULE_LABEL[booking.module]}</div>
              </div>
              <div className="text-end">
                <div className="text-[12px] text-white/65">کد ورود</div>
                <div className="latin text-[26px] leading-9 font-extrabold tracking-wider">{booking.code}</div>
              </div>
            </div>
            <ol className="mt-5 grid gap-2">
              {written.length ? (
                <li className="flex items-center gap-3 rounded-xl bg-white/[0.09] p-3.5 ring-1 ring-white/15 ring-inset">
                  <Clock className="size-5 shrink-0 text-[var(--kl-saffron-200)]" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-bold"><span className="ltr">{written.map((s) => SKILL_LABEL[s]).join(' · ')}</span></div>
                    <div className="mt-0.5 text-[12.5px] text-white/75">{formatDateTime(session.at)} · {faNumber(writtenMinutes)} دقیقه · {center ? 'سالن کامپیوتر مؤسسه' : 'آنلاین در سایت'}</div>
                  </div>
                </li>
              ) : null}
              {skills.includes('speaking') ? (
                <li className="flex items-center gap-3 rounded-xl bg-white/[0.09] p-3.5 ring-1 ring-white/15 ring-inset">
                  <Clock className="size-5 shrink-0 text-[var(--kl-saffron-200)]" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-bold"><span className="ltr">Speaking</span></div>
                    <div className="mt-0.5 text-[12.5px] text-white/75">{slot ? formatDateTime(slot.at) : 'زمان آن پیامک می‌شود'} · ۱۵ دقیقه · {booking.speakingMode === 'center' ? 'حضوری' : 'جلسه تصویری'}{examiner ? ` با ${examiner.name}` : ''}</div>
                  </div>
                </li>
              ) : null}
            </ol>
            {center || booking.speakingMode === 'center' ? (
              <div className="mt-3 flex items-center gap-2 text-[13px] text-white/85"><MapPin className="size-4 shrink-0" />خانه زبان کرمانشاه</div>
            ) : null}
          </div>
        </DitherSwap>

        <Card className="p-4 sm:p-5">
          <h2 className="text-[15px] font-bold">همراه داشته باشید</h2>
          <ul className="mt-3 grid gap-2 text-sm leading-7 text-ink-2">
            {bring.map((b) => <li key={b} className="flex gap-2"><CircleCheckFill className="mt-1.5 size-4 shrink-0 text-accent" />{b}</li>)}
          </ul>
          <p className="mt-3 border-t border-separator pt-3 text-[12.5px] leading-6 text-muted">تا ۴۸ ساعت قبل از آزمون می‌توانید نوبت را تغییر دهید یا لغو کنید.</p>
        </Card>

        <div className="no-print flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
          <Button variant="tertiary" onPress={() => navigate('/')}>صفحه اصلی</Button>
          <Button variant="secondary" onPress={() => window.print()}><Printer />چاپ کارت ورود</Button>
          {written.length && booking.kind !== 'full_paper' ? (
            <Button onPress={() => navigate(`/exam/${booking.id}?start=1`)}>دیدن محیط آزمون<ArrowLeft /></Button>
          ) : null}
        </div>
        {written.length && booking.kind !== 'full_paper' ? <p className="no-print -mt-2 text-center text-[12px] text-muted">نمونه اولیه: آزمون را همین حالا و در همان محیطی که روز آزمون می‌بینید امتحان کنید.</p> : null}
      </div>
    </Page>
  );
}
