import { ArrowLeft, ChartLine, Display, GraduationCap, Headphones } from '@gravity-ui/icons';
import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Link } from 'react-router';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { Container } from './ui';
import './stage.css';

const exams = [
  { title: 'ماک کامل آیلتس', detail: 'آنلاین، حضوری یا ترکیبی', to: '/exam', icon: Display, tone: 'bg-blue-50 text-blue-600' },
  { title: 'ماک تک‌مهارت', detail: 'تمرین یک مهارت به انتخاب شما', to: '/exam?type=single', icon: Headphones, tone: 'bg-orange-50 text-orange-600' },
  { title: 'تعیین سطح زبان', detail: '۱۵ سؤال، همراه با پیشنهاد دوره', to: '/exam?type=placement', icon: GraduationCap, tone: 'bg-emerald-50 text-emerald-700' },
  { title: 'آزمون کلاس', detail: 'ارزیابی پیشرفت با کد مدرس', to: '/exam?type=progress', icon: ChartLine, tone: 'bg-violet-50 text-violet-600' },
];

export function Stage() {
  const hero = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 64]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);

  return (
    <>
      <section className="sky" ref={hero} aria-labelledby="hero-heading">
        <Container className="sky-layout">
          <div className="sky-copy">
            <div className="sky-tag"><span aria-hidden />آزمون آزمایشی آیلتس</div>
            <h1 id="hero-heading">
              قبل از آیلتس،<br />
              <span>آیلتس بدهید!
                <svg viewBox="0 0 380 21" preserveAspectRatio="none" aria-hidden>
                  <path d="M4 18Q118 -4 375 9Q241 7 12 20Z" fill="currentColor" />
                </svg>
              </span>
            </h1>
            <p>هر چهار مهارت را در شرایط واقعی آزمون تمرین کنید و کارنامه کامل را همراه با بازخورد ممتحن بگیرید.</p>
            <div className="sky-links">
              <Link to="/exam">رزرو آزمون ماک <ArrowLeft aria-hidden /></Link>
              <Link to="/exam?type=placement">تعیین سطح رایگان</Link>
            </div>
          </div>
          <motion.div className="sky-visual" aria-hidden style={reduced ? undefined : { y, scale }}>
            <img src={`${import.meta.env.BASE_URL}ielts-hero.webp`} alt="" width="1536" height="1024" fetchPriority="high" />
          </motion.div>
        </Container>
      </section>
      <section id="exams" aria-labelledby="exam-options">
        <Container>
          <h2 id="exam-options" className="sr-only">انتخاب آزمون</h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
            {exams.map(({ title, detail, to, icon: Icon, tone }, i) => (
              <motion.div key={to}
                initial={reduced ? false : { y: 18, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }}
                transition={{ delay: 0.06 * i, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                whileHover={reduced ? undefined : { y: -4, transition: { type: 'spring', stiffness: 330, damping: 21 } }}>
                <Link to={to} className="exam-link group">
                  <span className="flex items-center justify-between">
                    <span className={'grid size-11 place-items-center rounded-[14px] ' + tone}><Icon className="size-6" aria-hidden /></span>
                    <ArrowLeft aria-hidden className="size-5 text-gray-400 transition-transform group-hover:-translate-x-1 group-hover:text-brand" />
                  </span>
                  <h3 className="mt-5 text-base font-bold sm:text-xl">{title}</h3>
                  <p className="mt-1 text-[13px] leading-6 text-ink-2 sm:text-[15px]">{detail}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
