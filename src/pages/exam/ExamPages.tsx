import { ArrowLeft, ArrowRight, Clock, Printer } from '@gravity-ui/icons';
import { Button } from '@heroui/react';
import { useEffect } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { LogoMark } from '@/components/Logo';
import { Screen, Title } from '@/components/exam/kit';
import { MockRunner } from '@/features/mock/MockRunner';
import { ResultReport } from '@/features/mock/Results';
import { bookingStatus, reportAvailable } from '@/data/status';
import { examType } from '@/data/examTypes';
import { useApp } from '@/store/app';
import { testFor } from '@/store/selectors';
import type { Student } from '@/types';

/** Slim chrome around the pages before and after the exam (the exam itself is full screen). */
export function ExamLayout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);
  return (
    <div className="min-h-dvh bg-canvas text-[#191c22]">
      <header className="sticky top-0 z-30 border-b border-[#191c22]/[0.08] bg-white/85 backdrop-blur-xl print:hidden short:static">
        <div className="mx-auto flex h-14 max-w-[1040px] items-center justify-between gap-3 px-4 sm:px-6 short:h-12">
          <Link to="/" aria-label="خانه زبان کرمانشاه، صفحه اصلی" className="flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-focus">
            <LogoMark className="size-8" />
            <span className="leading-tight">
              <span className="latin block text-[14px] font-extrabold text-[#1762df]">KLS <span className="font-semibold">Exams</span></span>
              <span className="block text-[11.5px] font-semibold text-ink-2">آیلتس و تعیین سطح</span>
            </span>
          </Link>
          <Link to="/" className="flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold text-[#191c22]/75 transition-colors hover:bg-[#191c22]/[0.06] hover:text-[#191c22]">
            <ArrowRight className="size-3.5" />صفحه اصلی
          </Link>
        </div>
      </header>
      <main id="main"><Outlet /></main>
    </div>
  );
}

function useBooking() {
  const { id } = useParams();
  const state = useApp();
  const booking = state.bookings.find((b) => b.id === id);
  const student = state.students.find((s) => s.id === booking?.studentId) as Student | undefined;
  const session = state.mockSessions.find((m) => m.id === booking?.sessionId);
  return { booking, student, session };
}

export function ExamPage() {
  const { booking, student, session } = useBooking();
  const [params] = useSearchParams();
  if (!booking || !student || !session) return <Navigate to="/" replace />;
  if (['awaiting_grading', 'graded', 'released'].includes(booking.status)) return <Navigate to={`/exam/${booking.id}/result`} replace />;
  // A booked exam that is not due yet (or happens at the center) shows its entry pass;
  // ?start=1 opens the exam environment anyway (prototype).
  const kind = examType(booking.kind ?? 'full_online');
  const written = (booking.skills ?? kind.skills).some((s) => s !== 'speaking');
  const notYet = new Date(session.at).getTime() - Date.now() > 5 * 60_000;
  if (!written || (!booking.attempt && (kind.atCenter || notYet) && params.get('start') !== '1')) return <Navigate to={`/exam/${booking.id}/pass`} replace />;
  if (!['confirmed', 'in_progress'].includes(bookingStatus(booking))) return <Navigate to="/" replace />;
  return <MockRunner booking={booking} test={testFor(booking, session)} student={student} />;
}

export function ExamResultPage() {
  const { booking, student, session } = useBooking();
  const navigate = useNavigate();
  if (!booking || !student) return <Navigate to="/" replace />;
  if (!['awaiting_grading', 'graded', 'released'].includes(booking.status)) return <Navigate to={`/exam/${booking.id}`} replace />;
  if (!reportAvailable(booking)) {
    const reason = booking.attempt?.endReason;
    return (
      <Screen width="sm" className="grid place-items-center">
        <section role="status" className="w-full rounded-3xl border border-border bg-white px-6 py-12 text-center shadow-sm sm:p-14">
          <div className="mx-auto grid size-16 place-items-center rounded-[22px] bg-accent-soft text-accent">
            <Clock className="size-8" aria-hidden />
          </div>
          <h1 className="mt-6 text-2xl font-bold">در انتظار اعلام نتیجه</h1>
          <p className="mx-auto mt-3 max-w-sm leading-8 text-muted">
            {reason === 'timeout' ? 'زمان آزمون تمام شد و پاسخ‌ها ذخیره شدند.' : reason === 'connection' ? 'پس از قطع اتصال، پاسخ‌های شما ذخیره شدند.' : 'آزمون شما ثبت شد.'}
            {' '}پس از تکمیل تصحیح، همه نمره‌ها را یکجا در بخش کارنامه‌ها می‌بینید.
          </p>
          <Button className="mt-8" onPress={() => navigate('/me')}>بازگشت به پنل داوطلب<ArrowLeft /></Button>
        </section>
      </Screen>
    );
  }
  const bar = (
    <>
      <Button variant="secondary" isIconOnly className="sm:hidden" aria-label="چاپ کارنامه" onPress={() => window.print()}><Printer /></Button>
      <Button variant="secondary" className="max-sm:hidden" onPress={() => window.print()}><Printer />چاپ کارنامه</Button>
      <span className="flex-1 max-sm:hidden" />
      <Button size="lg" className="max-sm:flex-1" onPress={() => navigate('/exam')}>شروع آزمون تازه<ArrowLeft /></Button>
    </>
  );
  return (
    <Screen width="lg" bar={bar}>
      <Title eyebrow="آزمون‌های خانه زبان کرمانشاه" title="کارنامه آزمون آزمایشی" className="mb-6 short:mb-4" />
      <ResultReport booking={booking} session={session} student={student} />
    </Screen>
  );
}
