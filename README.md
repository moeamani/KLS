# KLS School · IELTS mock (branch `IELTS`)

This branch is a focused build of the KLS School platform with only two parts:

1. **Landing** (`/`): an IELTS mock landing page, mobile first. Its hero card cycles
   exam pass → exam in progress → result with a dithered, iridescent dissolve.
2. **Exam** (`/exam`): starts a sample instant mock and runs it end to end:
   briefing and sound check → Listening → Reading → Writing → finish (Listening and Reading bands
   revealed with the same dissolve) → result report and answer key (`/exam/:id/result`).

The full platform (public site, student, parent, teacher and admin panels) lives on the other
branches.

## Run

```bash
npm install
npm run dev        # http://localhost:4173
```

`npm run build` writes a static build to `dist/` (hash routing, works on any static host).

## Responsive exam

- **Phones:** compact header (timer, end, tools, guide), question navigator shows the current
  part only, Reading and Writing switch between text/question and answer with tabs, safe-area
  padding at the bottom.
- **Short screens** (phones in landscape, height ≤ 540px, Tailwind variant `short:`): the section
  progress bar and part tabs are hidden so the content keeps most of the height.
- **Tablets and desktops:** part tabs, full navigator; from 1024px Reading and Writing show text
  and questions/answer side by side.
- Prototype tools (auto-fill, fast-forward, simulated disconnect, second tab) are an icon in the
  exam header, so they never cover the content.

## The dissolve effect

`src/components/DitherSwap.tsx`. Change `swapKey` and the old content dissolves behind a wide arc
of ordered-dither dots in rainbow colors while the new content is revealed (CSS radial masks plus a
canvas). The outgoing layer is a frozen copy of the previous markup. `appear` plays it on mount.
It respects `prefers-reduced-motion`.

Used in: the landing showcase card and its pill, the "ready for the next section" card, and the
band reveal on the finish page.

## Documentation

[docs/02-ielts-mock.md](docs/02-ielts-mock.md) describes the mock exam rules, scoring and edge
cases. Routes in it refer to the full platform; on this branch the exam lives under `/exam`.

The mock is practice and is not an official IELTS result.
