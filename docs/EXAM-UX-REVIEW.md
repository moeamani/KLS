# Exam UX review (IELTS branch)

A design critique of the mock exam flow, the changes made, and the copy rules the screens now follow.

## Critique of the previous version

**Overall:** the flow was complete and responsive, but on phones the header was crowded, the start action was buried at the bottom of a long briefing, and the end-of-section dialog only warned without helping.

| Finding | Severity | Fix |
|---|---|---|
| Start button sat below five blocks of text; phones had to scroll to find it | 🔴 Critical | Sticky start bar (checkbox + «شروع Listening») on every size, with a hint why it is disabled |
| End-of-section dialog listed counts but offered no way to reach unanswered questions | 🔴 Critical | Dialog lists unanswered numbers and has «رفتن به سؤال N» |
| Header on 360px: name, timer, saved note, connection chip, tools, guide and end button competed | 🟡 Moderate | Section name and number beside the school mark, timer with a connection dot in the middle, one «⋯» menu (guide + prototype tools), one end button |
| «پایان» was ambiguous (end what? the exam?) | 🟡 Moderate | «تحویل بخش» / «تحویل Listening»; Writing says «ثبت نهایی آزمون» |
| Section progress text overlapped at 360px | 🟡 Moderate | Counts only on the current section on phones |
| Disconnect rules always expanded, pushing the start further down | 🟡 Moderate | Collapsible «اگر اینترنت قطع شد چه می‌شود؟» |
| "You will hear the recording ONCE only" was small grey text | 🟡 Moderate | Saffron line: "Plays ONCE · read Questions 1–5 first" |
| Question buttons 32px on phones | 🟢 Minor | 36px on phones |

## UX copy rules used

- **Verb-first, specific CTAs:** «شروع Listening»، «تحویل و رفتن به Reading»، «ثبت نهایی و ارسال»، «دیدن کارنامه و پاسخ‌نامه»، «شروع آزمون تازه».
- **Confirmations name the action and its consequence:** «بخش Listening را تحویل می‌دهید؟ بعد از تحویل نمی‌توانید به سؤال‌های این بخش برگردید.» Cancel says what you go back to: «برگشت به سؤال‌ها»، «ادامه نوشتن»، «ماندن در آزمون».
- **Errors: what happened + reassurance + what to do:** «اینترنت شما قطع شد. نگران نباشید: همه پاسخ‌ها ذخیره شده است. اتصال را بررسی کنید؛ وقتی برقرار شد، آزمون خودش از همین‌جا ادامه پیدا می‌کند.»
- **Status identifies the next step**. After submission, «در انتظار اعلام نتیجه» tells candidates where the complete report will appear.
- **One term per thing:** «تحویل» for handing in a section, «ثبت نهایی» for the whole written test, section names always in English (Listening, Reading, Writing, Speaking) as on the real test.

## BoardUI redesign

The landing preview uses React Motion and BoardUI controls to show the four exam skills.
The booking screen combines a settings form and a reservation summary. The timed exam keeps
section status and the timer above the workspace, with a question navigator beside the
content on desktop and below it on mobile.

Candidates see a waiting message after submission. The report and answer key become
available together after the required grades are entered and the report is released.
