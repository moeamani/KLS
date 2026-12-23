import { Button } from '@/components/base/buttons/button';
import { useNavigate } from 'react-router';
import { LogoMark } from '@/components/Logo';

export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="grid min-h-dvh place-items-center bg-background-full text-text-primary px-6 py-16 text-center">
      <div className="grid justify-items-center gap-3">
        <LogoMark className="size-10" />
        <h1 className="text-title-2-semibold">این صفحه پیدا نشد</h1>
        <p className="max-w-sm text-body-regular text-text-secondary">نشانی را بررسی کنید یا از صفحه اصلی ادامه دهید.</p>
        <Button onClick={() => navigate('/')}>صفحه اصلی</Button>
      </div>
    </div>
  );
}
