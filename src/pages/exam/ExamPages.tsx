import { RiArrowRightLine, RiPrinterLine, RiTimeLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { DirectionProvider } from '@/components/foundations/direction/direction';
import { useEffect } from 'react';
import { Navigate, Outlet, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { SiteHeader } from '@/components/site/SiteHeader';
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
    <DirectionProvider locale="fa-IR">
      <div className="bui min-h-dvh bg-background-full text-text-primary">
        <SiteHeader />
        <main id="main"><Outlet /></main>
      </div>
    </DirectionProvider>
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
        <section role="status" className="grid w-full justify-items-center gap-4 rounded-3xl border border-border-button-default bg-background-primary-default px-6 py-12 text-center sm:p-14">
          <div className="grid size-14 place-items-center rounded-2xl bg-accent-100 text-accent-700">
            <RiTimeLine className="size-7" aria-hidden />
          </div>
          <h1 className="text-title-1-semibold">در انتظار اعلام نتیجه</h1>
          <p className="max-w-sm text-body-regular text-text-secondary">
            {reason === 'timeout' ? 'زمان آزمون تمام شد و پاسخ‌ها ذخیره شدند.' : reason === 'connection' ? 'پس از قطع اتصال، پاسخ‌های شما ذخیره شدند.' : 'آزمون شما ثبت شد.'}
            {' '}پس از تکمیل تصحیح، همه نمره‌ها را یکجا در بخش کارنامه‌ها می‌بینید.
          </p>
          <Button className="mt-2" trailingIcon={RiArrowRightLine} onClick={() => navigate('/me')}>بازگشت به پنل داوطلب</Button>
        </section>
      </Screen>
    );
  }
  const bar = (
    <>
      <Button variant="secondary" iconOnly className="sm:hidden" leadingIcon={RiPrinterLine} aria-label="چاپ کارنامه" onClick={() => window.print()} />
      <Button variant="secondary" className="max-sm:hidden" leadingIcon={RiPrinterLine} onClick={() => window.print()}>چاپ کارنامه</Button>
      <span className="flex-1 max-sm:hidden" />
      <Button className="h-10 max-sm:flex-1" trailingIcon={RiArrowRightLine} onClick={() => navigate('/exam')}>شروع آزمون تازه</Button>
    </>
  );
  return (
    <Screen width="lg" bar={bar}>
      <Title eyebrow="آزمون‌های خانه زبان کرمانشاه" title="کارنامه آزمون آزمایشی" className="mb-6 short:mb-4" />
      <ResultReport booking={booking} session={session} student={student} />
    </Screen>
  );
}
