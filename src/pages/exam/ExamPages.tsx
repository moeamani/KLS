import { ArrowRight, Printer } from '@gravity-ui/icons';
import { Alert, Button, Spinner } from '@heroui/react';
import { useEffect, useRef } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { Logo } from '@/components/Logo';
import { Page, PageHeader } from '@/components/ui/Page';
import { MockRunner } from '@/features/mock/MockRunner';
import { ResultReport } from '@/features/mock/Results';
import { bookingStatus } from '@/data/status';
import { useApp } from '@/store/app';
import { testFor } from '@/store/selectors';
import type { Student } from '@/types';

/** Signs in as the sample candidate and opens a fresh, paid instant mock. */
export function StartExamPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const app = useApp.getState();
    if (app.session?.panel !== 'student') app.login('student', 'st1');
    const studentId = useApp.getState().session!.userId;
    const id = useApp.getState().demoMock(studentId, params.get('module') === 'general' ? 'general' : 'academic');
    navigate(id ? `/exam/${id}` : '/', { replace: true });
  }, [navigate, params]);
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas">
      <div className="grid justify-items-center gap-3 text-sm text-muted"><Spinner />آزمون شما آماده می‌شود…</div>
    </div>
  );
}

/** Light chrome around the briefing, finish and result pages (the exam itself is full screen). */
export function ExamLayout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);
  return (
    <div className="min-h-dvh bg-canvas">
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur print:hidden">
        <div className="mx-auto flex h-14 max-w-[1080px] items-center justify-between gap-3 px-4 sm:px-8">
          <Link to="/" aria-label="صفحه اصلی" className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-focus"><Logo caption="آزمون آزمایشی آیلتس" /></Link>
          <Link to="/" className="flex items-center gap-1 text-[13px] font-semibold text-ink-2 hover:text-foreground"><ArrowRight className="size-3.5" />صفحه اصلی</Link>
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
  if (!booking || !student || !session) return <Navigate to="/" replace />;
  if (!['confirmed', 'in_progress', 'awaiting_grading', 'released'].includes(bookingStatus(booking))) return <Navigate to="/" replace />;
  return <MockRunner booking={booking} test={testFor(booking, session)} student={student} />;
}

export function ExamResultPage() {
  const { booking, student, session } = useBooking();
  const navigate = useNavigate();
  if (!booking || !student) return <Navigate to="/" replace />;
  if (!booking.attempt?.submittedAt) return <Navigate to={`/exam/${booking.id}`} replace />;
  const pending = booking.status !== 'released';
  return (
    <Page>
      <PageHeader
        title="کارنامه آزمون آزمایشی"
        actions={
          <div className="no-print flex flex-wrap gap-2">
            <Button variant="secondary" onPress={() => window.print()}><Printer />چاپ کارنامه</Button>
            <Button onPress={() => navigate('/exam')}>شروع آزمون تازه</Button>
          </div>
        }
      />
      {pending ? (
        <Alert status="accent" className="mb-4"><Alert.Content><Alert.Title>نمره Writing و Speaking هنوز ثبت نشده است</Alert.Title><Alert.Description>نمره Listening و Reading و پاسخ‌نامه آماده است. کارنامه کامل بعد از تصحیح Writing و برگزاری Speaking منتشر می‌شود و پیامک می‌گیرید.</Alert.Description></Alert.Content></Alert>
      ) : null}
      <ResultReport booking={booking} session={session} student={student} />
    </Page>
  );
}
