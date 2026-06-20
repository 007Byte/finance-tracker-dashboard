/**
 * src/components/profiles/ProfileManager.tsx
 * Lists all household member profiles. Allows adding, editing, and removing.
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Trash2, Shield, Eye, Edit3, Star, Users } from 'lucide-react';
import { Card, cn } from '../ui/Card.js';
import { useProfiles } from '../../hooks/useProfiles.js';
import { useProfile } from '../../context/ProfileContext.js';
import { useAuth } from '../../auth/useAuth.js';
import { AddProfileModal } from './AddProfileModal.js';
import { getLevelForXp, getWealthTier } from '../../types/index.js';
import type { Profile } from '../../types/index.js';

const TIER_COLORS: Record<string, string> = {
  starter:  'text-red-500 bg-red-50 dark:bg-red-950/30',
  builder:  'text-amber-600 bg-amber-50 dark:bg-amber-950/30',
  investor: 'text-slate-500 bg-slate-100 dark:bg-slate-800',
  gold:     'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/30',
  platinum: 'text-blue-600 bg-blue-50 dark:bg-blue-950/30',
  diamond:  'text-purple-600 bg-purple-50 dark:bg-purple-950/30',
};

const ROLE_BADGES: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  admin:       { label: 'Admin',       color: 'text-emerald-700 bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400', icon: <Shield className="w-3 h-3" /> },
  contributor: { label: 'Contributor', color: 'text-blue-700 bg-blue-100 dark:bg-blue-950/40 dark:text-blue-400',           icon: <Edit3 className="w-3 h-3" /> },
  viewer:      { label: 'Viewer',      color: 'text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-400',          icon: <Eye className="w-3 h-3" /> },
  junior:      { label: 'Junior',      color: 'text-pink-700 bg-pink-100 dark:bg-pink-950/40 dark:text-pink-400',           icon: <Star className="w-3 h-3" /> },
};

interface ProfileCardProps {
  key?: React.Key | null;
  profile: Profile;
  isActive: boolean;
  canDelete: boolean;
  onSwitch: () => void;
  onDelete: () => void;
}

function ProfileCard({ profile, isActive, canDelete, onSwitch, onDelete }: ProfileCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const level = getLevelForXp(profile.xp);
  const tier = getWealthTier(profile.wealth_score);
  const roleBadge = ROLE_BADGES[profile.role] ?? ROLE_BADGES.viewer;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'relative flex items-center gap-4 p-4 rounded-2xl border-2 transition-all cursor-pointer',
        isActive
          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20'
          : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-200 dark:hover:border-slate-700'
      )}
      onClick={onSwitch}
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        <div className={cn(
          'w-12 h-12 rounded-2xl flex items-center justify-center text-2xl',
          isActive ? 'bg-emerald-100 dark:bg-emerald-900/40' : 'bg-slate-100 dark:bg-slate-800'
        )}>
          {profile.avatar_character || '🦁'}
        </div>
        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-amber-400 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-900 border-2 border-white dark:border-slate-900">
          {level.level}
        </div>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-slate-900 dark:text-white text-sm truncate">
            {profile.display_name}
          </span>
          <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium', roleBadge.color)}>
            {roleBadge.icon} {roleBadge.label}
          </span>
        </div>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-xs text-slate-500 dark:text-slate-400">{level.name}</span>
          <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full capitalize', TIER_COLORS[tier])}>
            {tier}
          </span>
        </div>
        <div className="flex items-center gap-1 mt-1">
          <div className="flex-1 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{
                width: `${Math.min(100, ((profile.wealth_score ?? 0) / 850) * 100)}%`
              }}
            />
          </div>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 ml-1">
            {Math.round(profile.wealth_score ?? 0)}
          </span>
        </div>
      </div>

      {/* Actions */}
      {canDelete && (
        <div className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
          {confirmDelete ? (
            <div className="flex gap-1">
              <button
                onClick={() => onDelete()}
                className="px-2 py-1 bg-red-500 text-white text-xs rounded-lg font-medium"
              >
                Confirm
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-2 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs rounded-lg font-medium"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-colors"
              title="Remove profile"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {isActive && (
        <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-emerald-500" />
      )}
    </motion.div>
  );
}

export function ProfileManager() {
  const { user } = useAuth();
  const { profiles, isLoading, error, deleteProfile } = useProfiles();
  const { activeProfile, switchProfile, permissions } = useProfile();
  const [showAddModal, setShowAddModal] = useState(false);

  const handleDelete = async (profile: Profile) => {
    await deleteProfile(profile.id);
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Household Members
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {profiles.length} {profiles.length === 1 ? 'member' : 'members'} in your household
          </p>
        </div>
        {permissions.canAddProfiles && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-4 py-2.5 rounded-2xl transition-colors text-sm"
          >
            <Plus className="w-4 h-4" /> Add Member
          </button>
        )}
      </div>

      {/* Error state */}
      {error && (
        <Card className="mb-4 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/20">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </Card>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-slate-100 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      )}

      {/* Profile list */}
      {!isLoading && (
        <div className="space-y-3">
          {profiles.map((profile) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              isActive={activeProfile?.id === profile.id}
              canDelete={
                permissions.canDeleteProfiles && profile.id !== user?.profile_id
              }
              onSwitch={() => switchProfile(profile.id)}
              onDelete={() => handleDelete(profile)}
            />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && profiles.length === 0 && (
        <Card className="text-center py-12">
          <Users className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500 dark:text-slate-400 font-medium">No profiles yet</p>
          <p className="text-slate-400 text-sm mt-1">Add household members to get started.</p>
        </Card>
      )}

      {/* Tip */}
      <Card className="mt-6 bg-slate-50 dark:bg-slate-800/50">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          💡 <strong>Tip:</strong> Click any profile card to switch to that member's view.
          All data and scores are scoped to the selected profile.
        </p>
      </Card>

      <AddProfileModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
      />
    </div>
  );
}
