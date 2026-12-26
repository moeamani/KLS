import { useState } from 'react';
import { useNavigate } from 'react-router';
import { RiArrowLeftLine, RiInformationLine } from '@remixicon/react';
import { Button } from '@/components/shadcn/button';
import { Label } from '@/components/shadcn/label';
import { RadioGroup, RadioGroupItem } from '@/components/shadcn/radio-group';
import { ROLE_ORDER, ROLES, roleOfPanel, type Role } from '@/features/dash/roles';
import { useApp } from '@/store/app';

/**
 * Prototype sign-in: pick who you are. A real build signs in with the mobile number
 * and a one-time code. Used by the header's sign-in dialog and by /login.
 */
export function LoginForm({ role: asked, next, onDone }: { role?: Role; next?: string | null; onDone?: () => void }) {
  const navigate = useNavigate();
  const session = useApp((s) => s.session);
  const login = useApp((s) => s.login);
  const [role, setRole] = useState<Role>(asked && ROLES[asked] ? asked : roleOfPanel(session?.panel) ?? 'candidate');

  const enter = () => {
    const info = ROLES[role];
    login(info.panel, info.userId);
    onDone?.();
    navigate(next && next.startsWith(info.base) ? next : info.base, { replace: Boolean(next) });
  };

  return (
    <form className="grid gap-5" onSubmit={(event) => { event.preventDefault(); enter(); }}>
      <RadioGroup aria-label="نقش" value={role} onValueChange={(value) => setRole(value as Role)} className="grid gap-2 sm:grid-cols-2">
        {ROLE_ORDER.map((entry) => {
          const { icon: Icon, title, blurb } = ROLES[entry];
          return (
            <Label
              key={entry}
              htmlFor={`role-${entry}`}
              className="group relative flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-card p-3.5 transition-[border-color,background-color,box-shadow] hover:border-input-hover has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-soft has-[[data-state=checked]]:shadow-[0_0_0_3px_rgb(68_125_100/0.12)]"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-subtle-strong text-muted-foreground transition-colors group-has-[[data-state=checked]]:bg-card group-has-[[data-state=checked]]:text-primary">
                <Icon className="size-[18px]" aria-hidden />
              </span>
              <span className="grid min-w-0 flex-1 gap-0.5">
                <span className="text-body-semibold text-card-foreground">{title}</span>
                <span className="text-caption-1-regular text-muted-foreground">{blurb}</span>
              </span>
              <RadioGroupItem id={`role-${entry}`} value={entry} className="mt-0.5" />
            </Label>
          );
        })}
      </RadioGroup>
      <div className="grid gap-3">
        <Button type="submit" size="lg" className="w-full">
          ورود به پنل {ROLES[role].title}
          <RiArrowLeftLine aria-hidden />
        </Button>
        <p className="flex items-start gap-1.5 text-caption-1-regular text-muted-foreground">
          <RiInformationLine className="mt-px size-4 shrink-0" aria-hidden />
          نسخه نمایشی است و رمز نمی‌خواهد. در نسخه نهایی با شماره همراه و کد یک‌بارمصرف وارد می‌شوید.
        </p>
      </div>
    </form>
  );
}
