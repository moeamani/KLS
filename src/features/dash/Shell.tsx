import { useEffect, useState, type ReactNode } from 'react';
import { matchPath, Navigate, Outlet, useLocation } from 'react-router';
import { RiMenuLine } from '@remixicon/react';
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
      <div className="flex min-h-dvh">
        <div className="sticky top-0 hidden h-dvh shrink-0 py-3 ps-3 lg:block">
          <Sidebar role={role} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Phones and tablets: a slim bar with the section name; the sidebar opens as a drawer. */}
          <div className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-separator-border bg-background-full/90 px-3 backdrop-blur-md lg:hidden">
            <button
              type="button"
              aria-label="منو"
              aria-expanded={menu}
              onClick={() => setMenu(true)}
              className="grid size-10 place-items-center rounded-full text-foreground-icon-primary outline-none hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              <RiMenuLine className="size-5" aria-hidden />
            </button>
            <p className="min-w-0 flex-1 truncate text-headline-semibold text-text-primary">{title}</p>
            <LogoMark className="size-8" />
          </div>
          <Drawer isOpen={menu} onOpenChange={setMenu} placement="start" size="sm" aria-label="منو" className="!p-0">
            <Sidebar role={role} mobile onClose={() => setMenu(false)} />
          </Drawer>

          <main className="mx-auto flex w-full max-w-[1240px] min-w-0 flex-1 flex-col gap-5 px-4 pt-4 pb-12 sm:gap-6 sm:px-6 lg:px-8 lg:pt-7">
            <Outlet />
          </main>
        </div>
      </div>
    </DashScope>
  );
}
