import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border px-2.5 py-0.5 text-caption-1-semibold whitespace-nowrap transition-colors [&>svg]:pointer-events-none [&>svg]:size-3.5",
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground',
        soft: 'border-transparent bg-primary-soft text-primary-soft-foreground',
        secondary: 'border-transparent bg-secondary text-secondary-foreground',
        highlight: 'border-transparent bg-highlight-soft text-[color:var(--kl-saffron-700)]',
        destructive: 'border-transparent bg-destructive text-destructive-foreground',
        outline: 'border-border bg-card text-card-foreground',
        // Status tones on the KLS ramps (green, saffron, red, ink), for state labels in the panels.
        success: 'border-transparent bg-[color:var(--kl-green-50)] text-[color:var(--kl-green-700)]',
        warning: 'border-transparent bg-[color:var(--kl-saffron-50)] text-[color:var(--kl-saffron-700)]',
        danger: 'border-transparent bg-[color:var(--kl-red-50)] text-[color:var(--kl-red-700)]',
        info: 'border-transparent bg-[color:var(--kl-ink-50)] text-[color:var(--kl-ink-700)]',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

function Badge({
  className,
  variant = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'span';
  return <Comp data-slot="badge" data-variant={variant} className={cn(badgeVariants({ variant }), className)} {...props} />;
}

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>['variant']>;

export { Badge, badgeVariants, type BadgeVariant };
