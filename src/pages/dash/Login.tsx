import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { RiCalendarCheckLine, RiFileChartLine, RiLockLine, RiQuillPenLine } from '@remixicon/react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/shadcn/card';
import { SiteHeader } from '@/components/site/SiteHeader';
import { LoginForm } from '@/features/auth/LoginForm';
import { ROLES, type Role } from '@/features/dash/roles';

const PANEL_FEATURES = [
  { icon: RiCalendarCheckLine, title: 'رزرو و نوبت‌ها', body: 'آزمون، نوبت اسپیکینگ و کارت ورود در یک جا.' },
  { icon: RiQuillPenLine, title: 'تصحیح ممتحن', body: 'نمره‌دهی رایتینگ و اسپیکینگ با معیارهای آیلتس.' },
  { icon: RiFileChartLine, title: 'کارنامه کامل', body: 'نمره هر مهارت و بازخورد، پس از ثبت همه نمره‌ها.' },
];

/**
 * The sign-in page. Signing in normally starts from the header's dialog; this page is where
 * protected panels send visitors (with `?role=` and `?next=`), so it carries the same header and form.
 */
export function LoginPage() {
  const [params] = useSearchParams();
  const asked = params.get('role') as Role | null;
  const role = asked && ROLES[asked] ? asked : undefined;
  const next = params.get('next');

  useEffect(() => {
    document.title = 'ورود به پنل آزمون · KLS';
    toast.dismiss();
  }, []);

  return (
    <div className="min-h-dvh bg-[color:var(--kl-stone-25)] text-card-foreground">
      <SiteHeader />
      <main className="mx-auto grid w-[min(100%-2rem,68rem)] items-stretch gap-4 py-6 md:min-h-[calc(100dvh-4rem)] md:grid-cols-[0.75fr_1fr] md:content-center md:py-12">
        <section className="relative hidden content-between gap-8 overflow-hidden rounded-3xl bg-[color:var(--kl-blue-950)] p-8 text-[color:var(--kl-blue-50)] md:grid">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_10%,var(--kl-blue-900),transparent_65%)]" />
          <div className="relative grid gap-3">
            <span className="latin text-body-semibold tracking-wide text-[color:var(--kl-blue-200)]">KLS EXAMS</span>
            <h2 className="text-display-4-semibold text-balance">پنل‌های آزمون خانه زبان</h2>
            <p className="text-headline-regular text-[color:var(--kl-blue-100)]">رزرو آزمون، ارزیابی مهارت‌ها و انتشار کارنامه، هر کدام در پنل نقش خودش.</p>
          </div>
          <ul className="relative grid gap-4">
            {PANEL_FEATURES.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-[color:var(--kl-blue-200)]"><Icon className="size-5" aria-hidden /></span>
                <span className="grid gap-0.5"><span className="text-body-semibold">{title}</span><span className="text-body-2-regular text-[color:var(--kl-blue-200)]">{body}</span></span>
              </li>
            ))}
          </ul>
        </section>
        <Card className="gap-6">
          <CardHeader>
            <CardTitle className="text-title-1-semibold">ورود به پنل آزمون</CardTitle>
            <CardDescription>نقش خود را انتخاب کنید تا به پنل همان نقش بروید.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            {next ? (
              <p className="flex items-center gap-2 rounded-2xl border border-[color:var(--kl-saffron-200)] bg-highlight-soft px-3.5 py-2.5 text-body-medium text-[color:var(--kl-saffron-700)]">
                <RiLockLine className="size-4 shrink-0" aria-hidden />برای دیدن این صفحه، اول وارد شوید.
              </p>
            ) : null}
            <LoginForm role={role} next={next} />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
