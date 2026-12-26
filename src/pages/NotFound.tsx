import { Link } from 'react-router';
import { RiArrowLeftLine, RiHome5Line } from '@remixicon/react';
import { Button } from '@/components/shadcn/button';
import { SiteHeader } from '@/components/site/SiteHeader';

export function NotFoundPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[color:var(--kl-stone-25)] text-card-foreground">
      <SiteHeader />
      <main className="grid flex-1 place-items-center px-6 py-16 text-center">
        <div className="grid justify-items-center gap-4">
          <span className="latin text-display-1-semibold text-[color:var(--kl-blue-200)]" aria-hidden>404</span>
          <h1 className="text-title-2-semibold">این صفحه پیدا نشد</h1>
          <p className="max-w-sm text-body-regular text-muted-foreground">نشانی را بررسی کنید یا از صفحه اصلی ادامه دهید.</p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Button asChild><Link to="/"><RiHome5Line aria-hidden />صفحه اصلی</Link></Button>
            <Button asChild variant="outline"><Link to="/exam">آزمون‌ها<RiArrowLeftLine aria-hidden /></Link></Button>
          </div>
        </div>
      </main>
    </div>
  );
}
