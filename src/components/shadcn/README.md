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

## Where they are used

- **Site:** header, sign-in dialog, landing, login and 404 (`src/components/site`, `src/pages`).
- **Panels** (candidate, examiner, author, admin): everything under `src/features/dash`
  and `src/pages/dash`. `src/features/dash/fields.tsx` composes these parts into the
  panels' recipes: `TextField`, `TextAreaField`, `SelectField`, `NumberField` (Field +
  label + hint around each control), `CheckboxField`, `SwitchField`, `SwitchCard`,
  `Meter`, `ConfirmDialog`, `PanelDialog`, `DetailSheet` and `TabCount`.
- **Toasts:** `sonner`, mounted once in `src/App.tsx`. Call `toast()` from `'sonner'`.

KLS additions to upstream: Badge tones `success`, `warning`, `danger` and `info` on the
KLS ramps; `NumberInput` (Persian digits, − / + steppers, arrow keys); `TableCell
asHeader` for row headers; `ToggleGroup` styled as a segmented control.

The exam runner (`src/features/mock`) and the booking pages still use HeroUI and BoardUI.
