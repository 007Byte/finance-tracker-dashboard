/**
 * src/components/profiles/AddProfileModal.tsx
 * Modal for adding a new household member profile.
 *
 * COPPA COMPLIANCE:
 *  - When profile type is "child", asks if the child is under 13.
 *  - If under 13: requires a parent/guardian to read and explicitly
 *    acknowledge the data collection disclosure before the profile
 *    can be created. The consent timestamp is stored with the profile.
 *  - If 13 or older: proceeds with standard profile creation.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, UserCircle, Baby, Users, ChevronRight, ShieldCheck, AlertTriangle } from 'lucide-react';
import { cn } from '../ui/Card.js';
import { useProfiles } from '../../hooks/useProfiles.js';

interface AddProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

/** Steps in the modal flow */
type ModalStep = 'form' | 'age_check' | 'coppa_consent';

const AVATAR_OPTIONS = ['🦁', '🐯', '🦊', '🐺', '🦅', '🐉', '🌟', '⚡', '🔥', '💎'];

const ROLE_OPTIONS = [
  { value: 'contributor', label: 'Contributor', desc: 'Can view & add data' },
  { value: 'viewer',      label: 'Viewer',      desc: 'Read-only access' },
  { value: 'junior',      label: 'Junior',      desc: 'Child profile (simplified view)' },
  { value: 'admin',       label: 'Admin',       desc: 'Full access (use carefully)' },
];

const TYPE_OPTIONS = [
  { value: 'adult',       label: 'Adult',       icon: <UserCircle className="w-5 h-5" /> },
  { value: 'child',       label: 'Child',       icon: <Baby className="w-5 h-5" /> },
  { value: 'grandparent', label: 'Grandparent', icon: <Users className="w-5 h-5" /> },
];

/** What WealthUp collects for child profiles — shown in the COPPA disclosure. */
const COPPA_DATA_ITEMS = [
  "Display name (chosen by parent — not required to be the child's real name)",
  'Savings goals and progress',
  'Allowance and chore tracking data',
  'A Junior Wealth Score (points-based; no dollar amounts are required)',
];

export function AddProfileModal({ isOpen, onClose, onSuccess }: AddProfileModalProps) {
  const { createProfile } = useProfiles();

  // ── Form fields ──────────────────────────────────────────────────────────────
  const [displayName,  setDisplayName]  = useState('');
  const [profileType,  setProfileType]  = useState<'adult' | 'child' | 'grandparent'>('adult');
  const [role,         setRole]         = useState('contributor');
  const [avatar,       setAvatar]       = useState('🦁');

  // ── Flow state ────────────────────────────────────────────────────────────────
  const [step,           setStep]           = useState<ModalStep>('form');
  const [consentChecked, setConsentChecked] = useState(false);

  // ── Async state ───────────────────────────────────────────────────────────────
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error,        setError]        = useState('');

  // ── Auto-set role when type changes ──────────────────────────────────────────
  function handleTypeChange(type: 'adult' | 'child' | 'grandparent') {
    setProfileType(type);
    if (type === 'child')            setRole('junior');
    else if (type === 'grandparent') setRole('viewer');
    else                             setRole('contributor');
  }

  // ── Step 1 submit: advance to age check for child profiles ───────────────────
  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (displayName.trim().length < 2) {
      setError('Display name must be at least 2 characters');
      return;
    }
    if (profileType === 'child') {
      setStep('age_check');
    } else {
      void doCreateProfile(false);
    }
  }

  // ── Step 2: age check answer ──────────────────────────────────────────────────
  function handleAgeAnswer(under13: boolean) {
    if (under13) {
      setStep('coppa_consent');
    } else {
      // 13 or older — no COPPA consent required
      void doCreateProfile(false);
    }
  }

  // ── Step 3: COPPA consent confirmed ──────────────────────────────────────────
  function handleConsentConfirm() {
    if (!consentChecked) {
      setError('Please check the box to confirm your consent before continuing.');
      return;
    }
    void doCreateProfile(true);
  }

  // ── Actual profile creation ───────────────────────────────────────────────────
  async function doCreateProfile(withCoppaConsent: boolean) {
    setError('');
    setIsSubmitting(true);

    const result = await createProfile({
      display_name:     displayName.trim(),
      role,
      profile_type:     profileType,
      avatar_character: avatar,
      ...(withCoppaConsent && {
        is_under_13:      true,
        coppa_consent_at: new Date().toISOString(),
      }),
    });

    setIsSubmitting(false);

    if (result) {
      resetState();
      onSuccess?.();
      onClose();
    } else {
      setError('Failed to create profile. Please try again.');
    }
  }

  function resetState() {
    setDisplayName('');
    setProfileType('adult');
    setRole('contributor');
    setAvatar('🦁');
    setStep('form');
    setConsentChecked(false);
    setError('');
  }

  function handleClose() {
    resetState();
    onClose();
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {step === 'age_check'     ? 'Child Age Confirmation'    :
                 step === 'coppa_consent' ? 'Parent / Guardian Consent' :
                 'Add Household Member'}
              </h2>
              <button
                onClick={handleClose}
                aria-label="Close modal"
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* ── STEP: MAIN FORM ───────────────────────────────────────────── */}
            <AnimatePresence mode="wait">
              {step === 'form' && (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, x: -20 }}
                  onSubmit={handleFormSubmit}
                  className="p-6 space-y-5"
                >
                  {/* Avatar picker */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Choose an avatar
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {AVATAR_OPTIONS.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setAvatar(emoji)}
                          aria-label={`Select ${emoji} avatar`}
                          className={cn(
                            'w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all',
                            avatar === emoji
                              ? 'bg-emerald-500 ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-slate-900'
                              : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
                          )}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Display name */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Display name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. WealthBuilder Jr"
                      maxLength={64}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                    />
                    <p className="text-xs text-slate-400 mt-1">Shown in the app — does not need to be their real name.</p>
                  </div>

                  {/* Profile type */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Profile type
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {TYPE_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleTypeChange(opt.value as 'adult' | 'child' | 'grandparent')}
                          className={cn(
                            'flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all text-sm font-medium',
                            profileType === opt.value
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                          )}
                        >
                          {opt.icon}
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Role */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                      Role & access level
                    </label>
                    <div className="space-y-2">
                      {ROLE_OPTIONS.filter((r) =>
                        profileType === 'child' ? r.value === 'junior' : r.value !== 'junior'
                      ).map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setRole(opt.value)}
                          className={cn(
                            'w-full flex items-center justify-between px-4 py-2.5 rounded-xl border-2 text-left transition-all',
                            role === opt.value
                              ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
                              : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                          )}
                        >
                          <div>
                            <div className="text-sm font-semibold text-slate-900 dark:text-white">{opt.label}</div>
                            <div className="text-xs text-slate-500">{opt.desc}</div>
                          </div>
                          {role === opt.value && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {error && (
                    <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 rounded-xl px-4 py-2">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting || !displayName.trim()}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-2xl flex items-center justify-center gap-2 transition-colors"
                  >
                    {isSubmitting ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>Continue <ChevronRight className="w-4 h-4" /></>
                    )}
                  </button>
                </motion.form>
              )}

              {/* ── STEP: AGE CHECK ─────────────────────────────────────────── */}
              {step === 'age_check' && (
                <motion.div
                  key="age_check"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="p-6 space-y-5"
                >
                  <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl">
                    <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">
                      U.S. privacy law (COPPA) requires extra protection for children under 13. We need to confirm the child's age so we apply the right safeguards.
                    </p>
                  </div>

                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Is <span className="text-emerald-600 dark:text-emerald-400">"{displayName}"</span> under 13 years old?
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleAgeAnswer(true)}
                      className="py-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all"
                    >
                      Under 13
                    </button>
                    <button
                      onClick={() => handleAgeAnswer(false)}
                      className="py-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all"
                    >
                      13 or older
                    </button>
                  </div>

                  <button
                    onClick={() => setStep('form')}
                    className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                  >
                    ← Back to profile details
                  </button>
                </motion.div>
              )}

              {/* ── STEP: COPPA CONSENT ─────────────────────────────────────── */}
              {step === 'coppa_consent' && (
                <motion.div
                  key="coppa_consent"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="p-6 space-y-4"
                >
                  {/* Warning banner */}
                  <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-2xl">
                    <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-800 dark:text-amber-300 font-medium leading-relaxed">
                      This child is under 13. U.S. law (COPPA) requires a parent or legal guardian to consent before we collect any information on their behalf.
                    </p>
                  </div>

                  {/* Data disclosure */}
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
                      What WealthUp collects for this profile:
                    </p>
                    <ul className="space-y-1.5">
                      {COPPA_DATA_ITEMS.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0 mt-1.5" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* What is NOT collected */}
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">We will NOT:</p>
                    <ul className="space-y-1">
                      {[
                        "Share this child's data with third parties for advertising",
                        'Require their real name (a nickname or alias is sufficient)',
                        'Allow them to access community features or interact with other users',
                        'Store any financial account credentials or bank details',
                      ].map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="text-red-400 flex-shrink-0 font-bold">✕</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Consent checkbox */}
                  <label className="flex items-start gap-3 cursor-pointer group" htmlFor="coppa-consent-checkbox">
                    <div className="relative mt-0.5 flex-shrink-0">
                      <input
                        type="checkbox"
                        id="coppa-consent-checkbox"
                        checked={consentChecked}
                        onChange={(e) => {
                          setConsentChecked(e.target.checked);
                          setError('');
                        }}
                        className="w-5 h-5 rounded-md border-2 accent-emerald-500 cursor-pointer"
                      />
                    </div>
                    <span className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      I confirm that I am the parent or legal guardian of this child, and I consent to WealthUp collecting the information listed above on their behalf. I understand I can request deletion of this data at any time by contacting support.
                    </span>
                  </label>

                  {error && (
                    <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 rounded-xl px-4 py-2">
                      {error}
                    </p>
                  )}

                  {/* Confirm button */}
                  <button
                    onClick={handleConsentConfirm}
                    disabled={isSubmitting || !consentChecked}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-2xl flex items-center justify-center gap-2 transition-colors"
                  >
                    {isSubmitting ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <><ShieldCheck className="w-4 h-4" /> I Consent — Add Profile</>
                    )}
                  </button>

                  <button
                    onClick={() => setStep('age_check')}
                    className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors w-full text-center"
                  >
                    ← Back
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
