/**
 * src/components/aicoach/CoachChat.tsx
 * WealthUp AI Wealth Coach — Floating chat interface.
 *
 * Features:
 *  - Floating action button (bottom-right) persistent across all screens
 *  - Slide-in chat panel from the right
 *  - Message history with timestamps
 *  - Quick prompt chips
 *  - Typing indicator animation
 *  - "Financial education, not advice" disclaimer in header
 *  - Nudge banner integration (shows active nudge at top of panel)
 *  - Chat history stored in React state per session (persisted to DB in production)
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  AlertCircle,
  ChevronRight,
  RefreshCw,
  Maximize2,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '../ui/Card.js';
import { sendCoachMessage, buildDemoContext, IS_DEMO_MODE, isRateLimited, getTimeUntilRateLimitReset } from '../../services/aiCoach.js';
import { fetchCoachHistory } from '../../lib/api.js';
import { QUICK_PROMPTS } from '../../config/aiPrompts.js';
import { useAuth } from '../../auth/AuthContext.js';
import type { CoachMessage, AiNudge } from '../../types/index.js';

// ─── Consent key ───────────────────────────────────────────────────────────────
const COACH_CONSENT_KEY = 'wealthup_coach_consent_v1';

// ─── Typing indicator ──────────────────────────────────────────────────────────
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 rounded-2xl px-3 py-2">
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-400"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </div>
      <span className="text-xs text-slate-400 ml-1">WealthUp AI is thinking…</span>
    </div>
  );
}

// ─── Message bubble ────────────────────────────────────────────────────────────
function MessageBubble({ message }: { message: CoachMessage; key?: React.Key | null }) {
  const isUser = message.role === 'user';

  // Format message content — detect **bold** and newlines
  const formatContent = (text: string) => {
    return text.split('\n').map((line, i) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <span key={i}>
          {parts.map((part, j) =>
            part.startsWith('**') && part.endsWith('**') ? (
              <strong key={j}>{part.slice(2, -2)}</strong>
            ) : (
              <span key={j}>{part}</span>
            )
          )}
          {i < text.split('\n').length - 1 && <br />}
        </span>
      );
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn('flex gap-2 px-4', isUser ? 'justify-end' : 'justify-start')}
    >
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center flex-shrink-0 mt-1">
          <Sparkles className="w-3.5 h-3.5 text-white" />
        </div>
      )}
      <div className={cn(
        'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
        isUser
          ? 'bg-emerald-600 text-white rounded-tr-sm'
          : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-sm',
      )}>
        <div>{formatContent(message.content)}</div>
        <p className={cn(
          'text-xs mt-1 opacity-60',
          isUser ? 'text-right' : 'text-left',
        )}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </motion.div>
  );
}

// ─── Props ─────────────────────────────────────────────────────────────────────
interface CoachChatProps {
  activeNudge?: AiNudge | null;
  onDismissNudge?: (id: string) => void;
  onOpenFullScreen?: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CoachChat({ activeNudge, onDismissNudge, onOpenFullScreen }: CoachChatProps) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  // First-launch clickwrap — show until user explicitly accepts
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorType, setErrorType] = useState<'rate_limited' | 'api_error' | 'network_error' | null>(null);
  const [showQuickPrompts, setShowQuickPrompts] = useState(true);
  const [rateLimitSeconds, setRateLimitSeconds] = useState(0);
  const [consecutiveFailures, setConsecutiveFailures] = useState(0);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const historyLoadedRef = useRef(false);

  // Build coach context from auth user
  const coachContext = buildDemoContext(
    user?.wealth_score ?? 485,
    user?.level ?? 5,
  );

  // Load coach conversation history on first open (cloud mode only)
  useEffect(() => {
    if (!isOpen || historyLoadedRef.current || IS_DEMO_MODE) return;

    historyLoadedRef.current = true;
    setIsLoadingHistory(true);

    fetchCoachHistory()
      .then((history: Array<{ id: string; role: 'user' | 'assistant'; content: string; created_at: string }>) => {
        if (history && history.length > 0) {
          const mappedMessages: CoachMessage[] = history.map((msg) => ({
            id: msg.id,
            role: msg.role,
            content: msg.content,
            timestamp: new Date(msg.created_at),
          }));
          setMessages(mappedMessages);
        } else {
          // No history; show welcome message
          const welcome: CoachMessage = {
            id: 'welcome',
            role: 'assistant',
            content: `Hey ${user?.display_name ?? 'there'}! 👋 I'm your WealthUp AI Coach. I'm here to help you understand your Wealth Score, guide your next moves, and explain any financial concepts along the way.\n\nYou're at Level ${user?.level ?? 5} with a score of ${user?.wealth_score ?? 485} — solid foundation. What's on your mind today?`,
            timestamp: new Date(),
          };
          setMessages([welcome]);
        }
      })
      .catch((err) => {
        // History load failed; gracefully fall back to welcome message
        console.warn('[CoachChat] History load failed:', err);
        const welcome: CoachMessage = {
          id: 'welcome',
          role: 'assistant',
          content: `Hey ${user?.display_name ?? 'there'}! 👋 I'm your WealthUp AI Coach. I'm here to help you understand your Wealth Score, guide your next moves, and explain any financial concepts along the way.\n\nYou're at Level ${user?.level ?? 5} with a score of ${user?.wealth_score ?? 485} — solid foundation. What's on your mind today?`,
          timestamp: new Date(),
        };
        setMessages([welcome]);
      })
      .finally(() => {
        setIsLoadingHistory(false);
      });
  }, [isOpen, user?.display_name, user?.level, user?.wealth_score]);

  // Welcome message on first open (demo/local mode, or if history load is empty)
  useEffect(() => {
    if (isOpen && messages.length === 0 && !isLoadingHistory) {
      const welcome: CoachMessage = {
        id: 'welcome',
        role: 'assistant',
        content: `Hey ${user?.display_name ?? 'there'}! 👋 I'm your WealthUp AI Coach. I'm here to help you understand your Wealth Score, guide your next moves, and explain any financial concepts along the way.\n\nYou're at Level ${user?.level ?? 5} with a score of ${user?.wealth_score ?? 485} — solid foundation. What's on your mind today?`,
        timestamp: new Date(),
      };
      setMessages([welcome]);
    }
  }, [isOpen, messages.length, isLoadingHistory, user]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    setInput('');
    setHasError(false);
    setErrorType(null);
    setShowQuickPrompts(false);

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
      const assistantMsg: CoachMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: reply,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMsg]);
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
        const errorMsg: CoachMessage = {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `You're asking great questions! Let me catch my breath — try again in ${seconds} second${seconds !== 1 ? 's' : ''}.`,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, errorMsg]);
      } else {
        // API or network error
        setConsecutiveFailures(prev => prev + 1);
        setLastFailedMessage(trimmed);
        setErrorType(consecutiveFailures >= 2 ? 'network_error' : 'api_error');

        const errorMsg: CoachMessage = {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            consecutiveFailures >= 2
              ? 'The AI Coach is temporarily unavailable. Your financial data and progress are safe. Please try again later.'
              : 'I\'m having trouble connecting right now. Your question has been saved — I\'ll try again shortly.',
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, errorMsg]);
      }

      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, coachContext, messages, consecutiveFailures]);

  function handleOpenChat() {
    if (!localStorage.getItem(COACH_CONSENT_KEY)) {
      // Show consent modal before opening chat for the first time
      setShowConsentModal(true);
      setIsOpen(true);
    } else {
      setIsOpen(o => !o);
    }
  }

  function handleConsentAccept() {
    localStorage.setItem(COACH_CONSENT_KEY, new Date().toISOString());
    setShowConsentModal(false);
  }

  function handleConsentDecline() {
    setIsOpen(false);
    setShowConsentModal(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  // Show nudge badge on FAB when there's an active nudge and chat is closed
  const showNudgeBadge = !isOpen && !!activeNudge;

  return (
    <>
      {/* ── Floating Action Button ── */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {showNudgeBadge && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center z-10"
            >
              <span className="text-white text-xs font-bold">1</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          onClick={handleOpenChat}
          className={cn(
            'w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-colors',
            isOpen
              ? 'bg-slate-700 dark:bg-slate-600 text-white'
              : 'bg-gradient-to-br from-emerald-500 to-blue-600 text-white',
          )}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          aria-label={isOpen ? 'Close AI Coach' : 'Open AI Coach'}
        >
          <AnimatePresence mode="wait">
            {isOpen ? (
              <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                <X className="w-6 h-6" />
              </motion.div>
            ) : (
              <motion.div key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
                <Sparkles className="w-6 h-6" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* ── Chat Panel ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 40, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.97 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className={cn(
              'fixed bottom-24 right-6 z-40',
              'w-[min(380px,calc(100vw-2rem))]',
              'h-[min(600px,calc(100vh-7rem))]',
              'bg-white dark:bg-slate-800',
              'rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700',
              'flex flex-col overflow-hidden relative',
            )}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-700 bg-gradient-to-r from-emerald-50 to-blue-50 dark:from-emerald-950/30 dark:to-blue-950/30">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4.5 h-4.5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white">WealthUp AI Coach</p>
                <div className="flex items-center gap-1">
                  {hasError && errorType === 'network_error' ? (
                    <>
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                      <p className="text-xs text-red-600 dark:text-red-400">Offline Mode</p>
                    </>
                  ) : hasError ? (
                    <>
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                      <p className="text-xs text-amber-600 dark:text-amber-400">Reconnecting…</p>
                    </>
                  ) : IS_DEMO_MODE ? (
                    <>
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                      <p className="text-xs text-blue-600 dark:text-blue-400">Demo Mode</p>
                    </>
                  ) : (
                    <>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <p className="text-xs text-slate-500 dark:text-slate-400">Online · Financial education</p>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1">
                {onOpenFullScreen && (
                  <button
                    onClick={() => { setIsOpen(false); onOpenFullScreen(); }}
                    className="p-1.5 rounded-lg hover:bg-white/50 dark:hover:bg-slate-700 text-slate-400 transition-colors"
                    aria-label="Open full screen"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/50 dark:hover:bg-slate-700 text-slate-400 transition-colors"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* ── First-launch consent overlay ── */}
            <AnimatePresence>
              {showConsentModal && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-10 bg-white dark:bg-slate-800 flex flex-col p-6 overflow-y-auto rounded-2xl"
                  style={{ top: 56 }} // below header
                >
                  <div className="flex items-center gap-2 mb-4">
                    <ShieldCheck className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Before You Chat</h3>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-4">
                    WealthUp AI Coach provides <strong>financial education and general information only.</strong> It is <strong>not a licensed financial advisor, investment advisor, tax advisor, or attorney.</strong>
                  </p>
                  <ul className="space-y-2 mb-4">
                    {[
                      'Responses are not personalized investment advice.',
                      'Nothing here constitutes a recommendation to buy, sell, or hold any security.',
                      'Tax and legal information is general in nature — consult a licensed professional for your situation.',
                      'AI responses may occasionally be inaccurate. Always verify important information.',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
                        <span className="text-emerald-500 mt-0.5 flex-shrink-0">✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed">
                    By continuing, you acknowledge that you have read and understood these terms. This acknowledgment is stored on your device.
                  </p>
                  <div className="flex flex-col gap-2 mt-auto">
                    <button
                      onClick={handleConsentAccept}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors"
                    >
                      I Understand — Let's Chat
                    </button>
                    <button
                      onClick={handleConsentDecline}
                      className="w-full py-2 text-slate-500 dark:text-slate-400 text-sm hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                    >
                      Not Now
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Disclaimer banner and Demo Mode indicator */}
            <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-950/20 border-b border-amber-100 dark:border-amber-900/30">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
              <p className="text-xs text-amber-700 dark:text-amber-400">
                {IS_DEMO_MODE ? (
                  <>Demo Mode — responses are simulated</>
                ) : (
                  <>Financial education only — not personalized investment advice.{' '}
                  <a href="https://www.cfp.net/find-a-cfp-professional" target="_blank" rel="noopener noreferrer" className="underline">Find a CFP →</a></>
                )}
              </p>
            </div>

            {/* Active nudge */}
            <AnimatePresence>
              {activeNudge && !activeNudge.dismissed && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="border-b border-slate-100 dark:border-slate-700"
                >
                  <div className="flex items-start gap-2 px-4 py-3 bg-blue-50 dark:bg-blue-950/20">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">{activeNudge.title}</p>
                      <p className="text-xs text-blue-700 dark:text-blue-400 mt-0.5 leading-relaxed">{activeNudge.body}</p>
                    </div>
                    <button
                      onClick={() => onDismissNudge?.(activeNudge.id)}
                      className="text-blue-400 hover:text-blue-600 flex-shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto py-4 space-y-3 scroll-smooth">
              {isLoadingHistory && messages.length === 0 && (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="inline-block">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full"
                      />
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Loading history…</p>
                  </div>
                </div>
              )}
              {messages.map(msg => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
              {isLoading && <TypingIndicator />}
              {hasError && lastFailedMessage && consecutiveFailures < 3 && (
                <div className="flex items-center gap-2 px-4">
                  <button
                    onClick={() => { setHasError(false); setErrorType(null); sendMessage(lastFailedMessage); }}
                    disabled={errorType === 'rate_limited' && rateLimitSeconds > 0}
                    className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className="w-3 h-3" />
                    {errorType === 'rate_limited' && rateLimitSeconds > 0
                      ? `Retry in ${rateLimitSeconds}s`
                      : 'Retry'}
                  </button>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick prompts */}
            <AnimatePresence>
              {showQuickPrompts && messages.length <= 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-4 pb-2"
                >
                  <p className="text-xs font-medium text-slate-400 mb-2">Quick questions:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PROMPTS.slice(0, 4).map(prompt => (
                      <button
                        key={prompt}
                        onClick={() => sendMessage(prompt)}
                        disabled={isLoading}
                        className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors disabled:opacity-50"
                      >
                        {prompt.slice(0, 28)}{prompt.length > 28 ? '…' : ''}
                        <ChevronRight className="w-2.5 h-2.5" />
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input */}
            <div className="flex items-center gap-2 px-4 py-3 border-t border-slate-100 dark:border-slate-700">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask your coach anything…"
                disabled={isLoading}
                maxLength={500}
                className={cn(
                  'flex-1 text-sm rounded-xl px-3 py-2',
                  'border border-slate-200 dark:border-slate-600',
                  'bg-slate-50 dark:bg-slate-700',
                  'text-slate-900 dark:text-white placeholder:text-slate-400',
                  'focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent',
                  'disabled:opacity-50',
                )}
              />
              <motion.button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isLoading}
                className={cn(
                  'p-2.5 rounded-xl transition-colors',
                  input.trim() && !isLoading
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed',
                )}
                whileTap={{ scale: 0.95 }}
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
