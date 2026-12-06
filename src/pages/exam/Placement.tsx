import { ArrowLeft, ArrowRight, CircleCheckFill, Clock } from '@gravity-ui/icons';
import { Button, Card, cn } from '@heroui/react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { DitherSwap } from '@/components/DitherSwap';
import { Page, PageHeader } from '@/components/ui/Page';
import { PLACEMENT, placementResult } from '@/data/placement';
import { clock, faNumber } from '@/lib/format';

// Placement test (design document, «آزمون کوتاه تعیین سطح»): 15 minutes, 15 grammar and
// vocabulary items from A1 to C1. The result is a CEFR level and a suggested class, never a band.

const MINUTES = 15;
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'] as const;

export function PlacementPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const audience = params.get('audience') === 'teens' ? 'teens' : 'adults';
  const [stage, setStage] = useState<'intro' | 'test' | 'done'>('intro');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [left, setLeft] = useState(MINUTES * 60);

  useEffect(() => {
    if (stage !== 'test') return;
    const t = setInterval(() => setLeft((s) => {
      if (s <= 1) { setStage('done'); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [stage]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [stage]);

  const correct = PLACEMENT.filter((q) => answers[q.id] === q.answer).length;
  const result = placementResult(correct);
  const byLevel = useMemo(() => LEVELS.map((level) => {
    const items = PLACEMENT.filter((q) => q.level === level);
    return { level, total: items.length, right: items.filter((q) => answers[q.id] === q.answer).length };
  }), [answers]);
  const answered = Object.keys(answers).length;

  if (stage === 'intro') {
    return (
      <Page width="narrow">
        <PageHeader title="آزمون تعیین سطح" description="برای پذیرش زبان‌آموز جدید: سطح فعلی، نقاط قوت و ضعف و کلاس مناسب شما را نشان می‌دهد. نمره آیلتس ثبت نمی‌شود." />
        <Card className="gap-4 p-5">
          <dl className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-surface-secondary p-3"><dt className="text-[12px] text-muted">مدت</dt><dd className="mt-1 font-bold">{faNumber(MINUTES)} دقیقه</dd></div>
            <div className="rounded-xl bg-surface-secondary p-3"><dt className="text-[12px] text-muted">سؤال</dt><dd className="mt-1 font-bold">{faNumber(PLACEMENT.length)}</dd></div>
            <div className="rounded-xl bg-surface-secondary p-3"><dt className="text-[12px] text-muted">گروه</dt><dd className="mt-1 font-bold">{audience === 'teens' ? 'نوجوان' : 'بزرگسال'}</dd></div>
          </dl>
          <ul className="grid gap-2 text-sm leading-7 text-ink-2">
            <li className="flex gap-2"><CircleCheckFill className="mt-1.5 size-4 shrink-0 text-accent" />سؤال‌ها از آسان (A1) تا سخت (C1) پیش می‌روند؛ اگر جوابی را نمی‌دانید، رد شوید.</li>
            <li className="flex gap-2"><CircleCheckFill className="mt-1.5 size-4 shrink-0 text-accent" />دستور زبان و واژگان اینجا سنجیده می‌شود؛ مهارت گفتاری را کارشناس آموزش در یک گفت‌وگوی کوتاه بررسی می‌کند.</li>
            <li className="flex gap-2"><CircleCheckFill className="mt-1.5 size-4 shrink-0 text-accent" />می‌توانید به سؤال‌های قبلی برگردید و پاسخ را عوض کنید.</li>
          </ul>
          <div className="flex justify-end gap-2 border-t border-separator pt-4">
            <Button variant="tertiary" onPress={() => navigate('/exam')}>انتخاب آزمون دیگر</Button>
            <Button onPress={() => setStage('test')}>شروع تعیین سطح<ArrowLeft /></Button>
          </div>
        </Card>
      </Page>
    );
  }

  if (stage === 'done') {
    return (
      <Page width="narrow">
        <div className="grid gap-5">
          <div className="text-center">
            <div className="text-[13px] text-muted">نتیجه آزمون تعیین سطح</div>
            <h1 className="mt-1 text-[22px] font-bold">سطح پیشنهادی شما</h1>
          </div>
          <DitherSwap swapKey="result" appear duration={1400} className="overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center gap-5 rounded-2xl bg-[var(--kl-blue-600)] p-5 text-white sm:p-6">
              <div className="grid size-24 shrink-0 place-items-center rounded-2xl bg-white text-[var(--kl-blue-600)]">
                <span className="latin text-[40px] leading-none font-extrabold">{result.cefr}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="latin text-lg font-bold">{result.title}</div>
                <div className="mt-1 text-[13px] leading-6 text-white/80">{faNumber(correct)} پاسخ درست از {faNumber(PLACEMENT.length)} · کلاس پیشنهادی: سطح <bdi className="latin font-semibold">{(audience === 'teens' ? result.teens : result.adults).toUpperCase()}</bdi> {audience === 'teens' ? 'نوجوانان' : 'بزرگسالان'}</div>
              </div>
            </div>
          </DitherSwap>
          <Card className="p-4 sm:p-5">
            <h2 className="text-[15px] font-bold">پاسخ‌های درست در هر سطح</h2>
            <ul className="mt-4 grid gap-3">
              {byLevel.map((row) => (
                <li key={row.level} className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 text-[13px]">
                  <span className="latin font-bold">{row.level}</span>
                  <span className="flex gap-1.5" aria-hidden>
                    {Array.from({ length: row.total }, (_, i) => <span key={i} className={cn('h-2.5 flex-1 rounded-full', i < row.right ? 'bg-accent' : 'bg-default')} />)}
                  </span>
                  <span className="w-14 text-end text-ink-2 tabular">{faNumber(row.right)} از {faNumber(row.total)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-separator pt-3 text-[13px] leading-7 text-ink-2">قدم بعد: یک گفت‌وگوی ۵ دقیقه‌ای با کارشناس آموزش برای سنجش مهارت گفتاری. پس از آن سطح قطعی و کلاس شما اعلام می‌شود.</p>
          </Card>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
            <Button variant="tertiary" onPress={() => navigate('/')}>صفحه اصلی</Button>
            <Button onPress={() => navigate('/exam')}>دیدن آزمون‌های ماک<ArrowLeft /></Button>
          </div>
        </div>
      </Page>
    );
  }

  const q = PLACEMENT[index];
  const last = index === PLACEMENT.length - 1;
  return (
    <Page width="narrow">
      <div className="grid gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="text-[13px] font-semibold text-ink-2">سؤال {faNumber(index + 1)} از {faNumber(PLACEMENT.length)}</div>
          <div className={cn('flex items-center gap-1.5 text-[15px] font-bold tabular', left <= 60 && 'text-danger')} role="timer" aria-label="زمان باقی‌مانده">
            <Clock className="size-4" /><span dir="ltr">{clock(left)}</span>
          </div>
        </div>
        <div className="flex gap-1" aria-hidden>
          {PLACEMENT.map((item, i) => <span key={item.id} className={cn('h-1.5 flex-1 rounded-full transition-colors', i === index ? 'bg-accent' : answers[item.id] != null ? 'bg-accent/40' : 'bg-default')} />)}
        </div>
        <Card className="exam-text gap-5 p-5 sm:p-6">
          <div className="text-[11.5px] font-bold tracking-[0.14em] text-accent">CHOOSE THE BEST ANSWER</div>
          <p className="text-[19px] leading-8 font-semibold">{q.prompt}</p>
          <div role="radiogroup" aria-label={q.prompt} className="grid gap-2">
            {q.options.map((option, i) => {
              const on = answers[q.id] === i;
              return (
                <button key={option} type="button" role="radio" aria-checked={on} onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                  className={cn('flex min-h-12 items-center gap-3 rounded-xl border px-4 text-start text-[15.5px] outline-none transition-[background-color,border-color] focus-visible:ring-2 focus-visible:ring-focus',
                    on ? 'border-accent bg-accent-soft font-semibold text-accent-soft-foreground' : 'border-border bg-surface hover:border-line-strong')}>
                  <span className={cn('grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-bold', on ? 'bg-accent text-white' : 'bg-surface-secondary text-ink-2')}>{'ABC'[i]}</span>
                  {option}
                </button>
              );
            })}
          </div>
        </Card>
        <div className="flex items-center justify-between gap-2">
          <Button variant="tertiary" isDisabled={index === 0} onPress={() => setIndex((i) => i - 1)}><ArrowRight />قبلی</Button>
          <span className="text-[12px] text-muted">{faNumber(answered)} پاسخ</span>
          {last
            ? <Button onPress={() => setStage('done')}>پایان و دیدن نتیجه</Button>
            : <Button variant={answers[q.id] != null ? 'primary' : 'secondary'} onPress={() => setIndex((i) => i + 1)}>{answers[q.id] != null ? 'بعدی' : 'رد شدن'}<ArrowLeft /></Button>}
        </div>
      </div>
    </Page>
  );
}
