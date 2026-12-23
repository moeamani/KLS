import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { RiArrowGoBackLine, RiLoginBoxLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { RadioCard } from '@/components/base/radio/radio-card';
import { RadioGroup } from '@/components/base/radio/radio';
import { LogoMark } from '@/components/Logo';
import { DashScope } from '@/features/dash/Shell';
import { ToButton } from '@/features/dash/ui';
import { ROLE_ORDER, ROLES, roleOfPanel, type Role } from '@/features/dash/roles';
import { useApp } from '@/store/app';

/** Prototype sign-in: pick who you are. A real build signs in with the mobile number and a one-time code. */
export function LoginPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const session = useApp((s) => s.session);
  const login = useApp((s) => s.login);
  const asked = params.get('role') as Role | null;
  const [role, setRole] = useState<Role>(asked && ROLES[asked] ? asked : roleOfPanel(session?.panel) ?? 'candidate');
  const next = params.get('next');

  useEffect(() => {
    document.title = 'ورود به پنل آزمون · KLS';
  }, []);

  const enter = () => {
    const info = ROLES[role];
    login(info.panel, info.userId);
    navigate(next && next.startsWith(info.base) ? next : info.base, { replace: true });
  };

  return (
    <DashScope>
      <main className="mx-auto flex min-h-dvh w-full max-w-[488px] flex-col justify-center gap-6 px-4 py-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <LogoMark className="size-12" />
          <div className="flex flex-col gap-1">
            <h1 className="text-title-1-semibold text-text-primary">ورود به پنل آزمون</h1>
            <p className="text-body-regular text-text-secondary">برای ورود به نسخه نمایشی، نقش خود را انتخاب کنید.</p>
          </div>
        </div>

        <form
          className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-4 shadow-card sm:p-5"
          onSubmit={(e) => { e.preventDefault(); enter(); }}
        >
          <RadioGroup aria-label="نقش" value={role} onChange={(v) => setRole(v as Role)} className="flex flex-col gap-2">
            {ROLE_ORDER.map((r) => (
              <RadioCard key={r} value={r} title={ROLES[r].title} description={ROLES[r].blurb} className="rounded-2xl data-[selected]:border-accent-500 data-[selected]:bg-accent-50/60 [&_.truncate]:whitespace-normal" />
            ))}
          </RadioGroup>
          <Button type="submit" leadingIcon={RiLoginBoxLine} className="w-full">ورود به پنل {ROLES[role].title}</Button>
        </form>

        <div className="flex justify-center">
          <ToButton to="/" variant="ghost" size="small" leadingIcon={RiArrowGoBackLine}>بازگشت به سایت</ToButton>
        </div>
      </main>
    </DashScope>
  );
}
