import { useEffect, useState, type ReactNode } from 'react';
import { matchPath, Navigate, Outlet, useLocation } from 'react-router';
import { RiMenuLine, RiHome5Line, RiArrowLeftSLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { Drawer } from '@/components/base/drawer/drawer';
import { Toaster } from '@/components/base/toast/toast';
import { DirectionProvider } from '@/components/foundations/direction/direction';
import { LogoMark } from '@/components/Logo';
import { useApp } from '@/store/app';
import { NAV, ROLES, roleOfPanel, type Role } from './roles';
import { Sidebar } from './Sidebar';

/** The BoardUI scope: Persian RTL for React Aria, the page ground and the dashboard-only form rules. */
export function DashScope({ children }: { children: ReactNode }) {
  return (
    <DirectionProvider locale="fa-IR">
      <div className="bui min-h-dvh bg-background-full text-text-primary">
        {children}
        <Toaster position="bottom-start" aria-label="اعلان‌ها" closeLabel="بستن" />
      </div>
    </DirectionProvider>
  );
}

/** Signed in with the right role, or sent to sign-in with the way back. */
export function DashLayout({ role }: { role: Role }) {
  const session = useApp((s) => s.session);
  const location = useLocation();
  const [menu, setMenu] = useState(false);
  const current = [...NAV[role]].reverse().find((n) => matchPath({ path: n.to, end: Boolean(n.end) }, location.pathname))
    ?? NAV[role].find((n) => location.pathname.startsWith(n.to) && !n.end);
  const title = current?.label ?? ROLES[role].title;

  useEffect(() => {
    document.title = `${title} · پنل ${ROLES[role].title} · KLS`;
  }, [title, role]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  if (roleOfPanel(session?.panel) !== role) {
    return <Navigate to={`/login?role=${role}&next=${encodeURIComponent(location.pathname)}`} replace />;
  }

  return (
    <DashScope>
      <div className="workspace-layout flex min-h-dvh">
        <div className="sticky top-0 hidden h-dvh shrink-0 lg:block">
          <Sidebar role={role} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-separator-border bg-background-primary-default px-4 sm:px-6">
            <Button type="button" className="lg:hidden" variant="secondary" leadingIcon={RiMenuLine} iconOnly aria-label="منو" aria-expanded={menu} onClick={() => setMenu(true)} />
            <div className="flex min-w-0 flex-1 items-center gap-2 text-body-medium">
              <RiHome5Line className="size-4 shrink-0 text-text-tertiary" aria-hidden />
              <span className="hidden text-text-secondary sm:inline">پنل {ROLES[role].title}</span>
              <RiArrowLeftSLine className="hidden size-4 shrink-0 text-text-tertiary sm:block" aria-hidden />
              <span className="truncate text-text-primary">{title}</span>
            </div>
            <LogoMark className="size-7 lg:hidden" />
          </header>
          <Drawer isOpen={menu} onOpenChange={setMenu} placement="start" size="sm" aria-label="منو" className="!p-0">
            <Sidebar role={role} mobile onClose={() => setMenu(false)} />
          </Drawer>

          <main className="mx-auto flex w-full max-w-[1320px] min-w-0 flex-1 flex-col gap-5 px-4 pt-5 pb-12 sm:gap-6 sm:px-6 lg:px-8 lg:pt-8">
            <Outlet />
          </main>
        </div>
      </div>
    </DashScope>
  );
}
