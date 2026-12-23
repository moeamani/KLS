import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { RiArrowGoBackLine, RiArrowRightLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { RadioCard } from '@/components/base/radio/radio-card';
import { RadioGroup } from '@/components/base/radio/radio';
import { toast } from '@/components/base/toast/toast';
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
    toast.dismiss();
  }, []);

  const enter = () => {
    const info = ROLES[role];
    login(info.panel, info.userId);
    navigate(next && next.startsWith(info.base) ? next : info.base, { replace: true });
  };

  return (
    <DashScope>
      <main className="mx-auto grid min-h-dvh w-full max-w-[1040px] items-center gap-4 px-4 py-6 md:grid-cols-[0.8fr_1fr] md:px-6">
        <section className="grid content-between gap-5 rounded-3xl bg-accent-950 p-6 text-accent-50 md:min-h-[530px] md:p-9">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-accent-100"><LogoMark className="size-7" /></span>
            <span><span className="latin block text-headline-semibold">KLS Exams</span><span className="text-body-2-medium text-accent-200">خانه زبان کرمانشاه</span></span>
          </div>
          <div className="hidden gap-3 md:grid">
            <h2 className="text-display-3-semibold">پنل‌های آزمون</h2>
            <p className="text-headline-regular text-accent-100">رزرو آزمون، ارزیابی مهارت‌ها و انتشار کارنامه.</p>
          </div>
          <ToButton to="/" variant="secondary" size="small" className="w-fit" leadingIcon={RiArrowGoBackLine}>بازگشت به سایت</ToButton>
        </section>
        <section className="grid gap-5 rounded-3xl border border-border-button-default bg-background-primary-default p-5 sm:p-8 md:min-h-[530px]">
          <header className="grid content-center gap-1">
            <h1 className="text-title-1-semibold text-text-primary">ورود به پنل آزمون</h1>
            <p className="text-body-regular text-text-secondary">نقش خود را برای ورود به نسخه نمایشی انتخاب کنید.</p>
          </header>
          <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); enter(); }}>
            <RadioGroup aria-label="نقش" value={role} onChange={(value) => setRole(value as Role)} className="grid gap-2">
              {ROLE_ORDER.map((entry) => {
                const { icon: Icon, title, blurb } = ROLES[entry];
                return <RadioCard key={entry} value={entry} title={<span className="flex items-center gap-2"><Icon className="size-4 text-accent-600" aria-hidden />{title}</span>}
                  description={<span className="block whitespace-normal ps-6">{blurb}</span>}
                  className="rounded-2xl data-[selected]:border-accent-500 data-[selected]:bg-accent-50" />;
              })}
            </RadioGroup>
            <Button type="submit" trailingIcon={RiArrowRightLine} className="h-11 w-full">ورود به پنل {ROLES[role].title}</Button>
          </form>
        </section>
      </main>
    </DashScope>
  );
}
