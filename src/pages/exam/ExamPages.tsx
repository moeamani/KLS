import { RiArrowRightLine, RiHome5Line, RiPrinterLine, RiTicketLine, RiTimeLine } from '@remixicon/react';
import { Button, ButtonLink } from '@/components/base/buttons/button';
import { DirectionProvider } from '@/components/foundations/direction/direction';
import { useEffect } from 'react';
import { Link, Navigate, Outlet, useHref, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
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
  const home = useHref('/');
  const exams = useHref('/exam');
  return (
    <DirectionProvider locale="fa-IR">
      <div className="bui min-h-dvh bg-background-full text-text-primary">
        <header className="sticky top-0 z-30 border-b border-separator-border bg-background-primary-default print:hidden short:static">
          <div className="mx-auto flex h-14 max-w-[1184px] items-center justify-between gap-3 px-4 sm:px-6 short:h-12">
            <Link to="/" aria-label="خانه زبان کرمانشاه، صفحه اصلی" className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
              <LogoMark className="size-8" />
              <span className="grid"><span className="latin text-body-semibold">KLS Exams</span><span className="text-caption-1-medium text-text-secondary">خانه زبان کرمانشاه</span></span>
            </Link>
            <nav className="flex items-center gap-2" aria-label="آزمون">
              {pathname !== '/exam' && <ButtonLink href={exams} variant="secondary" size="small" leadingIcon={RiTicketLine}>آزمون‌ها</ButtonLink>}
              <ButtonLink href={home} variant="secondary" size="small" iconOnly aria-label="صفحه اصلی" leadingIcon={RiHome5Line} />
            </nav>
          </div>
        </header>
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
