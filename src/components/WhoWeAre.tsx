import { motion, type Variants } from 'motion/react';
import { Sparkles, Users, TrendingUp, Shield, Heart } from 'lucide-react';
import { Card, cn } from './ui/Card';

// ─── Brand copy ─────────────────────────────────────────────────────────────
// Voice: Empowering · Trajectory-focused · Democratizing · Peer-validated
// Tone:  Low formality · High-Warm energy · Low technical depth
// Ref:   .claude/brand-voice-guidelines.md  (Wealth In You v1.0)
// ────────────────────────────────────────────────────────────────────────────

const BELIEFS = [
  {
    icon: Sparkles,
    color: 'text-emerald-500',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    title: 'The wealth is already in you.',
    body:
      'Building generational wealth isn\'t reserved for the privileged, the lucky, or the already-rich. The capacity is already inside you — in your earning potential, your discipline, your willingness to act. We\'re here to help you reveal it.',
  },
  {
    icon: TrendingUp,
    color: 'text-blue-500',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    title: 'We measure where you\'re going.',
    body:
      'Your Wealth Score isn\'t about what you have today. It\'s about your trajectory — where your decisions are taking you. A 25-year-old with $3K and three income streams can outpace a 50-year-old with $500K and one paycheck. That\'s the game.',
  },
  {
    icon: Users,
    color: 'text-purple-500',
    bg: 'bg-purple-50 dark:bg-purple-950/40',
    title: 'Real strategies from real people.',
    body:
      'No gurus. No algorithms. Every strategy in our Community comes from people at your exact Wealth Score tier who tried something, gained points, and shared it. When 4,000 users at your level say it worked — that\'s proof.',
  },
  {
    icon: Shield,
    color: 'text-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    title: 'The tools were always there. We made them yours.',
    body:
      'Tax optimization, income diversification, wealth trajectory scoring — institutional investors have used these for decades. We built WIY so every everyday household has access to the same intelligence.',
  },
  {
    icon: Heart,
    color: 'text-pink-500',
    bg: 'bg-pink-50 dark:bg-pink-950/40',
    title: 'We\'re building for the next generation too.',
    body:
      'The decisions you make on WIY today change what your family starts with tomorrow. We think in decades. We celebrate generational milestones. We know that a household that reaches Diamond tier isn\'t just building their own wealth — they\'re rewriting the starting line for everyone who comes after them.',
  },
];

const WHAT_WE_ARE_NOT = [
  { label: 'Not a budgeting app', detail: 'We don\'t track lattes. We don\'t set spending categories. We assume you\'re competent at spending.' },
  { label: 'Not a financial advisor', detail: 'We\'re your intelligence layer — not your licensed advisor. We show you what moves the needle. You make the call.' },
  { label: 'Not just for the wealthy', detail: 'No six-figure AUM requirement. No minimum balance. If you\'re earning and building, you belong here.' },
];

// ─── Animation variants ───────────────────────────────────────────────────────
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] },
  }),
};

// ─── Component ────────────────────────────────────────────────────────────────
export function WhoWeAre() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-12">

      {/* ── Hero ── */}
      <motion.div
        className="text-center space-y-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Eyebrow */}
        <p className="text-xs font-semibold tracking-widest uppercase text-emerald-600 dark:text-emerald-400">
          Who We Are
        </p>

        {/* Primary tagline */}
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
          The Wealth Is Already{' '}
          <span className="text-emerald-600 dark:text-emerald-400">In You.</span>
        </h1>

        {/* Mission statement */}
        <p className="text-lg text-slate-500 dark:text-slate-400 font-medium max-w-xl mx-auto">
          Helping everyday people build generational wealth.
        </p>

        {/* Divider */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <div className="h-px flex-1 max-w-[80px] bg-slate-200 dark:bg-slate-700" />
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <div className="h-px flex-1 max-w-[80px] bg-slate-200 dark:bg-slate-700" />
        </div>
      </motion.div>

      {/* ── Opening statement ── */}
      <motion.div
        className="rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 border border-emerald-100 dark:border-emerald-900/50 p-8"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
      >
        <p className="text-slate-700 dark:text-slate-300 text-base sm:text-lg leading-relaxed">
          For too long, the strategies that build real wealth — income diversification, tax
          optimization, long-term trajectory planning — have been locked behind expensive
          advisors and six-figure minimums.
        </p>
        <p className="mt-4 text-slate-700 dark:text-slate-300 text-base sm:text-lg leading-relaxed">
          <span className="font-semibold text-slate-900 dark:text-white">
            Wealth In You changes that.
          </span>{' '}
          We built this platform so every everyday household has access to the same
          intelligence institutional investors have always had — without the gatekeepers.
        </p>
      </motion.div>

      {/* ── Beliefs grid ── */}
      <div className="space-y-4">
        <motion.h2
          className="text-xs font-semibold tracking-widest uppercase text-slate-400 dark:text-slate-500 px-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
        >
          What We Believe
        </motion.h2>

        {BELIEFS.map((belief, i) => {
          const Icon = belief.icon;
          return (
            <motion.div
              key={belief.title}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
            >
              <Card className="flex gap-4 p-5 sm:p-6">
                {/* Icon */}
                <div
                  className={cn(
                    'flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center',
                    belief.bg
                  )}
                >
                  <Icon className={cn('w-5 h-5', belief.color)} />
                </div>

                {/* Text */}
                <div className="space-y-1 min-w-0">
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base leading-snug">
                    {belief.title}
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                    {belief.body}
                  </p>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* ── What we are not ── */}
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
      >
        <h2 className="text-xs font-semibold tracking-widest uppercase text-slate-400 dark:text-slate-500 px-1">
          What We Are Not
        </h2>

        <div className="rounded-3xl border border-slate-100 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
          {WHAT_WE_ARE_NOT.map((item) => (
            <div
              key={item.label}
              className="flex gap-3 p-5 bg-white dark:bg-slate-950"
            >
              {/* "✕" pill */}
              <span className="flex-shrink-0 mt-0.5 text-xs font-bold text-slate-400 dark:text-slate-600 bg-slate-100 dark:bg-slate-800 rounded-full px-2 py-0.5 h-fit">
                ✕
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                  {item.label}
                </p>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Closing call to action ── */}
      <motion.div
        className="text-center space-y-3 pt-2 pb-4"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.4 }}
      >
        <p className="text-slate-900 dark:text-white font-semibold text-lg sm:text-xl">
          We assume you're capable.
          <br />
          We assume you're motivated.
          <br />
          We assume{' '}
          <span className="text-emerald-600 dark:text-emerald-400">
            the wealth is already in you.
          </span>
        </p>
        <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-md mx-auto leading-relaxed">
          We're just here to help you build it — for you, and for the generations after you.
        </p>
      </motion.div>

    </div>
  );
}
