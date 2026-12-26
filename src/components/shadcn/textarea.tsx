import * as React from 'react';
import { cn } from '@/lib/utils';

/** Grows with its content (field-sizing) from `rows` up to the max height you give it. */
function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'flex field-sizing-content min-h-16 w-full rounded-2lg border border-input bg-card px-3 py-2 text-body-regular text-card-foreground shadow-field transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground',
        'hover:border-input-hover focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20',
        'disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/20',
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
