import { clsx, type ClassValue } from 'clsx';
import { cx } from '@/utils/cx';

/**
 * shadcn/ui's class helper. It goes through the project's tailwind-merge
 * (src/utils/cx.ts), which knows the KLS text styles such as
 * `text-body-semibold`, so they survive being merged with a text colour.
 */
export function cn(...inputs: ClassValue[]) {
  return cx(clsx(inputs));
}
