import * as React from 'react';
import { cn } from '@/lib/utils';

/** White field, 1px border, 3px focus halo. Heights match the buttons: 36px (default), 44px with `h-11`. */
function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'flex h-9 w-full min-w-0 rounded-2lg border border-input bg-card px-3 py-1 text-body-regular text-card-foreground shadow-field',
        'transition-[border-color,box-shadow,background-color] duration-150 outline-none',
        'placeholder:text-muted-foreground selection:bg-primary-soft-hover',
        'file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-body-medium',
        'hover:border-input-hover',
        'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20',
        'aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/20',
        'disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-60',
        className,
      )}
      {...props}
    />
  );
}

export { Input };
