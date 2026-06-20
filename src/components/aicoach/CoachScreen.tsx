/**
 * src/components/aicoach/CoachScreen.tsx
 * Full-screen AI Coach tab — complete chat experience with:
 *  - Full conversation history
 *  - All 8 quick prompt suggestions
 *  - Active nudge cards
 *  - Coach profile + context summary
 *  - Link to sharing features
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Send,
  AlertCircle,
  RefreshCw,
  ChevronRight,
  BarChart2,
  Users,
  Star,
  Bell,
  X,
  MessageCircle,
  Lightbulb,
  TrendingUp,
} from 'lucide-react';
import { Card, cn, Tabs, type TabItem } from '../ui/index.js';
import { sendCoachMessage, buildDemoContext, IS_DEMO_MODE, isRateLimited, getTimeUntilRateLimitReset } from '../../services/aiCoach.js';
import { QUICK_PROMPTS } from '../../config/aiPrompts.js';
import { useAuth } from '../../auth/AuthContext.js';
import { useAiNudges } from '../../hooks/useAiNudges.js';
import type { CoachMessage } from '../../types/index.js';

const TABS: TabItem[] = [
  { id: 'chat',   label: 'Chat',   icon: MessageCircle },
  { id: 'nudges', label: 'Nudges', icon: Bell },
];

// ─── Typing indicator ──────────────────────────────────────────────────────────
function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 mb-4">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center flex-shrink-0">
        <Sparkles className="w-4 h-4 text-white" />
      </div>
      <div className="bg-slate-100 dark:bg-slate-700 rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex gap-1 items-center">
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-slate-400"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
          <span className="text-xs text-slate-400 ml-2">Thinking…</span>
        </div>
      </div>
    </div>
  );
}

// ─── Message bubble ────────────────────────────────────────────────────────────
function MessageBubble({ message }: { message: CoachMessage; key?: React.Key | null }) {
  const isUser = message.role === 'user';

  const formatContent = (text: string) => {
    return text.split('\n').map((line, i, arr) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <span key={i}>
          {parts.map((part, j) =>
            part.startsWith('**') && part.endsWith('**')
              ? <strong key={j} className="font-semibold">{part.slice(2, -2)}</strong>
              : <span key={j}>{part}</span>
          )}
          {i < arr.length - 1 && <br />}
        </span>
      );
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn('flex gap-3 mb-4', isUser ? 'justify-end' : 'justify-start')}
    >
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center flex-shrink-0 mt-1">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
      )}
      <div className={cn(
        'max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
        isUser
          ? 'bg-emerald-600 text-white rounded-tr-sm'
          : 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-sm shadow-sm border border-slate-100 dark:border-slate-600',
      )}>
        <div>{formatContent(message.content)}</div>
        <p className={cn('text-xs mt-2 opacity-60', isUser ? 'text-right' : 'text-left')}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0 mt-1 text-white text-xs font-bold">
          U
        </div>
      )}
    </motion.div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CoachScreen() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorType, setErrorType] = useState<'rate_limited' | 'api_error' | 'network_error' | null>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'nudges'>('chat');
  const [rateLimitSeconds, setRateLimitSeconds] = useState(0);
  const [consecutiveFailures, setConsecutiveFailures] = useState(0);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const wealthScore = user?.wealth_score ?? 485;
  const level = user?.level ?? 5;
  const coachContext = buildDemoContext(wealthScore, level);

  const { nudges, dismiss, dismissAll } = useAiNudges(wealthScore);
  const activeNudgeCount = nudges.filter(n => !n.dismissed).length;

  // Welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{
        id: 'welcome',
        role: 'assistant',
        content: `Welcome to your AI Wealth Coach! 👋\n\nI'm here to help you understand your ${wealthScore} Wealth Score, plan your next financial moves, and explain any concept you encounter on your wealth-building journey.\n\nI don't have access to your specific account details — just your overall financial profile — but that's enough to give you genuinely useful guidance. What would you like to explore today?`,
        timestamp: new Date(),
      }]);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    setInput('');
    setHasError(false);
    setErrorType(null);

    const userMsg: CoachMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const reply = await sendCoachMessage(trimmed, coachContext, messages);
      setMessages(prev => [...prev, {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: reply,
        timestamp: new Date(),
      }]);
      setConsecutiveFailures(0); // Reset on success
      setLastFailedMessage(null);
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Unknown error';

      // Check if rate limited
      if (error.startsWith('rate_limited:')) {
        const seconds = parseInt(error.split(':')[1], 10);
        setErrorType('rate_limited');
        setRateLimitSeconds(seconds);
        setLastFailedMessage(trimmed);
        setMessages(prev => [...prev, {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `You're asking great questions! Let me catch my breath — try again in ${seconds} second${seconds !== 1 ? 's' : ''}.`,
          timestamp: new Date(),
        }]);
      } else {
        // API or network error
        setConsecutiveFailures(prev => prev + 1);
        setLastFailedMessage(trimmed);
        setErrorType(consecutiveFailures >= 2 ? 'network_error' : 'api_error');

        setMessages(prev => [...prev, {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            consecutiveFailures >= 2
              ? 'The AI Coach is temporarily unavailable. Your financial data and progress are safe. Please try again later.'
              : 'I\'m having trouble connecting right now. Your question has been saved — I\'ll try again shortly.',
          timestamp: new Date(),
        }]);
      }

      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, coachContext, messages, consecutiveFailures]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-blue-700 px-6 py-5">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">AI Wealth Coach</h1>
            <p className="text-sm text-emerald-100">Powered by Claude · Financial education</p>
          </div>
        </div>

        {/* Context summary chips */}
        <div className="flex flex-wrap gap-2">
          <span className="flex items-center gap-1 text-xs bg-white/20 text-white px-2.5 py-1 rounded-full">
            <BarChart2 className="w-3 h-3" />
            Score: {wealthScore}
          </span>
          <span className="flex items-center gap-1 text-xs bg-white/20 text-white px-2.5 py-1 rounded-full capitalize">
            <TrendingUp className="w-3 h-3" />
            {coachContext.tier} Tier
          </span>
          <span className="flex items-center gap-1 text-xs bg-white/20 text-white px-2.5 py-1 rounded-full">
            <Star className="w-3 h-3" />
            Level {level}
          </span>
          <span className="flex items-center gap-1 text-xs bg-white/20 text-white px-2.5 py-1 rounded-full">
            <Users className="w-3 h-3" />
            {coachContext.pillarCount} income pillars
          </span>
        </div>
      </div>

      {/* Legal disclaimer and status */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-800/40">
        <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
        <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
          {IS_DEMO_MODE ? (
            <>Demo Mode — responses are simulated</>
          ) : hasError && errorType === 'network_error' ? (
            <>Offline Mode — limited functionality</>
          ) : (
            <>This is financial education, not personalized investment advice. Always consult a licensed professional for specific decisions.{' '}
            <a href="https://www.cfp.net/find-a-cfp-professional" target="_blank" rel="noopener noreferrer" className="underline font-medium">Find a CFP →</a></>
          )}
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex justify-center">
        <Tabs
          tabs={TABS.map((tab) => ({
            ...tab,
            badge: tab.id === 'nudges' && activeNudgeCount > 0 ? (
              <span className="bg-blue-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                {activeNudgeCount}
              </span>
            ) : undefined,
          }))}
          activeTab={activeTab}
          onTabChange={(id) => setActiveTab(id as 'chat' | 'nudges')}
          variant="pill"
          ariaLabel="AI Coach sections"
          panelIdPrefix="coach-panel"
        />
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">

        {/* ── Chat Tab ── */}
        {activeTab === 'chat' && (
          <motion.div
            key="chat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col"
          >
            {/* Messages area */}
            <div className="flex-1 overflow-y-auto px-4 md:px-6 py-5 scroll-smooth" role="log" aria-live="polite" aria-label="Coach conversation">
              <div className="max-w-2xl mx-auto">
                {messages.map(msg => (
                  <MessageBubble key={msg.id} message={msg} />
                ))}
                {isLoading && <TypingIndicator />}
                {hasError && lastFailedMessage && consecutiveFailures < 3 && (
                  <div className="flex justify-center mb-4">
                    <button
                      onClick={() => { setHasError(false); setErrorType(null); sendMessage(lastFailedMessage); }}
                      disabled={errorType === 'rate_limited' && rateLimitSeconds > 0}
                      className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <RefreshCw className="w-3 h-3" />
                      {errorType === 'rate_limited' && rateLimitSeconds > 0
                        ? `Retry in ${rateLimitSeconds}s`
                        : 'Try again'}
                    </button>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Quick prompts */}
            <div className="px-4 md:px-6 pb-3 max-w-2xl mx-auto w-full">
              <p className="text-xs font-medium text-slate-400 mb-2 flex items-center gap-1">
                <Lightbulb className="w-3 h-3" /> Suggested questions:
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map(prompt => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    disabled={isLoading}
                    className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors disabled:opacity-40"
                  >
                    {prompt}
                    <ChevronRight className="w-2.5 h-2.5" />
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="px-4 md:px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
              <div className="max-w-2xl mx-auto flex items-end gap-3">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask anything about your finances, wealth score, or investment strategy…"
                  disabled={isLoading}
                  rows={2}
                  maxLength={500}
                  className={cn(
                    'flex-1 text-sm rounded-xl px-4 py-2.5 resize-none',
                    'border border-slate-200 dark:border-slate-600',
                    'bg-slate-50 dark:bg-slate-700',
                    'text-slate-900 dark:text-white placeholder:text-slate-400',
                    'focus:outline-none focus:ring-2 focus:ring-emerald-500',
                    'disabled:opacity-50',
                  )}
                />
                <motion.button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isLoading}
                  className={cn(
                    'p-3 rounded-xl transition-colors flex-shrink-0',
                    input.trim() && !isLoading
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed',
                  )}
                  whileTap={{ scale: 0.95 }}
                  aria-label="Send"
                >
                  <Send className="w-4 h-4" />
                </motion.button>
              </div>
              <p className="text-xs text-slate-400 text-center mt-2">
                Press Enter to send · Shift+Enter for new line · {IS_DEMO_MODE ? 'Demo mode active' : 'Live AI'}
              </p>
            </div>
          </motion.div>
        )}

        {/* ── Nudges Tab ── */}
        {activeTab === 'nudges' && (
          <motion.div
            key="nudges"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 p-4 md:p-6"
          >
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Your Smart Nudges
                </h2>
                {activeNudgeCount > 0 && (
                  <button
                    onClick={dismissAll}
                    className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline"
                  >
                    Dismiss all
                  </button>
                )}
              </div>

              {nudges.length === 0 ? (
                <Card className="p-8 text-center">
                  <Bell className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">No nudges right now</p>
                  <p className="text-xs text-slate-400 mt-1">Check back after you update your score or as tax season approaches.</p>
                </Card>
              ) : (
                <div className="space-y-3">
                  {nudges.map(nudge => (
                    <AnimatePresence key={nudge.id}>
                      {!nudge.dismissed && (
                        <motion.div
                          initial={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Card className="p-4">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                                  {nudge.title}
                                </p>
                                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                                  {nudge.body}
                                </p>
                                {nudge.cta && (
                                  <button
                                    onClick={() => dismiss(nudge.id)}
                                    className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                                  >
                                    {nudge.cta} →
                                  </button>
                                )}
                              </div>
                              <button
                                onClick={() => dismiss(nudge.id)}
                                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 flex-shrink-0"
                                aria-label="Dismiss"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-xs text-slate-400">
                                {nudge.createdAt.toLocaleDateString()}
                              </span>
                              <span className={cn(
                                'text-xs px-2 py-0.5 rounded-full',
                                nudge.type === 'score_drop' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                                nudge.type === 'tier_change' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                nudge.type === 'approaching_tax_deadline' ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' :
                                'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
                              )}>
                                {nudge.type.replace(/_/g, ' ')}
                              </span>
                            </div>
                          </Card>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
