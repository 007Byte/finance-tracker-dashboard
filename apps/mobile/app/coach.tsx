/**
 * apps/mobile/app/coach.tsx
 *
 * Phase M-5: AI Wealth Coach full-screen chat.
 * Accessible via floating coach FAB on the Dashboard tab,
 * and from the Profile tab (Identity & Rewards section).
 *
 * Architecture:
 *  - Demo mode: sendCoachMessage returns rich mock responses (no API key needed).
 *  - Production: sendCoachMessage calls the backend proxy (/api/coach).
 *  - No API key or Anthropic SDK used directly in the browser/app — aligns with
 *    the security requirement from CLAUDE.md.
 *
 * Security note: we only pass aggregated CoachContext to the coach (score,
 * tier, pillar count, etc.) — never raw balances, account numbers, or
 * transaction data (per CLAUDE.md security rule #8).
 */
import { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, Send, Zap, RefreshCw } from 'lucide-react-native';

import {
  useAuth,
  sendCoachMessage,
  buildDemoContext,
} from '@wealthup/shared';
import type { CoachMessage } from '@wealthup/shared';

// ─── Quick prompts ────────────────────────────────────────────────────────────

const QUICK_PROMPTS = [
  'How can I improve my Wealth Score?',
  'What should I focus on this month?',
  'How do I build passive income?',
  'Best next step for my tier',
  'What tax strategies should I explore?',
  'Explain income pillars to me',
];

// ─── Message bubble ────────────────────────────────────────────────────────────

function MessageBubble({ message }: { message: CoachMessage }) {
  const isUser = message.role === 'user';
  const time   = message.timestamp.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  return (
    <View
      className="mb-4"
      style={{ alignItems: isUser ? 'flex-end' : 'flex-start' }}
    >
      {/* Avatar */}
      {!isUser && (
        <View className="flex-row items-center gap-2 mb-1">
          <View className="w-7 h-7 bg-emerald-500/20 rounded-full items-center justify-center">
            <Text style={{ fontSize: 14 }}>🤖</Text>
          </View>
          <Text className="text-emerald-400 text-xs font-semibold">WealthUp AI</Text>
        </View>
      )}

      {/* Bubble */}
      <View
        className="max-w-[85%] rounded-2xl px-4 py-3"
        style={{
          backgroundColor: isUser ? '#059669' : 'rgba(30,41,59,0.9)',
          borderTopRightRadius: isUser ? 4 : 16,
          borderTopLeftRadius:  isUser ? 16 : 4,
        }}
      >
        <Text
          className="text-sm leading-5"
          style={{ color: isUser ? '#fff' : '#e2e8f0' }}
        >
          {message.content}
        </Text>
      </View>

      <Text className="text-slate-600 text-xs mt-1">{time}</Text>
    </View>
  );
}

// ─── Typing indicator ─────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <View className="mb-4 items-start">
      <View className="flex-row items-center gap-2 mb-1">
        <View className="w-7 h-7 bg-emerald-500/20 rounded-full items-center justify-center">
          <Text style={{ fontSize: 14 }}>🤖</Text>
        </View>
        <Text className="text-emerald-400 text-xs font-semibold">WealthUp AI</Text>
      </View>
      <View className="bg-slate-800 rounded-2xl rounded-tl-sm px-4 py-3 flex-row items-center gap-1.5">
        <ActivityIndicator size="small" color="#059669" />
        <Text className="text-slate-400 text-xs">Thinking…</Text>
      </View>
    </View>
  );
}

// ─── Coach screen ──────────────────────────────────────────────────────────────

const WELCOME_MESSAGE: CoachMessage = {
  id:        'welcome',
  role:      'assistant',
  content:   `Hi! I'm your WealthUp AI Wealth Coach. 👋\n\nI'm here to help you build real wealth — not just manage money. Think of me as the financial mentor that Rich Dad Poor Dad talks about: someone who helps you think like an investor and take action.\n\nAsk me anything about your Wealth Score, income pillars, tax strategy, investing, or just what to focus on next. What's on your mind?`,
  timestamp: new Date(),
};

export default function CoachScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const scrollRef = useRef<ScrollView>(null);

  const [messages,  setMessages]  = useState<CoachMessage[]>([WELCOME_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error,     setError]     = useState<string | null>(null);

  const context = buildDemoContext(user?.wealth_score ?? 420, user?.level ?? 3);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: CoachMessage = {
      id:        `user-${Date.now()}`,
      role:      'user',
      content:   trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);
    setError(null);

    // Scroll to bottom after user message
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const reply = await sendCoachMessage(trimmed, context, messages);
      const assistantMsg: CoachMessage = {
        id:        `assistant-${Date.now()}`,
        role:      'assistant',
        content:   reply,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Something went wrong';
      if (errMsg.startsWith('rate_limited:')) {
        const seconds = errMsg.split(':')[1];
        setError(`You've sent a lot of messages! Please wait ${seconds}s before sending another.`);
      } else {
        setError('Could not reach the AI coach. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, messages, context]);

  const clearChat = useCallback(() => {
    setMessages([WELCOME_MESSAGE]);
    setError(null);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-[#0F172A]">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* Header */}
        <View className="flex-row items-center px-5 pt-4 pb-3 gap-3">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-9 h-9 bg-slate-800 rounded-xl items-center justify-center"
            accessibilityLabel="Go back"
          >
            <ChevronLeft size={20} color="#94a3b8" />
          </TouchableOpacity>

          <View className="w-9 h-9 bg-emerald-500/20 rounded-xl items-center justify-center">
            <Text style={{ fontSize: 18 }}>🤖</Text>
          </View>

          <View className="flex-1">
            <Text className="text-white text-base font-bold">AI Wealth Coach</Text>
            <View className="flex-row items-center gap-1.5">
              <View className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
              <Text className="text-emerald-400 text-xs">Online · Demo Mode</Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={clearChat}
            className="w-9 h-9 bg-slate-800 rounded-xl items-center justify-center"
            accessibilityLabel="Clear chat"
          >
            <RefreshCw size={16} color="#64748b" />
          </TouchableOpacity>
        </View>

        {/* Context chip */}
        <View className="flex-row items-center gap-2 px-5 pb-2 flex-wrap">
          <View className="flex-row items-center gap-1.5 bg-slate-800/80 px-3 py-1 rounded-full">
            <Zap size={11} color="#059669" />
            <Text className="text-emerald-400 text-xs font-medium">
              Score: {user?.wealth_score ?? 420} · Level {user?.level ?? 3} · {context.tier} tier
            </Text>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollRef}
          className="flex-1 px-5"
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 8 }}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        >
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {isLoading && <TypingIndicator />}
          {error && (
            <View className="bg-red-900/20 border border-red-800/40 rounded-xl px-4 py-3 mb-4">
              <Text className="text-red-400 text-xs leading-4">{error}</Text>
            </View>
          )}
        </ScrollView>

        {/* Quick prompts (shown when chat is fresh) */}
        {messages.length <= 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="pb-2 flex-grow-0"
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          >
            {QUICK_PROMPTS.map((prompt) => (
              <TouchableOpacity
                key={prompt}
                className="bg-slate-800 px-3 py-2 rounded-xl"
                style={{ maxWidth: 200 }}
                onPress={() => sendMessage(prompt)}
                accessibilityLabel={`Quick prompt: ${prompt}`}
              >
                <Text className="text-slate-300 text-xs" numberOfLines={2}>{prompt}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Input bar */}
        <View className="flex-row items-end gap-3 px-5 py-3 border-t border-slate-800">
          <TextInput
            className="flex-1 bg-slate-800 text-white rounded-2xl px-4 py-3 text-sm"
            style={{ maxHeight: 100 }}
            placeholder="Ask anything about wealth building…"
            placeholderTextColor="#475569"
            value={inputText}
            onChangeText={setInputText}
            multiline
            returnKeyType="send"
            onSubmitEditing={() => sendMessage(inputText)}
            editable={!isLoading}
            accessibilityLabel="Coach message input"
          />
          <TouchableOpacity
            className="w-11 h-11 rounded-2xl items-center justify-center"
            style={{
              backgroundColor: inputText.trim() && !isLoading ? '#059669' : 'rgba(5,150,105,0.25)',
            }}
            onPress={() => sendMessage(inputText)}
            disabled={!inputText.trim() || isLoading}
            accessibilityLabel="Send message"
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Send size={18} color={inputText.trim() ? '#fff' : '#475569'} />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
