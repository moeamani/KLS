# KLS School · IELTS mock (branch `IELTS`)

This branch includes the KLS landing page, IELTS mock and placement exams, and dashboards
for candidates, examiners, test authors, and administrators.

Candidates see a waiting screen after submitting a mock exam. The report reveals every
booked skill together after the required manual grades are recorded and the result is released.
New demo sessions enable automatic release after the final examiner grade. Administrators can
require approval, and they publish automatically marked mocks that have no examiner.

## Run

```bash
npm install
npm run dev        # http://localhost:4173
```

`npm run build` writes a static build to `dist/` (hash routing, works on any static host).

## Responsive exam

- **Phones:** compact header (timer, end, tools, guide), question navigator shows the current
  part only. Reading and Writing switch between text/question and answer using segmented controls, with safe-area
  padding at the bottom.
- **Short screens** (phones in landscape, height ≤ 540px, Tailwind variant `short:`): the section
  status strip is hidden so the content keeps most of the height.
- **Desktops (1024px and up):** a question navigator beside the exam. Reading and Writing show the
  text and answer area side by side.
- Prototype tools (auto-fill, fast-forward, simulated disconnect, second tab) are an icon in the
  exam header, so they never cover the content.

## Interface

The landing, booking flow, and dashboards use BoardUI. The interactive landing preview is
built from interface components and React Motion. It supports reduced motion.

Run the release regression tests with `node --test tests/result-release.test.mjs`.

## Documentation

[docs/02-ielts-mock.md](docs/02-ielts-mock.md) describes the mock exam rules, scoring and edge
cases. Routes in it refer to the full platform; on this branch the exam lives under `/exam`.

The mock is practice and is not an official IELTS result.
