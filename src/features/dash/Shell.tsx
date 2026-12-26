import { useEffect, useState } from 'react';
import { matchPath, Navigate, Outlet, useLocation } from 'react-router';
import { RiMenuLine, RiHome5Line, RiArrowLeftSLine } from '@remixicon/react';
import { Button } from '@/components/shadcn/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/shadcn/sheet';
import { LogoMark } from '@/components/Logo';
import { useApp } from '@/store/app';
import { NAV, ROLES, roleOfPanel, type Role } from './roles';
import { Sidebar } from './Sidebar';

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
    setMenu(false);
  }, [location.pathname]);

  if (roleOfPanel(session?.panel) !== role) {
    return <Navigate to={`/login?role=${role}&next=${encodeURIComponent(location.pathname)}`} replace />;
  }

  return (
    <div className="dash flex min-h-dvh bg-subtle text-foreground">
      <div className="sticky top-0 hidden h-dvh shrink-0 lg:block">
        <Sidebar role={role} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-card/80 sm:px-6">
          <Button type="button" className="lg:hidden" variant="outline" size="icon" aria-label="منو" aria-expanded={menu} onClick={() => setMenu(true)}>
            <RiMenuLine aria-hidden />
          </Button>
          <nav aria-label="مسیر" className="flex min-w-0 flex-1 items-center gap-2 text-body-medium">
            <RiHome5Line className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="hidden text-muted-foreground sm:inline">پنل {ROLES[role].title}</span>
            <RiArrowLeftSLine className="hidden size-4 shrink-0 text-muted-foreground/70 sm:block" aria-hidden />
            <span className="truncate font-semibold text-foreground" aria-current="page">{title}</span>
          </nav>
          <LogoMark className="size-7 lg:hidden" />
        </header>

        <Sheet open={menu} onOpenChange={setMenu}>
          <SheetContent side="right" showCloseButton={false} className="w-[300px] gap-0 p-0 sm:max-w-[300px]">
            <SheetTitle className="sr-only">منوی پنل {ROLES[role].title}</SheetTitle>
            <SheetDescription className="sr-only">بخش‌های پنل و حساب کاربری</SheetDescription>
            <Sidebar role={role} mobile onClose={() => setMenu(false)} />
          </SheetContent>
        </Sheet>

        <main className="mx-auto flex w-full max-w-[1320px] min-w-0 flex-1 flex-col gap-5 px-4 pt-5 pb-12 sm:gap-6 sm:px-6 lg:px-8 lg:pt-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
