import { I18nProvider, RouterProvider as AriaRouterProvider, Toast } from '@heroui/react';
import { MotionConfig } from 'motion/react';
import { createHashRouter, Outlet, useHref, useNavigate } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { ChooseExamPage } from '@/pages/exam/ChooseExam';
import { ExamLayout, ExamPage, ExamResultPage } from '@/pages/exam/ExamPages';
import { ExamPassPage } from '@/pages/exam/ExamPass';
import { PlacementPage } from '@/pages/exam/Placement';
import { LandingPage } from '@/pages/Landing';
import { NotFoundPage } from '@/pages/NotFound';

// The IELTS branch: a landing page and the mock exam (start, take, finish, result). Nothing else.

function Root() {
  const navigate = useNavigate();
  return (
    <AriaRouterProvider navigate={(to) => navigate(to)} useHref={useHref}>
      <Outlet />
      <Toast.Provider placement="bottom" />
    </AriaRouterProvider>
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
