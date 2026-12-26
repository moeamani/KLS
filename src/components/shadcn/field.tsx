import * as React from 'react';
import { Label } from '@/components/shadcn/label';
import { cn } from '@/lib/utils';

/** shadcn's Field: a label, the control and an optional hint, stacked. */
function Field({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="field" role="group" className={cn('flex min-w-0 flex-col gap-1.5', className)} {...props} />;
}

function FieldLabel({ className, ...props }: React.ComponentProps<typeof Label>) {
  return <Label data-slot="field-label" className={cn('text-body-2-medium text-muted-foreground', className)} {...props} />;
}

function FieldDescription({ className, ...props }: React.ComponentProps<'p'>) {
  return <p data-slot="field-description" className={cn('text-caption-1-regular text-muted-foreground', className)} {...props} />;
}

function FieldSet({ className, ...props }: React.ComponentProps<'fieldset'>) {
  return <fieldset data-slot="field-set" className={cn('flex min-w-0 flex-col gap-2', className)} {...props} />;
}

function FieldLegend({ className, ...props }: React.ComponentProps<'legend'>) {
  return <legend data-slot="field-legend" className={cn('mb-1 text-body-2-medium text-muted-foreground', className)} {...props} />;
}

export { Field, FieldDescription, FieldLabel, FieldLegend, FieldSet };
