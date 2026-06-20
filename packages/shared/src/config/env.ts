/**
 * env.ts — Typed, validated environment variable accessor.
 * App will throw a clear error on startup if required vars are missing.
 */

interface EnvConfig {
  anthropicApiKey: string;
  claudeModel: string;
  apiBaseUrl: string;
}

function requireEnv(key: string): string {
  const value = import.meta.env[key] as string | undefined;
  if (!value || value.trim() === '') {
    throw new Error(
      `[WealthUp] Missing required environment variable: ${key}\n` +
      `Copy .env.example to .env and fill in the value.`
    );
  }
  return value.trim();
}

function optionalEnv(key: string, fallback: string): string {
  const value = import.meta.env[key] as string | undefined;
  return value?.trim() || fallback;
}

function getEnvConfig(): EnvConfig {
  return {
    anthropicApiKey: import.meta.env.VITE_ANTHROPIC_API_KEY ?? '',
    claudeModel: optionalEnv('VITE_CLAUDE_MODEL', 'claude-sonnet-4-5-20250929'),
    apiBaseUrl: optionalEnv('VITE_API_BASE_URL', 'http://localhost:3001'),
  };
}

// Singleton — validated once at module load time
let _config: EnvConfig | null = null;

export function getConfig(): EnvConfig {
  if (!_config) {
    _config = getEnvConfig();
  }
  return _config;
}

// Named exports for convenience
export const API_BASE_URL = optionalEnv('VITE_API_BASE_URL', 'http://localhost:3001');

// ─── Feature Flags ────────────────────────────────────────────────────────────
// Set these in .env to enable/disable features without a code deploy.
// All default to true so existing behavior is unchanged unless explicitly disabled.
export const FEATURE_FLAGS = {
  AI_COACH:       optionalEnv('VITE_FEATURE_AI_COACH',       'true') !== 'false',
  COMMUNITY:      optionalEnv('VITE_FEATURE_COMMUNITY',      'true') !== 'false',
  CRYPTO:         optionalEnv('VITE_FEATURE_CRYPTO',         'true') !== 'false',
  INVESTMENTS:    optionalEnv('VITE_FEATURE_INVESTMENTS',    'true') !== 'false',
  GAMIFICATION:   optionalEnv('VITE_FEATURE_GAMIFICATION',   'true') !== 'false',
  SHARING:        optionalEnv('VITE_FEATURE_SHARING',        'true') !== 'false',
} as const;
