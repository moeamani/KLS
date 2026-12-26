import { lazy, Suspense, type ComponentType } from 'react';
import { I18nProvider, RouterProvider as AriaRouterProvider, Toast } from '@heroui/react';
import { MotionConfig } from 'motion/react';
import { Direction } from 'radix-ui';
import { createHashRouter, Outlet, useHref, useNavigate } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { Toaster } from '@/components/shadcn/sonner';
import { ChooseExamPage } from '@/pages/exam/ChooseExam';
import { ExamLayout, ExamPage, ExamResultPage } from '@/pages/exam/ExamPages';
import { ExamPassPage } from '@/pages/exam/ExamPass';
import { PlacementPage } from '@/pages/exam/Placement';
import { LandingPage } from '@/pages/Landing';
import { NotFoundPage } from '@/pages/NotFound';
import type { Role } from '@/features/dash/roles';

// The IELTS branch: the landing page, the mock exam (start, take, finish, result) and the dashboards
// for the four people around it: candidates, examiners, exam authors and the exam admin.

// The dashboards are their own chunk, fetched the first time someone opens one.
type Dash = typeof import('@/pages/dash');
const loadDash = () => import('@/pages/dash');
const DashLayout = lazy(() => loadDash().then((m) => ({ default: m.DashLayout })));
const page = (name: Exclude<keyof Dash, 'DashLayout'>) => {
  const Page = lazy(() => loadDash().then((m) => ({ default: m[name] as ComponentType })));
  return <Suspense fallback={null}><Page /></Suspense>;
};
const panel = (role: Role) => (
  <Suspense fallback={<div className="min-h-dvh bg-subtle" />}>
    <DashLayout role={role} />
  </Suspense>
);

function Root() {
  const navigate = useNavigate();
  return (
    <Direction.Provider dir="rtl">
      <AriaRouterProvider navigate={(to) => navigate(to)} useHref={useHref}>
        <Outlet />
        <Toast.Provider placement="bottom" />
        <Toaster />
      </AriaRouterProvider>
    </Direction.Provider>
  );
}

const router = createHashRouter([
  {
    element: <Root />,
    children: [
      { index: true, element: <LandingPage /> },
      {
        element: <ExamLayout />,
        children: [
          { path: 'exam', element: <ChooseExamPage /> },
          { path: 'exam/placement', element: <PlacementPage /> },
          { path: 'exam/:id/pass', element: <ExamPassPage /> },
          { path: 'exam/:id', element: <ExamPage /> },
          { path: 'exam/:id/result', element: <ExamResultPage /> },
        ],
      },
      { path: 'login', element: page('LoginPage') },
      {
        path: 'me',
        element: panel('candidate'),
        children: [
          { index: true, element: page('CandidateHome') },
          { path: 'exams', element: page('CandidateExams') },
          { path: 'results', element: page('CandidateResults') },
        ],
      },
      {
        path: 'examiner',
        element: panel('examiner'),
        children: [
          { index: true, element: page('ExaminerHome') },
          { path: 'writing', element: page('ExaminerWriting') },
          { path: 'writing/:id', element: page('ExaminerWritingGrade') },
          { path: 'speaking', element: page('ExaminerSpeaking') },
          { path: 'speaking/:id', element: page('ExaminerSpeakingGrade') },
        ],
      },
      {
        path: 'author',
        element: panel('author'),
        children: [
          { index: true, element: page('AuthorHome') },
          { path: 'tests', element: page('AuthorTests') },
          { path: 'tests/:id', element: page('AuthorEditor') },
        ],
      },
      {
        path: 'admin',
        element: panel('admin'),
        children: [
          { index: true, element: page('AdminHome') },
          { path: 'bookings', element: page('AdminBookings') },
          { path: 'sessions', element: page('AdminSessions') },
          { path: 'candidates', element: page('AdminCandidates') },
          { path: 'team', element: page('AdminTeam') },
          { path: 'settings', element: page('AdminSettings') },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function App() {
  return (
    <I18nProvider locale="fa-IR">
      <MotionConfig reducedMotion="user">
        <RouterProvider router={router} />
      </MotionConfig>
    </I18nProvider>
  );
}
