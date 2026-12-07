import { ArrowLeft, ArrowRight, Clock } from '@gravity-ui/icons';
import { Button, cn } from '@heroui/react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { DitherSwap } from '@/components/DitherSwap';
import { Panel, Screen, Stat, Ticket, Title } from '@/components/exam/kit';
import { Shape } from '@/pages/landing/ui';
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
    const bar = (
      <>
        <Button variant="tertiary" className="max-sm:hidden" onPress={() => navigate('/exam')}>انتخاب آزمون دیگر</Button>
        <span className="flex-1 max-sm:hidden" />
        <Button size="lg" className="max-sm:flex-1" onPress={() => setStage('test')}>شروع تعیین سطح<ArrowLeft /></Button>
      </>
    );
    return (
      <Screen width="sm" bar={bar}>
        <Title eyebrow="رایگان · بدون ثبت‌نام" title="آزمون تعیین سطح" sub="سطح فعلی، نقاط قوت و ضعف و کلاس مناسب شما را نشان می‌دهد. نمره آیلتس ثبت نمی‌شود." />
        <Panel className="mt-6 short:mt-4">
          <dl className="grid grid-cols-3 divide-x divide-x-reverse divide-[#1e1f63]/[0.08] rounded-2xl bg-[#f5f6fe] py-3.5 text-center ring-1 ring-[#1e1f63]/[0.05]">
            <Stat label="مدت" className="px-2">{faNumber(MINUTES)} دقیقه</Stat>
            <Stat label="سؤال" className="px-2">{faNumber(PLACEMENT.length)}</Stat>
            <Stat label="گروه" className="px-2">{audience === 'teens' ? 'نوجوان' : 'بزرگسال'}</Stat>
          </dl>
          <ul className="mt-5 grid gap-2">
            {[
              <>سؤال‌ها از آسان (<span className="latin">A1</span>) تا سخت (<span className="latin">C1</span>) پیش می‌روند؛ اگر جوابی را نمی‌دانید، رد شوید.</>,
              'دستور زبان و واژگان اینجا سنجیده می‌شود؛ مهارت گفتاری را کارشناس آموزش در یک گفت‌وگوی کوتاه بررسی می‌کند.',
              'می‌توانید به سؤال‌های قبلی برگردید و پاسخ را عوض کنید.',
            ].map((line, i) => (
              <li key={i} className="flex gap-3 text-[14px] leading-7 text-ink-2">
                <span aria-hidden className="mt-[11px] size-1.5 shrink-0 rounded-full bg-[#e3961a]" />
                <span className="min-w-0">{line}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </Screen>
    );
  }

  if (stage === 'done') {
    const suggested = (audience === 'teens' ? result.teens : result.adults).toUpperCase();
    const bar = (
      <>
        <Button variant="tertiary" className="max-sm:hidden" onPress={() => navigate('/')}>صفحه اصلی</Button>
        <span className="flex-1 max-sm:hidden" />
        <Button size="lg" className="max-sm:flex-1" onPress={() => navigate('/exam')}>دیدن آزمون‌های ماک<ArrowLeft /></Button>
      </>
    );
    return (
      <Screen width="sm" bar={bar}>
        <Title eyebrow="نتیجه آزمون تعیین سطح" title="سطح پیشنهادی شما" />
        <DitherSwap swapKey="result" appear duration={1400} className="mt-6 rounded-[28px] short:mt-4">
          <Ticket head={
            <div className="flex items-center gap-5">
              <span className="relative grid size-24 shrink-0 place-items-center short:size-20">
                <Shape kind="flower" className="absolute inset-0 size-full" color="#fff" />
                <span className="latin relative text-[34px] leading-none font-black text-[#1e1f63]">{result.cefr}</span>
              </span>
              <div className="min-w-0 flex-1">
                <div className="latin w-fit text-[18px] font-bold">{result.title}</div>
                <div className="mt-1 text-[13px] leading-6 text-white/75">{faNumber(correct)} پاسخ درست از {faNumber(PLACEMENT.length)}</div>
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#f2b54a] px-3 py-1 text-[12.5px] font-extrabold text-[#1e1f63]">
                  کلاس پیشنهادی: <bdi className="latin">{suggested}</bdi> {audience === 'teens' ? 'نوجوانان' : 'بزرگسالان'}
                </div>
              </div>
            </div>
          } />
        </DitherSwap>
        <Panel className="mt-4">
          <h2 className="text-[15.5px] font-black text-[#1e1f63]">پاسخ‌های درست در هر سطح</h2>
          <ul className="mt-4 grid gap-3">
            {byLevel.map((row) => (
              <li key={row.level} className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 text-[13px]">
                <span className="latin font-bold">{row.level}</span>
                <span className="flex gap-1.5" aria-hidden>
                  {Array.from({ length: row.total }, (_, i) => <span key={i} className={cn('h-2.5 flex-1 rounded-full', i < row.right ? 'bg-[#2f3194]' : 'bg-[#eef0fb]')} />)}
                </span>
                <span className="w-14 text-end text-ink-2 tabular">{faNumber(row.right)} از {faNumber(row.total)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-[#1e1f63]/[0.07] pt-3 text-[13px] leading-7 text-ink-2">قدم بعد: یک گفت‌وگوی ۵ دقیقه‌ای با کارشناس آموزش برای سنجش مهارت گفتاری. پس از آن سطح قطعی و کلاس شما اعلام می‌شود.</p>
        </Panel>
      </Screen>
    );
  }

  const q = PLACEMENT[index];
  const last = index === PLACEMENT.length - 1;
  const bar = (
    <>
      <Button variant="secondary" isDisabled={index === 0} onPress={() => setIndex((i) => i - 1)}><ArrowRight />قبلی</Button>
      <span className="flex-1 text-center text-[12.5px] text-muted">{faNumber(answered)} از {faNumber(PLACEMENT.length)} پاسخ</span>
      {last
        ? <Button size="lg" onPress={() => setStage('done')}>پایان و دیدن نتیجه</Button>
        : <Button size="lg" variant={answers[q.id] != null ? 'primary' : 'secondary'} onPress={() => setIndex((i) => i + 1)}>{answers[q.id] != null ? 'بعدی' : 'رد شدن'}<ArrowLeft /></Button>}
    </>
  );
  return (
    <Screen width="sm" bar={bar}>
      <div className="flex items-center justify-between gap-3">
        <div className="text-[14px] font-extrabold text-[#1e1f63]">سؤال {faNumber(index + 1)} <span className="font-medium text-muted">از {faNumber(PLACEMENT.length)}</span></div>
        <div role="timer" aria-label="زمان باقی‌مانده" className={cn('flex items-center gap-1.5 rounded-full px-3 py-1 text-[15px] font-bold tabular transition-colors', left <= 60 ? 'bg-danger text-white' : 'bg-[#eef0fb] text-[#1e1f63]')}>
          <Clock className="size-4" /><span dir="ltr">{clock(left)}</span>
        </div>
      </div>
      <div className="mt-3 flex gap-1" aria-hidden>
        {PLACEMENT.map((item, i) => <span key={item.id} className={cn('h-1.5 flex-1 rounded-full transition-colors', i === index ? 'bg-[#e3961a]' : answers[item.id] != null ? 'bg-[#2f3194]' : 'bg-[#1e1f63]/10')} />)}
      </div>
      <Panel className="exam-text mt-4">
        <div className="text-[11.5px] font-bold tracking-[0.14em] text-[#e3961a]">CHOOSE THE BEST ANSWER</div>
        <p className="mt-3 text-[19px] leading-8 font-semibold text-[#1e1f63] short:mt-2 short:text-[17px]">{q.prompt}</p>
        <div role="radiogroup" aria-label={q.prompt} className="mt-5 grid gap-2 short:mt-3">
          {q.options.map((option, i) => {
            const on = answers[q.id] === i;
            return (
              <button key={option} type="button" role="radio" aria-checked={on} onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                className={cn('flex min-h-12 items-center gap-3 rounded-2xl px-4 text-start text-[15.5px] outline-none transition-[background-color,box-shadow] focus-visible:ring-2 focus-visible:ring-focus',
                  on ? 'bg-[#f5f6fe] font-semibold text-[#1e1f63] ring-2 ring-[#2f3194]' : 'bg-white ring-1 ring-[#1e1f63]/[0.12] hover:ring-[#1e1f63]/30')}>
                <span className={cn('grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-bold transition-colors', on ? 'bg-[#2f3194] text-white' : 'bg-[#eef0fb] text-[#1e1f63]/70')}>{'ABC'[i]}</span>
                {option}
              </button>
            );
          })}
        </div>
      </Panel>
    </Screen>
  );
}
