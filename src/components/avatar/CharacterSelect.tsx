/**
 * src/components/avatar/CharacterSelect.tsx
 * 8-character selection grid. Selecting a character updates the
 * avatar's base character while preserving all other equipped items.
 */

import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { BASE_CHARACTERS } from '../../config/avatarTiers.js';
import type { AvatarState } from '../../types/index.js';

interface CharacterSelectProps {
  avatar: AvatarState;
  onSelect: (characterId: string) => void;
  className?: string;
}

export function CharacterSelect({ avatar, onSelect, className }: CharacterSelectProps) {
  return (
    <Card className={cn('p-5', className)}>
      <h3 className="font-bold text-slate-900 dark:text-white mb-1">Choose Your Character</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
        Pick the character that represents you. Your tier skin and cosmetics will be applied on top.
      </p>

      <div className="grid grid-cols-4 gap-3">
        {BASE_CHARACTERS.map((char) => {
          const isSelected = avatar.character === char.id;

          return (
            <motion.button
              key={char.id}
              onClick={() => onSelect(char.id)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className={cn(
                'relative flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition-all text-center',
                isSelected
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                  : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-200 dark:hover:border-slate-700'
              )}
              aria-label={`Select ${char.name}`}
              aria-pressed={isSelected}
            >
              {/* Selected check */}
              {isSelected && (
                <CheckCircle2 className="absolute top-1.5 right-1.5 w-4 h-4 text-indigo-500" />
              )}

              {/* Character emoji */}
              <span className="text-4xl leading-none">{char.emoji}</span>

              {/* Name + description */}
              <div>
                <p className={cn(
                  'text-xs font-bold leading-tight',
                  isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-800 dark:text-slate-200'
                )}>
                  {char.name}
                </p>
                <p className="text-[9px] text-slate-400 mt-0.5 leading-snug">{char.description}</p>
              </div>

              {/* Suggested for chip */}
              <span className="text-[8px] px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full leading-none">
                {char.suggestedFor}
              </span>
            </motion.button>
          );
        })}
      </div>
    </Card>
  );
}
