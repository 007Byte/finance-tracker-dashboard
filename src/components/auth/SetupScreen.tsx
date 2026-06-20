/**
 * src/components/auth/SetupScreen.tsx
 * First-run setup wizard — adapts to local or cloud mode.
 *
 * Cloud mode (Supabase):  household type → names → email + password
 * Local mode (Express):   household type → names → PIN
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home, Users, Building2, UserCircle, Heart, ChevronRight,
  Eye, EyeOff, Shield, Sparkles, CheckCircle, Mail
} from 'lucide-react';
import { Button, cn } from '../ui/index.js';
import { useAuth } from '../../auth/useAuth.js';
import type { HouseholdType } from '../../types/index.js';

// ─── Household Type Options ───────────────────────────────────────────────────

interface HouseholdOption {
  type: HouseholdType;
  label: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

const HOUSEHOLD_OPTIONS: HouseholdOption[] = [
  {
    type: 'single',
    label: 'Single',
    description: 'Solo wealth journey',
    icon: <UserCircle className="w-6 h-6" />,
    color: 'emerald',
  },
  {
    type: 'couple',
    label: 'Couple',
    description: 'Joint & individual goals',
    icon: <Heart className="w-6 h-6" />,
    color: 'pink',
  },
  {
    type: 'family',
    label: 'Family',
    description: 'Kids, 529s & more',
    icon: <Home className="w-6 h-6" />,
    color: 'teal',
  },
  {
    type: 'multi_gen',
    label: 'Multi-Gen',
    description: 'Legacy & estate planning',
    icon: <Users className="w-6 h-6" />,
    color: 'indigo',
  },
  {
    type: 'business',
    label: 'Business',
    description: 'Personal + business P&L',
    icon: <Building2 className="w-6 h-6" />,
    color: 'amber',
  },
];

// ─── Steps ────────────────────────────────────────────────────────────────────

type Step = 'type' | 'names' | 'credentials' | 'done';

export function SetupScreen() {
  const { setup, isLoading, error, clearError, isCloudMode } = useAuth();

  const [step, setStep] = useState<Step>('type');
  const [householdType, setHouseholdType] = useState<HouseholdType>('single');
  const [householdName, setHouseholdName] = useState('');
  const [displayName, setDisplayName] = useState('');

  // Cloud mode fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');

  // Local mode fields
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');

  // Shared
  const [showSecret, setShowSecret] = useState(false);
  const [localError, setLocalError] = useState('');

  function validateNames() {
    if (householdName.trim().length < 2) {
      setLocalError('Household name must be at least 2 characters');
      return false;
    }
    if (displayName.trim().length < 2) {
      setLocalError('Display name must be at least 2 characters');
      return false;
    }
    return true;
  }

  function validateCredentials() {
    if (isCloudMode) {
      // Cloud mode: email + password validation
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        setLocalError('Please enter a valid email address');
        return false;
      }
      if (password.length < 8) {
        setLocalError('Password must be at least 8 characters');
        return false;
      }
      if (password !== passwordConfirm) {
        setLocalError('Passwords do not match');
        return false;
      }
    } else {
      // Local mode: PIN validation
      const isNumericPin = /^\d{4,12}$/.test(pin);
      const isPassword = pin.length >= 8 && pin.length <= 64;
      if (!isNumericPin && !isPassword) {
        setLocalError('PIN must be 4–12 digits or a password of 8–64 characters');
        return false;
      }
      if (pin !== pinConfirm) {
        setLocalError('PINs do not match');
        return false;
      }
    }
    return true;
  }

  async function handleFinish() {
    setLocalError('');
    clearError();
    if (!validateCredentials()) return;

    if (isCloudMode) {
      await setup({
        household_name: householdName.trim(),
        household_type: householdType,
        admin_display_name: displayName.trim(),
        pin: password, // fallback field
        email,
        password,
      });
    } else {
      await setup({
        household_name: householdName.trim(),
        household_type: householdType,
        admin_display_name: displayName.trim(),
        pin,
      });
    }
  }

  const displayError = localError || error;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500 rounded-2xl mb-4 shadow-lg shadow-emerald-500/30">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">WealthUp</h1>
          <p className="text-slate-400 mt-1 text-sm">Your wealth journey starts here</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {(['type', 'names', 'credentials'] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all',
                  step === s
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                    : ['type', 'names', 'credentials'].indexOf(step) > i
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-slate-700 text-slate-500'
                )}
              >
                {['type', 'names', 'credentials'].indexOf(step) > i ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  i + 1
                )}
              </div>
              {i < 2 && <div className="w-8 h-px bg-slate-700" />}
            </div>
          ))}
        </div>

        {/* Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.2 }}
            className="bg-slate-800/80 backdrop-blur-sm border border-slate-700 rounded-3xl p-8 shadow-2xl"
          >
            {/* Step: Household Type */}
            {step === 'type' && (
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Your household type</h2>
                <p className="text-slate-400 text-sm mb-6">
                  We'll personalize your experience based on this.
                </p>
                <div className="grid grid-cols-1 gap-3">
                  {HOUSEHOLD_OPTIONS.map((opt) => (
                    <button
                      key={opt.type}
                      onClick={() => setHouseholdType(opt.type)}
                      className={cn(
                        'flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all',
                        householdType === opt.type
                          ? 'border-emerald-500 bg-emerald-500/10'
                          : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                      )}
                    >
                      <div
                        className={cn(
                          'w-10 h-10 rounded-xl flex items-center justify-center',
                          householdType === opt.type
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-700 text-slate-400'
                        )}
                      >
                        {opt.icon}
                      </div>
                      <div>
                        <div className="font-semibold text-white text-sm">{opt.label}</div>
                        <div className="text-slate-400 text-xs">{opt.description}</div>
                      </div>
                      {householdType === opt.type && (
                        <CheckCircle className="w-5 h-5 text-emerald-500 ml-auto" />
                      )}
                    </button>
                  ))}
                </div>
                <Button
                  onClick={() => setStep('names')}
                  variant="primary"
                  size="lg"
                  fullWidth
                  icon={<ChevronRight className="w-4 h-4" />}
                  className="mt-6"
                >
                  Continue
                </Button>
              </div>
            )}

            {/* Step: Names */}
            {step === 'names' && (
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Name your household</h2>
                <p className="text-slate-400 text-sm mb-6">
                  Your display name is what the community sees — not your real name.
                </p>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Household name
                    </label>
                    <input
                      type="text"
                      value={householdName}
                      onChange={(e) => {
                        setHouseholdName(e.target.value);
                        setLocalError('');
                      }}
                      placeholder="e.g. The Johnson Family"
                      maxLength={64}
                      className="w-full bg-slate-900/50 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Your display name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => {
                        setDisplayName(e.target.value);
                        setLocalError('');
                      }}
                      placeholder="e.g. WealthBuilder2025"
                      maxLength={64}
                      className="w-full bg-slate-900/50 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all text-sm"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      This is shown to the community — never your real name.
                    </p>
                  </div>
                </div>
                {localError && (
                  <p className="mt-3 text-sm text-red-400">{localError}</p>
                )}
                <div className="flex gap-3 mt-6">
                  <Button
                    onClick={() => { setStep('type'); setLocalError(''); }}
                    variant="secondary"
                    size="md"
                    fullWidth
                  >
                    Back
                  </Button>
                  <Button
                    onClick={() => { if (validateNames()) { setLocalError(''); setStep('credentials'); } }}
                    variant="primary"
                    size="md"
                    fullWidth
                    icon={<ChevronRight className="w-4 h-4" />}
                  >
                    Continue
                  </Button>
                </div>
              </div>
            )}

            {/* Step: Credentials (PIN for local, Email+Password for cloud) */}
            {step === 'credentials' && (
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <Shield className="w-5 h-5 text-emerald-500" />
                  <h2 className="text-xl font-bold text-white">Secure your account</h2>
                </div>
                <p className="text-slate-400 text-sm mb-6 ml-8">
                  {isCloudMode
                    ? 'Create your login credentials.'
                    : 'Choose a 4–12 digit PIN or a longer password.'}
                </p>

                <div className="space-y-4">
                  {isCloudMode ? (
                    <>
                      {/* Cloud mode: email + password */}
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                        <div className="relative">
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => { setEmail(e.target.value); setLocalError(''); }}
                            placeholder="you@example.com"
                            autoComplete="email"
                            className="w-full bg-slate-900/50 border border-slate-600 rounded-xl px-4 py-3 pr-10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all text-sm"
                          />
                          <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                        <div className="relative">
                          <input
                            type={showSecret ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => { setPassword(e.target.value); setLocalError(''); }}
                            placeholder="Minimum 8 characters"
                            autoComplete="new-password"
                            className="w-full bg-slate-900/50 border border-slate-600 rounded-xl px-4 py-3 pr-10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => setShowSecret(!showSecret)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                          >
                            {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Confirm Password</label>
                        <input
                          type={showSecret ? 'text' : 'password'}
                          value={passwordConfirm}
                          onChange={(e) => { setPasswordConfirm(e.target.value); setLocalError(''); }}
                          placeholder="Confirm your password"
                          autoComplete="new-password"
                          className="w-full bg-slate-900/50 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all text-sm"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Local mode: PIN */}
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">PIN / Password</label>
                        <div className="relative">
                          <input
                            type={showSecret ? 'text' : 'password'}
                            value={pin}
                            onChange={(e) => { setPin(e.target.value); setLocalError(''); }}
                            placeholder="Enter PIN or password"
                            className="w-full bg-slate-900/50 border border-slate-600 rounded-xl px-4 py-3 pr-10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => setShowSecret(!showSecret)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                          >
                            {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Confirm PIN / Password</label>
                        <input
                          type={showSecret ? 'text' : 'password'}
                          value={pinConfirm}
                          onChange={(e) => { setPinConfirm(e.target.value); setLocalError(''); }}
                          placeholder="Confirm your PIN"
                          className="w-full bg-slate-900/50 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all text-sm"
                        />
                      </div>
                    </>
                  )}
                </div>

                {displayError && (
                  <p className="mt-3 text-sm text-red-400">{displayError}</p>
                )}

                <div className="flex gap-3 mt-6">
                  <Button
                    onClick={() => { setStep('names'); setLocalError(''); clearError(); }}
                    variant="secondary"
                    size="md"
                    fullWidth
                    disabled={isLoading}
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleFinish}
                    disabled={isLoading}
                    loading={isLoading}
                    variant="primary"
                    size="md"
                    fullWidth
                    icon={!isLoading ? <Sparkles className="w-4 h-4" /> : undefined}
                  >
                    {isLoading ? 'Setting up...' : 'Launch WealthUp'}
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <p className="text-center text-slate-600 text-xs mt-6">
          {isCloudMode
            ? '🔒 Secured by Supabase Auth with end-to-end encryption.'
            : '🔒 Your data is encrypted and stored locally on your device.'}
        </p>
      </div>
    </div>
  );
}
