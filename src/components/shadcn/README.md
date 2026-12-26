# shadcn/ui components for KLS

These are shadcn/ui (new-york, Tailwind v4) components copied into the project and
tuned for KLS. Edit them freely: that is how shadcn is meant to be used.

What differs from upstream:

- **Tokens.** HeroUI already defines `accent`, `muted`, `background`, `foreground`
  and `border`, so these copies use `primary`, `subtle`, `card`, `input`, `ring`
  and `destructive` (see the shadcn block in `src/styles/globals.css`). Upstream
  `bg-accent` became `bg-subtle`, `bg-background` became `bg-card`.
- **RTL.** Physical sides are logical (`ps-*`, `end-*`, `text-start`), and the app
  wraps everything in Radix's `Direction.Provider dir="rtl"` (src/App.tsx).
- **Icons.** Remix Icon instead of lucide, to keep one icon set.
- **Look.** Flat KLS buttons with a soft shadow, white fields with a 1px border
  and a 3px focus halo, larger radii.

To add another component, copy it from ui.shadcn.com (new-york v4) and apply the
same three changes.
