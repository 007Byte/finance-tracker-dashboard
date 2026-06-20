/**
 * src/components/gamification/LevelUpModal.tsx
 * Full-screen celebration modal shown when a user levels up.
 * Uses Motion (Framer Motion v12) for animations.
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Star, X } from 'lucide-react';
import { cn } from '../ui/Card.js';
import { LEVEL_UNLOCKS } from '../../utils/xpEngine.js';
import { LEVELS } from '../../types/index.js';

interface LevelUpModalProps {
  show: boolean;
  oldLevel: number;
  newLevel: number;
  onClose: () => void;
}

const LEVEL_COLORS: Record<number, { gradient: string; ring: string; badge: string }> = {
  2: { gradient: 'from-orange-400 to-amber-500',  ring: 'ring-orange-400',  badge: 'bg-orange-500'  },
  3: { gradient: 'from-emerald-400 to-teal-500',  ring: 'ring-emerald-400', badge: 'bg-emerald-500' },
  4: { gradient: 'from-blue-400 to-indigo-500',   ring: 'ring-blue-400',    badge: 'bg-blue-500'    },
  5: { gradient: 'from-violet-400 to-purple-500', ring: 'ring-violet-400',  badge: 'bg-violet-500'  },
  6: { gradient: 'from-rose-400 to-pink-500',     ring: 'ring-rose-400',    badge: 'bg-rose-500'    },
  7: { gradient: 'from-amber-400 to-yellow-300',  ring: 'ring-amber-400',   badge: 'bg-amber-500'   },
};

const CONFETTI_ITEMS = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  delay: Math.random() * 0.5,
  color: ['bg-emerald-400', 'bg-amber-400', 'bg-indigo-400', 'bg-pink-400', 'bg-purple-400'][i % 5],
}));

export function LevelUpModal({ show, oldLevel, newLevel, onClose }: LevelUpModalProps) {
  const levelDef    = LEVELS.find((l) => l.level === newLevel);
  const colors      = LEVEL_COLORS[newLevel] ?? LEVEL_COLORS[2];
  const unlocks     = LEVEL_UNLOCKS[newLevel] ?? [];

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Confetti */}
          {CONFETTI_ITEMS.map((item) => (
            <motion.div
              key={item.id}
              className={cn('absolute w-3 h-3 rounded-sm opacity-90', item.color)}
              style={{ left: `${item.x}%`, top: '-20px' }}
              initial={{ y: -20, rotate: 0, opacity: 1 }}
              animate={{ y: '110vh', rotate: 720, opacity: 0 }}
              transition={{ duration: 2.5, delay: item.delay, ease: 'easeIn' }}
            />
          ))}

          {/* Modal card */}
          <motion.div
            className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 max-w-md w-full text-center overflow-hidden"
            initial={{ scale: 0.5, opacity: 0, y: 60 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 40 }}
            transition={{ type: 'spring', damping: 18, stiffness: 300 }}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Background gradient blob */}
            <div className={cn('absolute -top-12 -left-12 w-48 h-48 rounded-full opacity-10 bg-gradient-to-br blur-3xl', colors.gradient)} />
            <div className={cn('absolute -bottom-12 -right-12 w-48 h-48 rounded-full opacity-10 bg-gradient-to-tl blur-3xl', colors.gradient)} />

            {/* Stars burst */}
            <motion.div
              className="flex justify-center mb-4"
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.2, 1] }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="flex items-center gap-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0, rotate: -30 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ delay: 0.1 * i + 0.3, duration: 0.3 }}
                  >
                    <Star className={cn('w-5 h-5 fill-current', i < 3 ? 'text-amber-400' : 'text-slate-200 dark:text-slate-700')} />
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Level badge */}
            <motion.div
              className="flex justify-center mb-5"
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.15 }}
            >
              <div className={cn('relative w-28 h-28 rounded-3xl flex flex-col items-center justify-center shadow-xl ring-4', colors.badge, colors.ring)}>
                <Sparkles className="w-5 h-5 text-white/70 mb-0.5" />
                <span className="text-4xl font-black text-white leading-none">{newLevel}</span>
                <span className="text-white/80 text-xs font-bold uppercase tracking-wider mt-0.5">
                  {levelDef?.name ?? 'Level Up'}
                </span>
              </div>
            </motion.div>

            {/* Text */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">
                You leveled up from Lv.{oldLevel} to
              </p>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-1">
                Level {newLevel}: {levelDef?.name}
              </h2>
            </motion.div>

            {/* Unlocks */}
            {unlocks.length > 0 && (
              <motion.div
                className="mt-5 text-left"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
              >
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 text-center">
                  🎁 You've Unlocked
                </p>
                <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 space-y-2">
                  {unlocks.map((unlock, i) => (
                    <motion.div
                      key={unlock}
                      className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300"
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + i * 0.08 }}
                    >
                      <span className="text-emerald-500 font-bold">✓</span>
                      {unlock}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* CTA */}
            <motion.button
              className={cn('mt-6 w-full py-3 rounded-2xl text-white font-bold text-sm bg-gradient-to-r shadow-lg', colors.gradient)}
              onClick={onClose}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Keep Building! 🚀
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
