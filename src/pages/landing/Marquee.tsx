import { cn } from '@heroui/react';
import { Fragment, type CSSProperties, type ReactNode } from 'react';

function HexDot({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 100 115" className="mx-1 h-[0.7em] w-[0.62em] shrink-0" aria-hidden>
      <path d="M50 0 L100 28.75 L100 86.25 L50 115 L0 86.25 L0 28.75Z" fill={color} />
    </svg>
  );
}

/** An endless ticker: two copies of the row slide by half their width. Paused under reduced motion. */
export function Marquee({ items, dot, className, style, reverse, duration = 40 }: {
  items: ReactNode[];
  dot: string;
  className?: string;
  style?: CSSProperties;
  reverse?: boolean;
  duration?: number;
}) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <Fragment key={i}>
          <span dir="auto" className="px-4 whitespace-nowrap sm:px-6">{item}</span>
          <HexDot color={dot} />
        </Fragment>
      ))}
    </div>
  );
  return (
    // dir="ltr" on the outer box too: in the RTL page the track would hang off the right edge and run out of view.
    <div dir="ltr" className={cn('overflow-hidden', className)} style={style}>
      <div className="kls-marquee flex w-max" data-reverse={reverse || undefined} style={{ '--marquee-duration': `${duration}s` } as CSSProperties}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
