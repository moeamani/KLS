import { I18nProvider, RouterProvider as AriaRouterProvider, Toast } from '@heroui/react';
import { MotionConfig } from 'motion/react';
import { createHashRouter, Outlet, useHref, useNavigate } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { ExamLayout, ExamPage, ExamResultPage, StartExamPage } from '@/pages/exam/ExamPages';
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
      { path: 'exam', element: <StartExamPage /> },
      {
        element: <ExamLayout />,
        children: [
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
