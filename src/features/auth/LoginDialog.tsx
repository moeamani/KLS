import { LogoMark } from '@/components/Logo';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/shadcn/dialog';
import { useUi } from '@/store/ui';
import { LoginForm } from './LoginForm';

/** Sign-in, opened from the site header (or anything that calls `useUi().openLogin`). */
export function LoginDialog() {
  const { open, role, next } = useUi((s) => s.login);
  const setOpen = useUi((s) => s.setLoginOpen);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader className="gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-primary-soft"><LogoMark className="size-7" /></span>
          <div className="grid gap-1">
            <DialogTitle>ورود به پنل آزمون</DialogTitle>
            <DialogDescription>نقش خود را انتخاب کنید تا به پنل همان نقش بروید.</DialogDescription>
          </div>
        </DialogHeader>
        {/* Remount on each open so the choice starts from the request or the current session. */}
        {open ? <LoginForm key={`${role ?? ''}${next ?? ''}`} role={role} next={next} onDone={() => setOpen(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}
