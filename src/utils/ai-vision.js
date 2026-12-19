/**
 * SYS.SCAN — Gemini AI Vision Module
 *
 * Sends compressed images to Google Gemini API for media identification.
 * Returns structured Title | Artist/Director | Format data.
 *
 * Dependencies: expo-secure-store (for API key retrieval)
 */

import { STORAGE_KEYS, GEMINI_CONFIG, LOADING_LABEL, TMDB_CONFIG } from '../config/api.config';
import * as SecureStore from 'expo-secure-store';

// ─── System Prompt ─────────────────────────────────────────────────

const SYSTEM_PROMPT =
  'You are an expert physical media archivist. Analyze the attached image. ' +
  'Identify the exact Title, the Artist or Director, and the Format ' +
  '(Vinyl, CD, Audio Cassette, VHS, DVD). ' +
  'Return ONLY structured data in this format: ' +
  'Title: [Name] | Artist: [Name] | Format: [Format]. ' +
  'Do not include any conversational text. ' +
  'If you cannot identify the media, return "ERROR: UNRECOGNIZED".';

// ─── API Key Management ────────────────────────────────────────────

/**
 * Retrieve the Gemini API key from SecureStore.
 * Returns null if not set.
 */
async function getApiKey() {
  const key = await SecureStore.getItemAsync(STORAGE_KEYS.GEMINI);
  return key;
}

/**
 * Check if a Gemini API key is configured.
 */
export async function isApiKeyConfigured() {
  const key = await getApiKey();
  return key !== null && key.length > 0;
}

// ─── Response Parsing ──────────────────────────────────────────────

/**
 * Parse Gemini's response into structured fields.
 *
 * Expected format: "Title: [Name] | Artist: [Name] | Format: [Format]"
 * Also handles "Director:" as an alias for "Artist:" when format is movie-related.
 *
 * @param {string} response - Raw text from Gemini
 * @returns {{ title: string, artist: string, format: string, error: string | null }}
 */
export function parseAiResponse(response) {
  const raw = (response || '').trim();

  // Check for explicit error indicator
  if (raw.includes('ERROR: UNRECOGNIZED') || raw.includes('UNRECOGNIZED')) {
    return {
      title: '',
      artist: '',
      format: '',
      error: 'Media not recognized',
    };
  }

  // Split on pipe delimiter
  const parts = raw.split('|').map((p) => p.trim());

  let title = '';
  let artist = '';
  let format = '';

  for (const part of parts) {
    const colonIndex = part.indexOf(':');
    if (colonIndex === -1) continue;

    const key = part.slice(0, colonIndex).trim().toLowerCase();
    const value = part.slice(colonIndex + 1).trim();

    if (key === 'title') {
      title = value;
    } else if (key === 'artist' || key === 'director') {
      artist = value;
    } else if (key === 'format') {
      format = value;
    }
  }

  // Validate — all three fields must be present
  const valid = title && artist && format;

  return {
    title,
    artist,
    format,
    error: valid ? null : 'Incomplete identification — some fields missing',
    raw,
  };
}

// ─── AI Vision Call ────────────────────────────────────────────────

/**
 * Analyze a base64-encoded JPEG image using Google Gemini.
 *
 * @param {string} base64Image - Base64-encoded JPEG (no data URI prefix)
 * @param {object} options - Retry & prompt overrides
 * @param {string} options.systemPrompt - Custom system prompt
 * @returns {Promise<{success: boolean, result: object, error: string | null}>}
 */
export async function analyzeMedia(base64Image, options = {}) {
  const systemPrompt = options.systemPrompt ?? SYSTEM_PROMPT;
  const maxRetries = options.maxRetries ?? GEMINI_CONFIG.MAX_RETRIES;
  const retryDelay = options.retryDelay ?? GEMINI_CONFIG.RETRY_DELAY_MS;

  const apiKey = await getApiKey();

  if (!apiKey) {
    return {
      success: false,
      result: null,
      error: 'Gemini API key not configured — run setup-keys.js',
    };
  }

  // Build the API URL — Gemini 1.5 Flash with streaming disabled
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_CONFIG.model}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        parts: [
          {
            text: systemPrompt,
          },
          {
            inline_data: {
              mime_type: 'image/jpeg',
              data: base64Image,
            },
          },
        ],
      },
    ],
    generationConfig: {
      maxOutputTokens: 256,
      temperature: 0.1, // low temp for consistent structured output
    },
  };

  // Retry loop
  let lastError = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30_000); // 30s timeout

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorBody = await response.text().catch(() => '');
        lastError = `Gemini API error ${response.status}: ${errorBody}`;

        if (response.status === 429 || response.status >= 500) {
          // Retryable errors — wait and retry
          if (attempt < maxRetries) {
            await new Promise((r) => setTimeout(r, retryDelay * (attempt + 1)));
            continue;
          }
        }
        throw new Error(lastError);
      }

      const data = await response.json();

      // Extract text from response
      const candidate = data?.candidates?.[0];
      const text = candidate?.content?.parts?.[0]?.text;

      if (!text) {
        lastError = 'Gemini returned no text content';
        if (attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, retryDelay));
          continue;
        }
        throw new Error(lastError);
      }

      const parsed = parseAiResponse(text);

      return {
        success: !parsed.error,
        result: parsed,
        error: parsed.error,
        rawText: text,
      };
    } catch (err) {
      lastError = err.message || String(err);

      // Only retry on network/retryable errors
      if (attempt < maxRetries && (err.name === 'AbortError' || lastError.includes('5'))) {
        await new Promise((r) => setTimeout(r, retryDelay * (attempt + 1)));
        continue;
      }

      throw err; // Non-retryable — bubble up
    }
  }

  return {
    success: false,
    result: null,
    error: lastError || 'All retries exhausted',
  };
}

// ─── Loading State Helpers ─────────────────────────────────────────

/**
 * Start the loading indicator. Use this before calling analyzeMedia.
 */
export function startLoading() {
  console.log(`[SYS.SCAN] ${LOADING_LABEL}`);
}

/**
 * Log completion.
 */
export function stopLoading() {
  console.log('[SYS.SCAN] Indexing complete.');
}
