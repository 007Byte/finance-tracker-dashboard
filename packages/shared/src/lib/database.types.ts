/**
 * src/lib/database.types.ts
 * TypeScript types for Supabase Postgres schema.
 *
 * These types are used by the Supabase client for full type safety.
 * In production, regenerate with: npx supabase gen types typescript --local
 *
 * IMPORTANT: Keep in sync with supabase/migrations/*.sql
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      households: {
        Row: {
          id: string;
          created_at: string;
          household_type: 'single' | 'couple' | 'family' | 'multi_gen' | 'business';
          name: string;
          pin_hash: string;
          pin_salt: string;
          wealth_score: number;
          xp: number;
          level: number;
          wealth_coins: number;
        };
        Insert: {
          id?: string;
          created_at?: string;
          household_type: 'single' | 'couple' | 'family' | 'multi_gen' | 'business';
          name: string;
          pin_hash?: string;
          pin_salt?: string;
          wealth_score?: number;
          xp?: number;
          level?: number;
          wealth_coins?: number;
        };
        Update: {
          id?: string;
          created_at?: string;
          household_type?: 'single' | 'couple' | 'family' | 'multi_gen' | 'business';
          name?: string;
          pin_hash?: string;
          pin_salt?: string;
          wealth_score?: number;
          xp?: number;
          level?: number;
          wealth_coins?: number;
        };
        Relationships: [];
      };

      profiles: {
        Row: {
          id: string;
          household_id: string;
          auth_user_id: string | null;
          role: 'admin' | 'viewer' | 'contributor' | 'junior';
          profile_type: 'adult' | 'child' | 'grandparent';
          display_name: string;
          avatar_character: string;
          avatar_tier_skin: string;
          avatar_accessories: Json;
          wealth_score: number;
          xp: number;
          level: number;
          wealth_coins: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          auth_user_id?: string | null;
          role: 'admin' | 'viewer' | 'contributor' | 'junior';
          profile_type: 'adult' | 'child' | 'grandparent';
          display_name: string;
          avatar_character?: string;
          avatar_tier_skin?: string;
          avatar_accessories?: Json;
          wealth_score?: number;
          xp?: number;
          level?: number;
          wealth_coins?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          household_id?: string;
          auth_user_id?: string | null;
          role?: 'admin' | 'viewer' | 'contributor' | 'junior';
          profile_type?: 'adult' | 'child' | 'grandparent';
          display_name?: string;
          avatar_character?: string;
          avatar_tier_skin?: string;
          avatar_accessories?: Json;
          wealth_score?: number;
          xp?: number;
          level?: number;
          wealth_coins?: number;
          created_at?: string;
        };
        Relationships: [];
      };

      pillars: {
        Row: {
          id: string;
          profile_id: string;
          type: 'employment' | 'freelance' | 'rental' | 'dividends' | 'interest' | 'royalties' | 'crypto_yield' | 'business' | 'pension' | 'other';
          name: string;
          monthly_amount: number;
          is_passive: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          type: 'employment' | 'freelance' | 'rental' | 'dividends' | 'interest' | 'royalties' | 'crypto_yield' | 'business' | 'pension' | 'other';
          name: string;
          monthly_amount?: number;
          is_passive?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          type?: 'employment' | 'freelance' | 'rental' | 'dividends' | 'interest' | 'royalties' | 'crypto_yield' | 'business' | 'pension' | 'other';
          name?: string;
          monthly_amount?: number;
          is_passive?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };

      accounts: {
        Row: {
          id: string;
          profile_id: string;
          type: 'checking' | 'savings' | 'investment' | 'retirement' | 'crypto' | 'real_estate' | 'other';
          institution: string;
          nickname: string;
          balance: number;
          currency: string;
          is_asset: boolean;
          plaid_account_id: string | null;
          last_synced: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          type: 'checking' | 'savings' | 'investment' | 'retirement' | 'crypto' | 'real_estate' | 'other';
          institution: string;
          nickname: string;
          balance?: number;
          currency?: string;
          is_asset?: boolean;
          plaid_account_id?: string | null;
          last_synced?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          type?: 'checking' | 'savings' | 'investment' | 'retirement' | 'crypto' | 'real_estate' | 'other';
          institution?: string;
          nickname?: string;
          balance?: number;
          currency?: string;
          is_asset?: boolean;
          plaid_account_id?: string | null;
          last_synced?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };

      score_history: {
        Row: {
          id: string;
          profile_id: string;
          score: number;
          tier: 'red' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
          snapshot: Json | null;
          recorded_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          score: number;
          tier: 'red' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
          snapshot?: Json | null;
          recorded_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          score?: number;
          tier?: 'red' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
          snapshot?: Json | null;
          recorded_at?: string;
        };
        Relationships: [];
      };

      transactions: {
        Row: {
          id: string;
          account_id: string;
          profile_id: string;
          amount: number;
          category: string;
          description: string;
          date: string;
          is_recurring: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          profile_id: string;
          amount: number;
          category: string;
          description: string;
          date: string;
          is_recurring?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          account_id?: string;
          profile_id?: string;
          amount?: number;
          category?: string;
          description?: string;
          date?: string;
          is_recurring?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };

      goals: {
        Row: {
          id: string;
          profile_id: string;
          name: string;
          target_amount: number;
          current_amount: number;
          target_date: string | null;
          category: string;
          status: 'active' | 'completed' | 'paused';
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          name: string;
          target_amount: number;
          current_amount?: number;
          target_date?: string | null;
          category: string;
          status?: 'active' | 'completed' | 'paused';
          created_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          name?: string;
          target_amount?: number;
          current_amount?: number;
          target_date?: string | null;
          category?: string;
          status?: 'active' | 'completed' | 'paused';
          created_at?: string;
        };
        Relationships: [];
      };

      tax_vehicles: {
        Row: {
          id: string;
          profile_id: string;
          type: '401k' | 'roth_ira' | 'traditional_ira' | 'hsa' | '529' | 'solo_401k' | 'sep_ira' | 'ugma_utma' | 'other';
          institution: string;
          annual_contribution_limit: number;
          ytd_contribution: number;
          balance: number;
          year: number;
        };
        Insert: {
          id?: string;
          profile_id: string;
          type: '401k' | 'roth_ira' | 'traditional_ira' | 'hsa' | '529' | 'solo_401k' | 'sep_ira' | 'ugma_utma' | 'other';
          institution: string;
          annual_contribution_limit: number;
          ytd_contribution?: number;
          balance?: number;
          year: number;
        };
        Update: {
          id?: string;
          profile_id?: string;
          type?: '401k' | 'roth_ira' | 'traditional_ira' | 'hsa' | '529' | 'solo_401k' | 'sep_ira' | 'ugma_utma' | 'other';
          institution?: string;
          annual_contribution_limit?: number;
          ytd_contribution?: number;
          balance?: number;
          year?: number;
        };
        Relationships: [];
      };

      crypto_wallets: {
        Row: {
          id: string;
          profile_id: string;
          chain: 'bitcoin' | 'ethereum' | 'solana' | 'polygon' | 'bnb' | 'avalanche' | 'other';
          wallet_address: string;
          nickname: string;
          balance_native: number;
          balance_usd: number;
          last_synced: string | null;
        };
        Insert: {
          id?: string;
          profile_id: string;
          chain: 'bitcoin' | 'ethereum' | 'solana' | 'polygon' | 'bnb' | 'avalanche' | 'other';
          wallet_address: string;
          nickname: string;
          balance_native?: number;
          balance_usd?: number;
          last_synced?: string | null;
        };
        Update: {
          id?: string;
          profile_id?: string;
          chain?: 'bitcoin' | 'ethereum' | 'solana' | 'polygon' | 'bnb' | 'avalanche' | 'other';
          wallet_address?: string;
          nickname?: string;
          balance_native?: number;
          balance_usd?: number;
          last_synced?: string | null;
        };
        Relationships: [];
      };

      xp_events: {
        Row: {
          id: string;
          profile_id: string;
          event_type: string;
          xp_earned: number;
          coins_earned: number;
          description: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          event_type: string;
          xp_earned: number;
          coins_earned?: number;
          description: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          event_type?: string;
          xp_earned?: number;
          coins_earned?: number;
          description?: string;
          created_at?: string;
        };
        Relationships: [];
      };

      badges: {
        Row: {
          id: string;
          profile_id: string;
          badge_id: string;
          earned_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          badge_id: string;
          earned_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          badge_id?: string;
          earned_at?: string;
        };
        Relationships: [];
      };

      coach_messages: {
        Row: {
          id: string;
          profile_id: string;
          role: 'user' | 'assistant';
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          role: 'user' | 'assistant';
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          role?: 'user' | 'assistant';
          content?: string;
          created_at?: string;
        };
        Relationships: [];
      };

      referrals: {
        Row: {
          id: string;
          referral_code: string;
          referrer_profile_id: string;
          referee_email: string | null;
          status: 'pending' | 'completed' | 'expired';
          xp_awarded: number;
          created_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          referral_code: string;
          referrer_profile_id: string;
          referee_email?: string | null;
          status?: 'pending' | 'completed' | 'expired';
          xp_awarded?: number;
          created_at?: string;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          referral_code?: string;
          referrer_profile_id?: string;
          referee_email?: string | null;
          status?: 'pending' | 'completed' | 'expired';
          xp_awarded?: number;
          created_at?: string;
          completed_at?: string | null;
        };
        Relationships: [];
      };

      user_saved_investments: {
        Row: {
          id: string;
          profile_id: string;
          investment_id: string;
          saved_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          investment_id: string;
          saved_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          investment_id?: string;
          saved_at?: string;
        };
        Relationships: [];
      };

      user_investments: {
        Row: {
          id: string;
          profile_id: string;
          investment_id: string;
          started_at: string;
          score_at_start: number;
          status: 'active' | 'paused' | 'exited';
          score_at_review: number | null;
          review_date: string | null;
          notes: string | null;
        };
        Insert: {
          id?: string;
          profile_id: string;
          investment_id: string;
          started_at: string;
          score_at_start: number;
          status?: 'active' | 'paused' | 'exited';
          score_at_review?: number | null;
          review_date?: string | null;
          notes?: string | null;
        };
        Update: {
          id?: string;
          profile_id?: string;
          investment_id?: string;
          started_at?: string;
          score_at_start?: number;
          status?: 'active' | 'paused' | 'exited';
          score_at_review?: number | null;
          review_date?: string | null;
          notes?: string | null;
        };
        Relationships: [];
      };

      community_strategies: {
        Row: {
          id: string;
          contributor_profile_id: string | null;
          title: string;
          description: string;
          category: 'tax' | 'pillar' | 'investment' | 'savings' | 'debt' | 'crypto' | 'protection';
          tier: 'starter' | 'builder' | 'investor' | 'gold' | 'platinum' | 'diamond';
          difficulty: 'easy' | 'medium' | 'hard';
          time_to_results: string;
          is_verified: boolean;
          upvotes: number;
          adoption_count: number;
          avg_score_improvement: number | null;
          created_at: string;
          is_active: boolean;
        };
        Insert: {
          id?: string;
          contributor_profile_id?: string | null;
          title: string;
          description: string;
          category: 'tax' | 'pillar' | 'investment' | 'savings' | 'debt' | 'crypto' | 'protection';
          tier: 'starter' | 'builder' | 'investor' | 'gold' | 'platinum' | 'diamond';
          difficulty: 'easy' | 'medium' | 'hard';
          time_to_results: string;
          is_verified?: boolean;
          upvotes?: number;
          adoption_count?: number;
          avg_score_improvement?: number | null;
          created_at?: string;
          is_active?: boolean;
        };
        Update: {
          id?: string;
          contributor_profile_id?: string | null;
          title?: string;
          description?: string;
          category?: 'tax' | 'pillar' | 'investment' | 'savings' | 'debt' | 'crypto' | 'protection';
          tier?: 'starter' | 'builder' | 'investor' | 'gold' | 'platinum' | 'diamond';
          difficulty?: 'easy' | 'medium' | 'hard';
          time_to_results?: string;
          is_verified?: boolean;
          upvotes?: number;
          adoption_count?: number;
          avg_score_improvement?: number | null;
          created_at?: string;
          is_active?: boolean;
        };
        Relationships: [];
      };

      strategy_upvotes: {
        Row: {
          id: string;
          profile_id: string;
          strategy_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          strategy_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          strategy_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };

      saved_strategies: {
        Row: {
          id: string;
          profile_id: string;
          strategy_id: string;
          status: 'not_started' | 'in_progress' | 'completed';
          score_before: number | null;
          score_after: number | null;
          started_at: string | null;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          strategy_id: string;
          status?: 'not_started' | 'in_progress' | 'completed';
          score_before?: number | null;
          score_after?: number | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          strategy_id?: string;
          status?: 'not_started' | 'in_progress' | 'completed';
          score_before?: number | null;
          score_after?: number | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };

      community_challenges: {
        Row: {
          id: string;
          title: string;
          description: string;
          tier: string;
          duration_days: number;
          participant_count: number;
          category: 'tax' | 'pillar' | 'investment' | 'savings' | 'debt' | 'crypto' | 'protection';
          starts_at: string;
          ends_at: string;
          is_active: boolean;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          tier: string;
          duration_days: number;
          participant_count?: number;
          category: 'tax' | 'pillar' | 'investment' | 'savings' | 'debt' | 'crypto' | 'protection';
          starts_at: string;
          ends_at: string;
          is_active?: boolean;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          tier?: string;
          duration_days?: number;
          participant_count?: number;
          category?: 'tax' | 'pillar' | 'investment' | 'savings' | 'debt' | 'crypto' | 'protection';
          starts_at?: string;
          ends_at?: string;
          is_active?: boolean;
        };
        Relationships: [];
      };

      challenge_participants: {
        Row: {
          id: string;
          profile_id: string;
          challenge_id: string;
          joined_at: string;
          progress: number;
        };
        Insert: {
          id?: string;
          profile_id: string;
          challenge_id: string;
          joined_at?: string;
          progress?: number;
        };
        Update: {
          id?: string;
          profile_id?: string;
          challenge_id?: string;
          joined_at?: string;
          progress?: number;
        };
        Relationships: [];
      };
    };

    Views: Record<string, never>;

    Functions: {
      get_user_household_id: {
        Args: Record<string, never>;
        Returns: string;
      };
      get_user_profile_id: {
        Args: Record<string, never>;
        Returns: string;
      };
      is_junior_profile: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
  };
}

// ─────────────────────────────────────────────
// Convenience type helpers
// ─────────────────────────────────────────────

type Tables = Database['public']['Tables'];

/** Extract the Row type for any table */
export type TableRow<T extends keyof Tables> = Tables[T]['Row'];

/** Extract the Insert type for any table */
export type TableInsert<T extends keyof Tables> = Tables[T]['Insert'];

/** Extract the Update type for any table */
export type TableUpdate<T extends keyof Tables> = Tables[T]['Update'];
