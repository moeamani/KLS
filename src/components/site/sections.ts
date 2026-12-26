import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useLocation, useNavigate } from 'react-router';

/** The landing page sections the header links to. */
export const SECTIONS = [
  { id: 'exams', label: 'آزمون‌ها' },
  { id: 'courses', label: 'دوره‌ها' },
  { id: 'about', label: 'درباره ما' },
  { id: 'contact', label: 'تماس' },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];

/**
 * Go to a landing section from anywhere. Routing is hash-based, so `#section` can't be
 * used as a link: on the landing page this scrolls, elsewhere it opens the landing
 * page and asks it to scroll (see `useScrollToRequestedSection`).
 */
export function useGoToSection() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  return (id: SectionId) => {
    if (pathname === '/') document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
    else navigate('/', { state: { section: id } });
  };
}

/** On the landing page: scroll to the section another page asked for, or to the top. */
export function useScrollToRequestedSection() {
  const location = useLocation();
  const section = (location.state as { section?: string } | null)?.section;
  useEffect(() => {
    if (!section) { window.scrollTo(0, 0); return; }
    const frame = requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [section, location.key]);
}

/** Which landing section is under the header, for the nav's current item. */
export function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<SectionId | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const nodes = SECTIONS.map((s) => document.getElementById(s.id)).filter((n): n is HTMLElement => Boolean(n));
    if (!nodes.length) return;
    const seen = new Map<string, boolean>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) seen.set(entry.target.id, entry.isIntersecting);
      const first = SECTIONS.find((s) => seen.get(s.id));
      setActive(first ? first.id : null);
    }, { rootMargin: '-72px 0px -55% 0px' });
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [enabled]);
  return active;
}
