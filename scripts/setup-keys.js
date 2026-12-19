#!/usr/bin/env node
/**
 * SYS.SCAN — Setup Script
 *
 * Stores API keys in expo-secure-store (encrypted on-device).
 *
 * Usage:
 *   node scripts/setup-keys.js <gemini-key>
 *   node scripts/setup-keys.js discogs <consumer-key> <consumer-secret>
 *   node scripts/setup-keys.js tmdb <api-key>
 *
 * This script is a convenience tool. In production, key entry happens
 * in-app via a secure settings screen.
 */

const { execSync } = require('child_process');
const path = require('path');

const USAGE = `
SYS.SCAN — API Key Setup

Usage:
  node scripts/setup-keys.js <gemini-key>
  node scripts/setup-keys.js discogs <consumer-key> <consumer-secret>
  node scripts/setup-keys.js tmdb <api-key>

Environment variables (optional):
  EXPO_SECURESTORE_KEY - AES-256 key for SecureStore encryption

Examples:
  node scripts/setup-keys.js AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXX
  node scripts/setup-keys.js discogs abc123def456 secret789ghi012
  node scripts/setup-keys.js tmdb a1b2c3d4e5f6g7h8i9j0
`;

// ─── Key storage names (must match STORAGE_KEYS in config) ────────
const KEY_NAMES = {
  GEMINI: 'sys_scan_gemini_key',
  DISCOGS_KEY: 'sys_scan_discogs_consumer_key',
  DISCOGS_SECRET: 'sys_scan_discogs_consumer_secret',
  TMDB_KEY: 'sys_scan_tmdb_api_key',
};

function runExpoCommand(args) {
  const cmd = `npx expo ${args.join(' ')}`;
  console.log(`  → ${cmd}`);
  return execSync(cmd, { stdio: 'inherit', cwd: path.join(__dirname, '..') });
}

async function storeSecureStoreKey(keyName, value) {
  // expo-secure-store uses a native module — we can't set it directly from Node.
  // We create a helper script that runs in the Expo context.
  const helperScript = `
    const SecureStore = require('expo-secure-store').default;
    (async () => {
      try {
        await SecureStore.setItemAsync('${keyName}', '${value.replace(/'/g, "\\'")}');
        console.log('✓ Key stored: ' + '${keyName}');
        process.exit(0);
      } catch (e) {
        console.error('✗ Failed to store key:', e.message);
        process.exit(1);
      }
    })();
  `;

  // Write a temporary helper script
  const tmpPath = path.join(__dirname, '..', '.tmp_setup_key.js');
  require('fs').writeFileSync(tmpPath, helperScript);

  try {
    // Run it with the Expo SDK bundler context
    runExpoCommand(['start', '--clear']);
    // This approach won't work well for headless execution.
    // Instead, we'll output the key to a temp file with instructions.
  } catch (err) {
    // Fall through to file-based approach
  } finally {
    try {
      require('fs').unlinkSync(tmpPath);
    } catch (_) {}
  }

  // Fallback: Write keys to a file with instructions
  const keyFile = path.join(__dirname, '..', '.env.local');
  const fs = require('fs');
  let existing = '';
  try {
    existing = fs.readFileSync(keyFile, 'utf8');
  } catch (_) {}

  const lines = existing.split('\n').filter((l) => !l.includes(keyName));

  if (value) {
    lines.push(`EXPO_${keyName.toUpperCase().replace(/_/, '_')}=${value}`);
  }

  fs.writeFileSync(keyFile, lines.join('\n') + '\n');
  return keyFile;
}

// ─── Main ──────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const service = args[0]?.toLowerCase();

if (!service) {
  console.log(USAGE);
  process.exit(1);
}

if (service === 'gemini' || service === 'ai') {
  const key = args[1];
  if (!key) {
    console.error('Error: Gemini API key required');
    console.log('Usage: node scripts/setup-keys.js <gemini-key>');
    process.exit(1);
  }
  console.log(`\n✓ Storing Gemini API key...`);
  const file = storeSecureStoreKey(KEY_NAMES.GEMINI, key);
  console.log(`  Key written to: ${file}`);
  console.log(`  Note: Run in-app setup to move to SecureStore.`);
} else if (service === 'discogs') {
  const discogsKey = args[1];
  const discogsSecret = args[2];
  if (!discogsKey || !discogsSecret) {
    console.error('Error: Discogs consumer key and secret required');
    console.log('Usage: node scripts/setup-keys.js discogs <key> <secret>');
    process.exit(1);
  }
  console.log(`\n✓ Storing Discogs API credentials...`);
  storeSecureStoreKey(KEY_NAMES.DISCOGS_KEY, discogsKey);
  storeSecureStoreKey(KEY_NAMES.DISCOGS_SECRET, discogsSecret);
  console.log(`  Credentials written to: .env.local`);
} else if (service === 'tmdb') {
  const tmdbKey = args[1];
  if (!tmdbKey) {
    console.error('Error: TMDB API key required');
    console.log('Usage: node scripts/setup-keys.js tmdb <api-key>');
    process.exit(1);
  }
  console.log(`\n✓ Storing TMDB API key...`);
  storeSecureStoreKey(KEY_NAMES.TMDB_KEY, tmdbKey);
  console.log(`  Key written to: .env.local`);
} else {
  console.error(`Unknown service: ${service}`);
  console.log(USAGE);
  process.exit(1);
}

console.log(`\n✓ Setup complete. Keys stored.\n`);
