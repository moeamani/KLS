import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  [
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-semibold select-none',
    'transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out active:translate-y-px',
    'outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:ring-offset-1 focus-visible:ring-offset-card',
    'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
    'aria-invalid:border-destructive aria-invalid:ring-destructive/20',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
  ].join(' '),
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-button hover:bg-primary-hover active:bg-primary-active',
        destructive: 'bg-destructive text-destructive-foreground shadow-button hover:bg-destructive-hover focus-visible:ring-destructive/25',
        outline: 'border border-input bg-card text-card-foreground shadow-field hover:border-input-hover hover:bg-subtle',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-subtle-strong',
        soft: 'bg-primary-soft text-primary-soft-foreground hover:bg-primary-soft-hover',
        ghost: 'text-card-foreground hover:bg-subtle-strong',
        link: 'h-auto px-0 text-primary underline-offset-4 hover:underline active:translate-y-0',
      },
      size: {
        default: 'h-9 rounded-2lg px-3.5 text-body-semibold has-[>svg]:px-3',
        xs: "h-6 gap-1 rounded-md px-2 text-caption-1-semibold [&_svg:not([class*='size-'])]:size-3.5",
        sm: 'h-8 gap-1.5 rounded-lg px-3 text-body-semibold has-[>svg]:px-2.5',
        lg: 'h-11 rounded-xl px-5 text-headline-semibold has-[>svg]:px-4',
        icon: 'size-9 rounded-2lg',
        'icon-sm': 'size-8 rounded-lg',
        'icon-lg': 'size-11 rounded-xl',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button';
  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
