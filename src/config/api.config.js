/**
 * SYS.SCAN — API Configuration & Setup Guide
 *
 * ───────────────────────────────────────────────────────────────
 * SETUP INSTRUCTIONS
 * ───────────────────────────────────────────────────────────────
 *
 * 1. GOOGLE GEMINI API KEY
 *    - Go to https://aistudio.google.com/app/apikey
 *    - Create a new API key
 *    - Run: npx expo prebuild --clean (to register SecureStore)
 *    - Then run: node scripts/setup-keys.js <your-gemini-key>
 *
 * 2. DISCOGS API KEY
 *    - Go to https://www.discogs.com/developer
 *    - Sign in → Click "Request a Token"
 *    - Authorize the app → Copy Consumer Key and Consumer Secret
 *    - Run: node scripts/setup-keys.js discogs <key> <secret>
 *
 * 3. TMDB API KEY (v3 auth)
 *    - Go to https://www.themoviedb.org/settings/api
 *    - Create a new API key (Developer)
 *    - Run: node scripts/setup-keys.js tmdb <your-api-key>
 *
 * The script will store keys in expo-secure-store (encrypted).
 * Keys NEVER leave the device — all API calls are made from the app.
 *
 * ───────────────────────────────────────────────────────────────
 * PRICING REFERENCE (2024 rates)
 * ───────────────────────────────────────────────────────────────
 * Gemini Flash 1.5:  ~$0.075 per 1M input tokens
 * Single scan cost:  ~$0.00017  (compressed 1024x1024 JPEG ≈ 15K tokens)
 * Discogs:           Free (no API key needed for search; OAuth optional)
 * TMDB:              Free (up to 100 req/day without API key; unlimited with key)
 *
 * ───────────────────────────────────────────────────────────────
 * CONFIG
 * ───────────────────────────────────────────────────────────────
 */

// API key names in expo-secure-store
export const STORAGE_KEYS = {
  GEMINI: 'sys_scan_gemini_key',
  DISCOGS_CONSUMER_KEY: 'sys_scan_discogs_consumer_key',
  DISCOGS_CONSUMER_SECRET: 'sys_scan_discogs_consumer_secret',
  TMDB_API_KEY: 'sys_scan_tmdb_api_key',
};

// Gemini configuration
export const GEMINI_CONFIG = {
  // Use Gemini 1.5 Flash for cost efficiency
  model: 'gemini-1.5-flash',
  // Compressed image size — balances accuracy vs token cost
  MAX_IMAGE_DIMENSION: 1024,
  // Max base64 JPEG size after compression
  MAX_BASE64_SIZE: 4_000_000, // ~3MB base64 ≈ 2.3MB image
  // Retry settings
  MAX_RETRIES: 2,
  RETRY_DELAY_MS: 1000,
};

// Discogs API
export const DISCOGS_CONFIG = {
  API_BASE: 'https://api.discogs.com',
  // User agent required by Discogs policy
  USER_AGENT: 'SYS.SCAN/1.0',
  IMAGE_BASE: 'https://img.discogs.com',
};

// TMDB API
export const TMDB_CONFIG = {
  API_BASE: 'https://api.themoviedb.org/3',
  IMAGE_BASE: 'https://image.tmdb.org/t/p',
  // Poster sizes — w342 is good balance of quality vs bandwidth
  POSTER_SIZE: 'w342',
  // Retry settings
  MAX_RETRIES: 2,
  RETRY_DELAY_MS: 1000,
};

// Streaming URL generators
export const STREAMING_SERVICES = {
  SPOTIFY_BASE: 'https://open.spotify.com/search/',
  APPLE_MUSIC_BASE: 'https://music.apple.com/search?term=',
  AMAZON_BASE: 'https://www.amazon.com/s?k=',
};

// Loading state label
export const LOADING_LABEL = 'INDEXING BACKEND CIRCUITS...';

// Supported media formats detected by AI
export const MEDIA_FORMATS = {
  MUSIC: ['Vinyl', 'CD', 'Audio Cassette', 'Cassette Tape', 'Reel-to-Reel'],
  MOVIE: ['VHS', 'DVD', 'Blu-ray', 'LaserDisc'],
};

export function isMusicFormat(format) {
  return MEDIA_FORMATS.MUSIC.some(
    (f) => format.toLowerCase().includes(f.toLowerCase())
  );
}

export function isMovieFormat(format) {
  return MEDIA_FORMATS.MOVIE.some(
    (f) => format.toLowerCase().includes(f.toLowerCase())
  );
}
