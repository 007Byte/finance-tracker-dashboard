const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// ─── Monorepo support ─────────────────────────────────────────────────────────
// Watch all packages in the monorepo (shared, and this app itself)
config.watchFolders = [monorepoRoot];

// Resolve modules from both the app and the monorepo root (for workspace deps)
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];

// ─── NativeWind v4 ────────────────────────────────────────────────────────────
module.exports = withNativeWind(config, {
  input: './global.css',
  inlineRem: 16,
});
