import { Toaster as Sonner, type ToasterProps } from 'sonner';

/** shadcn's sonner Toaster on KLS surfaces. Call `toast()` from 'sonner' anywhere. */
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      dir="rtl"
      position="bottom-center"
      className="toaster group"
      style={{
        '--normal-bg': 'var(--color-popover)',
        '--normal-text': 'var(--color-popover-foreground)',
        '--normal-border': 'var(--color-border)',
        '--border-radius': '1rem',
        fontFamily: 'inherit',
      } as React.CSSProperties}
      toastOptions={{
        classNames: {
          toast: 'shadow-pop! gap-2.5!',
          title: 'text-body-semibold!',
          description: 'text-body-2-regular! text-muted-foreground!',
          icon: 'text-primary',
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
