import { useId, type ComponentProps, type ReactNode } from 'react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/shadcn/alert-dialog';
import { buttonVariants } from '@/components/shadcn/button';
import { Checkbox } from '@/components/shadcn/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/shadcn/dialog';
import { Field, FieldDescription, FieldLabel } from '@/components/shadcn/field';
import { Input } from '@/components/shadcn/input';
import { NumberInput } from '@/components/shadcn/number-input';
import { Progress } from '@/components/shadcn/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/shadcn/select';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/shadcn/sheet';
import { Switch } from '@/components/shadcn/switch';
import { Textarea } from '@/components/shadcn/textarea';
import { cn } from '@/lib/utils';
import type { Icon } from './roles';

// The panels' form and overlay recipes, composed from the shadcn parts: a Field with its
// label and hint around each control, and dialogs, sheets and confirmations with one layout.

function useFieldIds(hint?: ReactNode) {
  const id = useId();
  return { id, hintId: hint ? `${id}-hint` : undefined };
}

type TextFieldProps = {
  label?: ReactNode;
  hint?: ReactNode;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  /** Shown inside the field on the start side, e.g. an option letter. */
  leading?: ReactNode;
} & Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'className'>;

export function TextField({ label, hint, value, onChange, className, leading, ...props }: TextFieldProps) {
  const { id, hintId } = useFieldIds(hint);
  return (
    <Field className={className}>
      {label ? <FieldLabel htmlFor={id}>{label}{props.required ? <span className="text-destructive" aria-hidden>*</span> : null}</FieldLabel> : null}
      <div className="relative">
        {leading ? <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center">{leading}</span> : null}
        <Input id={id} aria-describedby={hintId} value={value} onChange={(e) => onChange(e.target.value)} className={cn(leading && 'ps-8')} {...props} />
      </div>
      {hint ? <FieldDescription id={hintId}>{hint}</FieldDescription> : null}
    </Field>
  );
}

/** A textarea that grows with its text from `rows` up to `maxRows`. */
export function TextAreaField({ label, hint, value, onChange, rows = 4, maxRows, className, placeholder }: { label?: ReactNode; hint?: ReactNode; value: string; onChange: (value: string) => void; rows?: number; maxRows?: number; className?: string; placeholder?: string }) {
  const { id, hintId } = useFieldIds(hint);
  return (
    <Field className={className}>
      {label ? <FieldLabel htmlFor={id}>{label}</FieldLabel> : null}
      <Textarea
        id={id}
        aria-describedby={hintId}
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        style={{ minHeight: `calc(${rows} * 1.375rem + 1rem + 2px)`, maxHeight: maxRows ? `calc(${maxRows} * 1.375rem + 1rem + 2px)` : undefined }}
        className="resize-y"
      />
      {hint ? <FieldDescription id={hintId}>{hint}</FieldDescription> : null}
    </Field>
  );
}

export type Option = { value: string; label: ReactNode; text?: string };

export function SelectField({
  label, hint, value, onValueChange, options, placeholder, className, triggerClassName, contentClassName, size, disabled, ...aria
}: {
  label?: ReactNode; hint?: ReactNode; value: string | null | undefined; onValueChange: (value: string) => void; options: Option[];
  placeholder?: string; className?: string; triggerClassName?: string; contentClassName?: string; size?: 'sm' | 'default'; disabled?: boolean; 'aria-label'?: string;
}) {
  const { id, hintId } = useFieldIds(hint);
  const select = (
    <Select value={value ?? undefined} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger id={id} size={size} aria-label={aria['aria-label']} aria-describedby={hintId} className={cn('min-w-0', triggerClassName)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className={contentClassName}>
        {options.map((o) => <SelectItem key={o.value} value={o.value} textValue={o.text}>{o.label}</SelectItem>)}
      </SelectContent>
    </Select>
  );
  if (!label && !hint) return className ? <div className={className}>{select}</div> : select;
  return (
    <Field className={className}>
      {label ? <FieldLabel htmlFor={id}>{label}</FieldLabel> : null}
      {select}
      {hint ? <FieldDescription id={hintId}>{hint}</FieldDescription> : null}
    </Field>
  );
}

export function NumberField({ label, hint, value, onChange, min, max, step, disabled, className }: { label?: ReactNode; hint?: ReactNode; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; disabled?: boolean; className?: string }) {
  const { id, hintId } = useFieldIds(hint);
  return (
    <Field className={className} data-disabled={disabled || undefined}>
      {label ? <FieldLabel htmlFor={id}>{label}</FieldLabel> : null}
      <NumberInput id={id} aria-describedby={hintId} aria-label={typeof label === 'string' ? label : undefined} value={value} onChange={onChange} min={min} max={max} step={step} disabled={disabled} />
      {hint ? <FieldDescription id={hintId}>{hint}</FieldDescription> : null}
    </Field>
  );
}

export function CheckboxField({ checked, onCheckedChange, children, className }: { checked: boolean; onCheckedChange: (checked: boolean) => void; children: ReactNode; className?: string }) {
  const id = useId();
  return (
    <div className={cn('flex min-h-6 items-center gap-2.5', className)}>
      <Checkbox id={id} checked={checked} onCheckedChange={(v) => onCheckedChange(v === true)} />
      <label htmlFor={id} className="cursor-pointer text-body-medium text-foreground select-none">{children}</label>
    </div>
  );
}

export function SwitchField({ checked, onCheckedChange, children, className }: { checked: boolean; onCheckedChange: (checked: boolean) => void; children: ReactNode; className?: string }) {
  const id = useId();
  return (
    <div className={cn('flex min-h-6 items-center gap-2.5', className)}>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
      <label htmlFor={id} className="cursor-pointer text-body-medium text-foreground select-none">{children}</label>
    </div>
  );
}

/** A setting as a bordered row: title and description, the switch on the end. The whole row toggles. */
export function SwitchCard({ title, description, checked, onCheckedChange }: { title: ReactNode; description?: ReactNode; checked: boolean; onCheckedChange: (checked: boolean) => void }) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-border bg-card p-3.5 transition-colors hover:bg-subtle',
        checked && 'border-[color:var(--kl-blue-200)] bg-primary-soft/60 hover:bg-primary-soft',
      )}
    >
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-body-semibold text-foreground">{title}</span>
        {description ? <span className="text-body-2-regular text-muted-foreground">{description}</span> : null}
      </span>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </label>
  );
}

/** Seats taken and the like: a bar and a caption. Turns saffron when `tone` is warning (e.g. full). */
export function Meter({ value, max, description, tone = 'accent', className, ...aria }: { value: number; max: number; description?: ReactNode; tone?: 'accent' | 'warning'; className?: string; 'aria-label': string }) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <Progress aria-label={aria['aria-label']} value={max > 0 ? (value / max) * 100 : 0} className="h-1.5" indicatorClassName={tone === 'warning' ? 'bg-[color:var(--kl-saffron-500)]' : undefined} />
      {description ? <span className="text-caption-1-medium text-muted-foreground tabular-nums">{description}</span> : null}
    </div>
  );
}

/** A confirmation with the action on its button: «انتشار», «لغو رزرو». Danger turns the button red. */
export function ConfirmDialog({
  open, onOpenChange, variant = 'default', icon: IconC, title, description, confirmLabel, cancelLabel = 'انصراف', onConfirm,
}: {
  open: boolean; onOpenChange: (open: boolean) => void; variant?: 'default' | 'danger'; icon?: Icon; title: ReactNode; description?: ReactNode;
  confirmLabel: string; cancelLabel?: string; onConfirm: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          {IconC ? (
            <span className={cn('mb-2 grid size-11 place-items-center rounded-2xl', variant === 'danger' ? 'bg-[color:var(--kl-red-50)] text-destructive' : 'bg-primary-soft text-primary')}>
              <IconC className="size-5" aria-hidden />
            </span>
          ) : null}
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description ? <AlertDialogDescription>{description}</AlertDialogDescription> : null}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction className={cn(variant === 'danger' && buttonVariants({ variant: 'destructive' }))} onClick={onConfirm}>{confirmLabel}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** A form or a choice in a dialog: icon, title and line of context, the body, then the actions. */
export function PanelDialog({
  open, onOpenChange, size = 'sm', icon: IconC, title, description, children, footer,
}: {
  open: boolean; onOpenChange: (open: boolean) => void; size?: 'sm' | 'lg'; icon?: Icon; title: ReactNode; description?: ReactNode; children: ReactNode; footer: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(size === 'lg' ? 'sm:max-w-2xl' : 'sm:max-w-md')}>
        <DialogHeader className="flex-row items-start gap-3">
          {IconC ? (
            <span className="grid size-10 shrink-0 place-items-center rounded-2lg bg-primary-soft text-primary">
              <IconC className="size-5" aria-hidden />
            </span>
          ) : null}
          <div className="flex min-w-0 flex-col gap-1">
            <DialogTitle className="text-headline-semibold">{title}</DialogTitle>
            {description ? <DialogDescription className="text-body-2-regular">{description}</DialogDescription> : <DialogDescription className="sr-only">{title}</DialogDescription>}
          </div>
        </DialogHeader>
        <div className="min-w-0">{children}</div>
        <DialogFooter>{footer}</DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Details of one record in a sheet from the end side (left in RTL): header, scrolling body, actions. */
export function DetailSheet({
  open, onOpenChange, title, description, children, footer,
}: { open: boolean; onOpenChange: (open: boolean) => void; title: ReactNode; description?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b border-border pb-4">
          <SheetTitle>{title}</SheetTitle>
          {description ? <SheetDescription className="text-body-2-regular">{description}</SheetDescription> : <SheetDescription className="sr-only">{title}</SheetDescription>}
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
        {footer ? <SheetFooter className="flex-row justify-end border-t border-border">{footer}</SheetFooter> : null}
      </SheetContent>
    </Sheet>
  );
}

/** The count after a tab's label, tinted when its tab is selected. Put `group/tab` on the trigger. */
export function TabCount({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-md bg-subtle-strong px-1.5 py-px text-caption-1-medium text-muted-foreground tabular-nums group-data-[state=active]/tab:bg-primary-soft group-data-[state=active]/tab:text-primary-soft-foreground">
      {children}
    </span>
  );
}
