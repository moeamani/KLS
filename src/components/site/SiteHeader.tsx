import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import {
  RiArrowLeftSLine, RiDashboardLine, RiExchangeLine, RiLoginBoxLine, RiLogoutBoxRLine, RiMenuLine, RiPhoneLine, RiTicket2Line,
} from '@remixicon/react';
import { LogoMark } from '@/components/Logo';
import { Avatar, AvatarFallback } from '@/components/shadcn/avatar';
import { Button } from '@/components/shadcn/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/shadcn/dropdown-menu';
import { Separator } from '@/components/shadcn/separator';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/shadcn/sheet';
import { LoginDialog } from '@/features/auth/LoginDialog';
import { ROLES, roleOfPanel } from '@/features/dash/roles';
import { initials } from '@/lib/format';
import { cn } from '@/lib/utils';
import { PHONES } from '@/pages/landing/content';
import { useApp, useSessionUser } from '@/store/app';
import { useUi } from '@/store/ui';
import { SECTIONS, useActiveSection, useGoToSection } from './sections';

function Brand() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30" aria-label="خانه زبان کرمانشاه، صفحه اصلی">
      <LogoMark className="size-8" />
      <span className="grid leading-tight">
        <span className="text-body-semibold text-card-foreground">خانه زبان کرمانشاه</span>
        <span className="latin text-caption-1-medium text-muted-foreground">KLS School</span>
      </span>
    </Link>
  );
}

/** Signed-in: who you are, your panel, switch role, sign out. */
function AccountMenu() {
  const navigate = useNavigate();
  const session = useApp((s) => s.session);
  const logout = useApp((s) => s.logout);
  const openLogin = useUi((s) => s.openLogin);
  const user = useSessionUser();
  const role = roleOfPanel(session?.panel);
  if (!role) return null;
  const info = ROLES[role];
  const name = user?.name ?? info.title;
  return (
    <div className="flex items-center gap-2">
      <Button asChild variant="outline" className="hidden sm:inline-flex">
        <Link to={info.base}><RiDashboardLine aria-hidden />پنل {info.title}</Link>
      </Button>
      <DropdownMenu dir="rtl">
        <DropdownMenuTrigger asChild>
          <button type="button" aria-label="حساب کاربری" className="cursor-pointer rounded-full outline-none ring-offset-2 transition-shadow focus-visible:ring-[3px] focus-visible:ring-ring/30">
            <Avatar size="lg" className="border border-border"><AvatarFallback>{initials(name)}</AvatarFallback></Avatar>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel className="grid gap-0.5">
            <span className="truncate">{name}</span>
            <span className="text-caption-1-regular text-muted-foreground">{info.title}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onSelect={() => navigate(info.base)}><RiDashboardLine aria-hidden />پنل {info.title}</DropdownMenuItem>
            {role === 'candidate' ? <DropdownMenuItem onSelect={() => navigate('/exam')}><RiTicket2Line aria-hidden />رزرو آزمون تازه</DropdownMenuItem> : null}
            <DropdownMenuItem onSelect={() => openLogin({ role })}><RiExchangeLine aria-hidden />ورود با نقش دیگر</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => logout()}><RiLogoutBoxRLine aria-hidden />خروج</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/**
 * The public site's header: landing page, exam booking and results, sign-in and 404.
 * Signing in always starts here: «ورود» opens the sign-in dialog.
 */
export function SiteHeader({ className }: { className?: string }) {
  const { pathname } = useLocation();
  const onLanding = pathname === '/';
  const session = useApp((s) => s.session);
  const signedIn = Boolean(roleOfPanel(session?.panel));
  const openLogin = useUi((s) => s.openLogin);
  const goTo = useGoToSection();
  const active = useActiveSection(onLanding);
  const [menu, setMenu] = useState(false);
  // The live exam takes the whole screen; keep the site chrome out of the way and out of the tab order.
  const focusMode = useUi((s) => s.focusMode);

  return (
    <>
      <header className={cn('sticky top-0 z-40 border-b border-border/80 bg-card/85 backdrop-blur-md supports-[backdrop-filter]:bg-card/75 print:hidden short:static', focusMode && 'hidden', className)}>
        <div className="mx-auto grid h-16 w-[min(100%-2rem,76rem)] short:h-12 grid-cols-[1fr_auto] items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
          <Brand />
          <nav aria-label="منوی اصلی" className="hidden items-center gap-0.5 md:flex">
            {SECTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(item.id)}
                aria-current={active === item.id ? 'true' : undefined}
                className="relative flex h-9 cursor-pointer items-center rounded-lg px-3 text-body-medium text-muted-foreground outline-none transition-colors hover:bg-subtle-strong hover:text-card-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30 aria-[current]:text-card-foreground aria-[current]:after:absolute aria-[current]:after:inset-x-3 aria-[current]:after:-bottom-[13px] aria-[current]:after:h-0.5 aria-[current]:after:rounded-full aria-[current]:after:bg-primary"
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center justify-end gap-2">
            {signedIn ? <AccountMenu /> : (
              <>
                {pathname !== '/login' ? <Button variant="outline" onClick={() => openLogin()}><RiLoginBoxLine aria-hidden />ورود</Button> : null}
                {pathname !== '/exam' ? <Button asChild className="hidden sm:inline-flex"><Link to="/exam">رزرو آزمون</Link></Button> : null}
              </>
            )}
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="منو" aria-expanded={menu} onClick={() => setMenu(true)}>
              <RiMenuLine className="size-5" aria-hidden />
            </Button>
          </div>
        </div>
      </header>

      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetContent side="right" className="gap-0">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="flex items-center gap-2.5"><LogoMark className="size-7" />خانه زبان کرمانشاه</SheetTitle>
            <SheetDescription className="sr-only">منوی اصلی سایت</SheetDescription>
          </SheetHeader>
          <nav aria-label="منوی اصلی" className="grid gap-1 p-3">
            {SECTIONS.map((item) => (
              <SheetClose asChild key={item.id}>
                <button type="button" onClick={() => goTo(item.id)}
                  className="flex h-12 cursor-pointer items-center justify-between rounded-xl px-3 text-headline-medium text-card-foreground outline-none transition-colors hover:bg-subtle-strong focus-visible:ring-[3px] focus-visible:ring-ring/30">
                  {item.label}
                  <RiArrowLeftSLine className="size-5 text-muted-foreground" aria-hidden />
                </button>
              </SheetClose>
            ))}
          </nav>
          <div className="mt-auto grid gap-3 border-t border-border p-4">
            {signedIn ? (
              <SignedInSheetActions onDone={() => setMenu(false)} />
            ) : (
              <>
                <Button size="lg" variant="outline" onClick={() => { setMenu(false); openLogin(); }}><RiLoginBoxLine aria-hidden />ورود به پنل</Button>
                <SheetClose asChild><Button asChild size="lg"><Link to="/exam">رزرو آزمون</Link></Button></SheetClose>
              </>
            )}
            <Separator className="my-1" />
            <a href={`tel:${PHONES[0].value}`} className="flex items-center justify-center gap-2 text-body-medium text-muted-foreground hover:text-card-foreground">
              <RiPhoneLine className="size-4" aria-hidden />مشاوره: <bdi>{PHONES[0].show}</bdi>
            </a>
          </div>
        </SheetContent>
      </Sheet>

      <LoginDialog />
    </>
  );
}

function SignedInSheetActions({ onDone }: { onDone: () => void }) {
  const session = useApp((s) => s.session);
  const logout = useApp((s) => s.logout);
  const user = useSessionUser();
  const role = roleOfPanel(session?.panel);
  if (!role) return null;
  const info = ROLES[role];
  const name = user?.name ?? info.title;
  return (
    <>
      <div className="flex items-center gap-3 rounded-2xl bg-subtle p-3">
        <Avatar size="lg"><AvatarFallback>{initials(name)}</AvatarFallback></Avatar>
        <div className="grid min-w-0"><span className="truncate text-body-semibold">{name}</span><span className="text-caption-1-regular text-muted-foreground">{info.title}</span></div>
      </div>
      <SheetClose asChild><Button asChild size="lg"><Link to={info.base}><RiDashboardLine aria-hidden />پنل {info.title}</Link></Button></SheetClose>
      <Button size="lg" variant="ghost" className="text-destructive hover:bg-[color:var(--kl-red-50)]" onClick={() => { logout(); onDone(); }}><RiLogoutBoxRLine aria-hidden />خروج</Button>
    </>
  );
}
