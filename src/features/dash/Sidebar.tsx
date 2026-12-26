import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { RiArrowGoBackLine, RiCheckLine, RiCloseLine, RiExchangeLine, RiLogoutBoxRLine, RiMore2Fill, RiSideBarFill, RiTicket2Line } from '@remixicon/react';
import { Badge } from '@/components/shadcn/badge';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/shadcn/dropdown-menu';
import { LogoMark } from '@/components/Logo';
import { bookingStatus } from '@/data/status';
import { useApp, useSessionUser } from '@/store/app';
import { cn as cx } from '@/lib/utils';
import { nextBooking, speakingQueue, writingQueue } from './data';
import { NAV, ROLE_ORDER, ROLES, type Icon, type Role } from './roles';
import { UserAvatar } from './ui';

// A collapsible navigation rail with router links, the KLS mark and per-role navigation.
// Built on the shadcn parts (Badge, DropdownMenu, Avatar) and the KLS tokens.

const COLLAPSE_KEY = 'kls.dash.collapsed';

/** Label/badge slot that blurs and shrinks away as the rail collapses; icons stay put. */
function Collapsible({ collapsed, children, className }: { collapsed: boolean; children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'flex min-w-0 items-center overflow-hidden transition-[max-width,opacity,filter] duration-300 ease-in-out motion-reduce:transition-none',
        collapsed ? 'max-w-0 opacity-0 blur-[3px]' : 'max-w-full opacity-100 blur-0',
        className,
      )}
    >
      {children}
    </span>
  );
}

function NavRow({ to, end, icon: IconC, label, badge, collapsed, onNavigate }: { to: string; end?: boolean; icon: Icon; label: string; badge?: number; collapsed: boolean; onNavigate?: () => void }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        cx(
          'flex h-10 items-center justify-between overflow-hidden rounded-2lg p-2 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30',
          'transition-[width,background-color] duration-300 ease-in-out motion-reduce:transition-none',
          collapsed ? 'w-9' : 'w-full',
          isActive ? 'bg-primary-soft' : 'hover:bg-subtle-strong',
        )
      }
    >
      {({ isActive }) => (
        <>
          <span className="flex min-w-0 items-center gap-2">
            <IconC className={cx('size-5 shrink-0', isActive ? 'text-primary' : 'text-muted-foreground')} aria-hidden />
            <Collapsible collapsed={collapsed}>
              <span className={cx('text-body-medium whitespace-nowrap', isActive ? 'font-semibold text-primary-soft-foreground' : 'text-muted-foreground')}>{label}</span>
            </Collapsible>
          </span>
          {badge ? (
            <Collapsible collapsed={collapsed}>
              <Badge variant={isActive ? 'default' : 'secondary'} className="min-w-5 px-1.5 tabular-nums">{badge.toLocaleString('fa-IR')}</Badge>
            </Collapsible>
          ) : null}
        </>
      )}
    </NavLink>
  );
}

/** Counts that need someone's attention, one per nav row. */
function useBadges(role: Role, userId: string): Record<string, number> {
  return useApp(useShallow((s): Record<string, number> => {
    if (role === 'examiner') return { writing: writingQueue(s, userId).length, speaking: speakingQueue(s, userId).length };
    if (role === 'author') return { tests: s.tests.filter((t) => t.status === 'draft').length };
    if (role === 'admin') return { bookings: s.bookings.filter((b) => bookingStatus(b) === 'graded').length };
    return { exams: nextBooking(s, userId) ? 1 : 0 };
  }));
}

export function Sidebar({ role, mobile = false, onClose }: { role: Role; mobile?: boolean; onClose?: () => void }) {
  const info = ROLES[role];
  const user = useSessionUser();
  const userId = useApp((s) => s.session?.userId) ?? info.userId;
  const badges = useBadges(role, userId);
  const [collapsedState, setCollapsed] = useState(() => {
    try { return localStorage.getItem(COLLAPSE_KEY) === '1'; } catch { return false; }
  });
  const collapsed = mobile ? false : collapsedState;

  useEffect(() => {
    try { localStorage.setItem(COLLAPSE_KEY, collapsedState ? '1' : '0'); } catch { /* storage unavailable */ }
  }, [collapsedState]);

  return (
    <aside
      aria-label={`ناوبری ${info.title}`}
      className={cx(
        'flex h-full shrink-0 flex-col justify-between overflow-hidden',
        mobile ? 'w-full bg-card p-3' : 'border-e border-border bg-[color:var(--kl-stone-25)]',
        'transition-[width] duration-300 ease-in-out motion-reduce:transition-none',
        !mobile && (collapsed ? 'w-[60px] px-[11px] py-3' : 'w-[224px] px-3 py-4'),
      )}
    >
      <div className="-m-2 flex min-h-0 w-[calc(100%+16px)] flex-col gap-4 overflow-y-auto p-2 [scrollbar-width:none]">
        {/* Brand + collapse */}
        <div className={cx('flex w-full transition-[gap] duration-300 ease-in-out', collapsed ? 'flex-col-reverse items-start gap-3' : 'flex-row items-center justify-between')}>
          <NavLink to="/" className="flex min-w-0 items-center gap-2 rounded-2lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30" title="خانه زبان کرمانشاه">
            <LogoMark className="size-9" />
            <Collapsible collapsed={collapsed} className="flex-col items-start">
              <span className="latin text-body-semibold whitespace-nowrap text-primary">KLS <span className="font-normal">Exams</span></span>
              <span className="text-caption-1-medium whitespace-nowrap text-muted-foreground">پنل {info.title}</span>
            </Collapsible>
          </NavLink>
          {mobile ? (
            <button type="button" aria-label="بستن منو" onClick={onClose} className="grid size-9 cursor-pointer place-items-center rounded-full text-muted-foreground outline-none hover:bg-subtle-strong hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30">
              <RiCloseLine className="size-5" aria-hidden />
            </button>
          ) : (
            <button
              type="button"
              aria-label={collapsed ? 'باز کردن منو' : 'جمع کردن منو'}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed(!collapsedState)}
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground outline-none hover:bg-subtle-strong hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30"
            >
              <RiSideBarFill className={cx('size-5 transition-transform duration-300', collapsed ? 'rtl:-scale-x-100' : '-scale-x-100 rtl:scale-x-100')} aria-hidden />
            </button>
          )}
        </div>

        <nav aria-label="بخش‌ها" className={cx('flex w-full flex-col gap-1 border-t border-border pt-4', !collapsed && 'px-0.5')}>
          {NAV[role].map((item) => (
            <NavRow key={item.key} to={item.to} end={item.end} icon={item.icon} label={item.label} badge={badges[item.key]} collapsed={collapsed} onNavigate={onClose} />
          ))}
        </nav>
      </div>

      <div className="flex w-full shrink-0 flex-col gap-1 border-t border-border pt-3">
        {role === 'candidate' ? <NavRow to="/exam" icon={RiTicket2Line} label="رزرو آزمون تازه" collapsed={collapsed} onNavigate={onClose} /> : null}
        <NavRow to="/" end icon={RiArrowGoBackLine} label="بازگشت به سایت" collapsed={collapsed} onNavigate={onClose} />
        <UserCard role={role} name={user?.name ?? info.title} collapsed={collapsed} onDone={onClose} />
      </div>
    </aside>
  );
}

/** The signed-in person; its menu switches demo roles or signs out. */
function UserCard({ role, name, collapsed, onDone }: { role: Role; name: string; collapsed: boolean; onDone?: () => void }) {
  const navigate = useNavigate();
  const login = useApp((s) => s.login);
  const logout = useApp((s) => s.logout);
  const go = (to: string) => { onDone?.(); navigate(to); };

  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger
        aria-label="حساب کاربری و تعویض نقش"
        className={cx(
          'mt-2 flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-card p-1.5 text-start shadow-card outline-none transition-colors hover:bg-subtle focus-visible:ring-[3px] focus-visible:ring-ring/30 data-[state=open]:bg-subtle',
          collapsed ? 'w-9 justify-center p-0.5' : 'w-full',
        )}
      >
        <UserAvatar name={name} className="shrink-0" />
        <Collapsible collapsed={collapsed} className="flex-1 flex-col items-start">
          <span className="w-full truncate text-body-medium text-foreground">{name}</span>
          <span className="text-caption-1-medium text-muted-foreground">{ROLES[role].title}</span>
        </Collapsible>
        {!collapsed ? <RiMore2Fill className="size-4 shrink-0 text-muted-foreground" aria-hidden /> : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-[248px]">
        <DropdownMenuLabel className="text-caption-1-medium text-muted-foreground">ورود با نقش دیگر (نسخه نمایشی)</DropdownMenuLabel>
        <DropdownMenuGroup>
          {ROLE_ORDER.map((r) => {
            const RoleIcon = ROLES[r].icon;
            return (
              <DropdownMenuItem key={r} onSelect={() => { login(ROLES[r].panel, ROLES[r].userId); go(ROLES[r].base); }} aria-current={r === role ? 'true' : undefined}>
                <RoleIcon aria-hidden />
                <span className="flex-1 truncate">{ROLES[r].title}</span>
                {r === role ? <RiCheckLine className="text-primary" aria-label="نقش فعلی" /> : null}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={() => go('/login')}><RiExchangeLine aria-hidden />صفحه ورود</DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => { go('/'); logout(); }}><RiLogoutBoxRLine aria-hidden />خروج</DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
