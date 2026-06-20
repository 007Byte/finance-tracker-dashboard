/**
 * src/components/auth/LoginScreen.tsx
 * Login screen — adapts automatically to local or cloud mode.
 *
 * Cloud mode (Supabase):  email + password
 * Local mode (Express):   auto-detected household + PIN
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Eye, EyeOff, Sparkles, Shield, LogIn, Mail } from 'lucide-react';
import { Button } from '../ui/index.js';
import { useAuth } from '../../auth/useAuth.js';
import { API_BASE_URL } from '../../config/env.js';

export function LoginScreen() {
  const { login, isLoading, error, clearError, isCloudMode } = useAuth();

  // Cloud mode fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Local mode fields
  const [householdId, setHouseholdId] = useState<string>('');
  const [householdName, setHouseholdName] = useState<string>('');
  const [pin, setPin] = useState('');

  // Shared
  const [showPassword, setShowPassword] = useState(false);
  const [fetchError, setFetchError] = useState('');

  // Auto-load the household on mount (local mode, single-household MVP)
  useEffect(() => {
    if (isCloudMode) return; // Cloud mode doesn't need this
    async function fetchHousehold() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/household`);
        if (res.ok) {
          const json = await res.json();
          if (json.data) {
            setHouseholdId(json.data.id);
            setHouseholdName(json.data.name);
          }
        }
      } catch {
        setFetchError('Unable to connect to the server. Is it running?');
      }
    }
    fetchHousehold();
  }, [isCloudMode]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    clearError();

    if (isCloudMode) {
      if (!email || !password) {
        setFetchError('Please enter your email and password.');
        return;
      }
      await login(email, password);
    } else {
      if (!householdId) {
        setFetchError('Household not found. Try refreshing.');
        return;
      }
      await login(householdId, pin);
    }
  }

  const displayError = error || fetchError;
  const canSubmit = isCloudMode ? (email && password) : !!pin;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500 rounded-2xl mb-4 shadow-lg shadow-emerald-500/30">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">WealthUp</h1>
          {!isCloudMode && householdName && (
            <p className="text-emerald-400 mt-1 text-sm font-medium">{householdName}</p>
          )}
        </motion.div>

        {/* Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-800/80 backdrop-blur-sm border border-slate-700 rounded-3xl p-8 shadow-2xl"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Welcome back</h2>
              <p className="text-slate-400 text-xs">
                {isCloudMode ? 'Sign in with your email' : 'Enter your PIN to continue'}
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {isCloudMode ? (
              <>
                {/* Cloud mode: Email + Password */}
                <div>
                  <label htmlFor="email-input" className="block text-sm font-medium text-slate-300 mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <input
                      id="email-input"
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); clearError(); setFetchError(''); }}
                      placeholder="you@example.com"
                      autoFocus
                      autoComplete="email"
                      className="w-full bg-slate-900/50 border border-slate-600 rounded-xl px-4 py-3 pr-10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all text-sm"
                    />
                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  </div>
                </div>
                <div>
                  <label htmlFor="password-input" className="block text-sm font-medium text-slate-300 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password-input"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); clearError(); setFetchError(''); }}
                      placeholder="Your password"
                      autoComplete="current-password"
                      className="w-full bg-slate-900/50 border border-slate-600 rounded-xl px-4 py-3 pr-10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* Local mode: PIN */
              <div>
                <label htmlFor="pin-input" className="block text-sm font-medium text-slate-300 mb-2">
                  PIN / Password
                </label>
                <div className="relative">
                  <input
                    id="pin-input"
                    type={showPassword ? 'text' : 'password'}
                    value={pin}
                    onChange={(e) => { setPin(e.target.value); clearError(); }}
                    placeholder="Enter your PIN"
                    autoFocus
                    className="w-full bg-slate-900/50 border border-slate-600 rounded-xl px-4 py-3 pr-10 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                    aria-label={showPassword ? 'Hide PIN' : 'Show PIN'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {displayError && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2"
              >
                {displayError}
              </motion.p>
            )}

            <Button
              type="submit"
              disabled={!canSubmit}
              loading={isLoading}
              variant="primary"
              size="lg"
              fullWidth
              icon={!isLoading ? <LogIn className="w-4 h-4" /> : undefined}
            >
              {isLoading ? 'Unlocking...' : 'Unlock WealthUp'}
            </Button>
          </form>
        </motion.div>

        <p className="text-center text-slate-600 text-xs mt-6">
          {isCloudMode
            ? '🔒 Secured by Supabase Auth with row-level security.'
            : '🔒 Session expires after 30 minutes of inactivity.'}
        </p>
      </div>
    </div>
  );
}
