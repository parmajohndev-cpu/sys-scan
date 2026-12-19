/**
 * SYS.SCAN — API Router
 *
 * Orchestrates the full scan pipeline:
 *   1. Camera captures frame
 *   2. Gemini AI identifies media (Title, Artist/Director, Format)
 *   3. Routes to Discogs (music) or TMDB (movies)
 *   4. Enriches with streaming links (Spotify, Apple Music, Amazon)
 *
 * Dependencies: camera.js, ai-vision.js, discogs.js, tmdb.js
 */

import { captureFrame } from './camera';
import { analyzeMedia, isApiKeyConfigured, startLoading, stopLoading } from './ai-vision';
import { searchAlbum } from './discogs';
import { searchAndEnrich } from './tmdb';
import { isMusicFormat, isMovieFormat, STREAMING_SERVICES } from '../config/api.config';

// ─── Streaming URL Generators ──────────────────────────────────────

/**
 * Generate streaming/search URLs for a music release.
 *
 * @param {string} title - Album title
 * @param {string} artist - Artist name
 * @param {string} format - Media format (e.g. "Vinyl", "CD")
 * @returns {object} Streaming URLs
 */
function generateMusicStreamingUrls(title, artist, format) {
  const encoded = encodeURIComponent(`${title} ${artist}`);
  const formatLabel = (format || '').toLowerCase();

  return {
    spotify: `${STREAMING_SERVICES.SPOTIFY_BASE}${encoded}`,
    appleMusic: `${STREAMING_SERVICES.APPLE_MUSIC_BASE}${encoded}`,
    amazon: `${STREAMING_SERVICES.AMAZON_BASE}${encoded} ${formatLabel}`,
  };
}

/**
 * Generate streaming/search URLs for a movie.
 *
 * @param {string} title - Movie title
 * @param {string} year - Release year
 * @returns {object} Streaming URLs
 */
function generateMovieStreamingUrls(title, year) {
  const encoded = encodeURIComponent(`${title} ${year || ''} movie`);

  return {
    spotify: null, // Spotify doesn't do movie search
    appleMusic: null, // Apple Music doesn't do movie search
    amazon: `${STREAMING_SERVICES.AMAZON_BASE}${encoded}`,
  };
}

// ─── Full Scan Pipeline ────────────────────────────────────────────

/**
 * Execute the complete scan pipeline:
 *   Camera → Gemini AI → Database → Streaming Links
 *
 * @param {object} options
 * @param {object} options.cameraRef - CameraView ref for capture
 * @param {string} options.aiPrompt - Optional custom Gemini system prompt
 * @param {boolean} options.enrichDetails - Whether to fetch full metadata (slower)
 * @returns {Promise<ScanResult>}
 *
 * @typedef {object} ScanResult
 * @property {boolean} success
 * @property {object|null} aiResult - { title, artist, format, error, rawText }
 * @property {object|null} dbResult - { source, results, enriched }
 * @property {object|null} streamingUrls - { spotify, appleMusic, amazon }
 * @property {object} timing - { captureMs, aiMs, dbMs, totalMs }
 * @property {string|null} error
 */
export async function scan(options = {}) {
  const { cameraRef, aiPrompt, enrichDetails } = options;
  const totalStart = Date.now();

  const timing = {
    captureMs: 0,
    aiMs: 0,
    dbMs: 0,
    totalMs: 0,
  };

  // ── Step 1: Validate API keys ──────────────────────────────────
  const geminiConfigured = await isApiKeyConfigured();
  if (!geminiConfigured) {
    return {
      success: false,
      aiResult: null,
      dbResult: null,
      streamingUrls: null,
      timing,
      error: 'Gemini API key not configured. Run setup-keys.js to set it up.',
    };
  }

  // ── Step 2: Capture frame ──────────────────────────────────────
  startLoading();
  const captureStart = Date.now();

  let captureResult;
  try {
    captureResult = await captureFrame(cameraRef);
  } catch (err) {
    stopLoading();
    return {
      success: false,
      aiResult: null,
      dbResult: null,
      streamingUrls: null,
      timing,
      error: `Camera capture failed: ${err.message}`,
    };
  }

  timing.captureMs = Date.now() - captureStart;

  // ── Step 3: AI Vision Analysis ─────────────────────────────────
  const aiStart = Date.now();

  let aiResponse;
  try {
    aiResponse = await analyzeMedia(captureResult.base64, {
      systemPrompt: aiPrompt,
    });
  } catch (err) {
    stopLoading();
    return {
      success: false,
      aiResult: null,
      dbResult: null,
      streamingUrls: null,
      timing,
      error: `AI analysis failed: ${err.message}`,
    };
  }

  timing.aiMs = Date.now() - aiStart;

  // Check if AI recognized media
  if (!aiResponse.success) {
    stopLoading();
    return {
      success: false,
      aiResult: aiResponse.result,
      dbResult: null,
      streamingUrls: null,
      timing,
      error: aiResponse.error || 'Media not recognized',
    };
  }

  const { title, artist, format } = aiResponse.result;

  // ── Step 4: Database Lookup ────────────────────────────────────
  const dbStart = Date.now();
  let dbResult = null;
  let streamingUrls = null;

  try {
    if (isMusicFormat(format)) {
      // ── Music route: Discogs ───────────────────────────────────
      const albumData = await searchAlbum(title, artist);

      if (albumData.success && albumData.results.length > 0) {
        const topAlbum = albumData.results[0];

        dbResult = {
          source: 'discogs',
          topResult: topAlbum,
          allResults: albumData.results,
          pagination: albumData.pagination,
        };

        // Generate streaming links for music
        streamingUrls = generateMusicStreamingUrls(
          topAlbum.title,
          topAlbum.artist,
          topAlbum.format
        );
      } else {
        dbResult = {
          source: 'discogs',
          topResult: null,
          allResults: [],
          pagination: null,
          note: 'No matching album found in Discogs database',
        };
      }
    } else if (isMovieFormat(format)) {
      // ── Movie route: TMDB ──────────────────────────────────────
      let movieData;

      if (enrichDetails) {
        movieData = await searchAndEnrich(title, format);
      } else {
        const searchResult = await searchMedia(title, format);
        movieData = {
          success: searchResult.success,
          enriched: searchResult.results?.[0] || null,
          error: searchResult.error,
        };
      }

      if (movieData.success && movieData.enriched) {
        dbResult = {
          source: 'tmdb',
          topResult: movieData.enriched,
          note: null,
        };

        // Generate streaming links for movies
        streamingUrls = generateMovieStreamingUrls(
          movieData.enriched.title,
          movieData.enriched.year
        );
      } else {
        dbResult = {
          source: 'tmdb',
          topResult: null,
          note: 'No matching title found in TMDB database',
        };
      }
    } else {
      // Unrecognized format
      dbResult = {
        source: null,
        topResult: null,
        note: `Unrecognized format: ${format}`,
      };
    }
  } catch (err) {
    // Database lookup failed — still return what we have
    dbResult = {
      source: null,
      topResult: null,
      error: `Database lookup failed: ${err.message}`,
    };
  }

  timing.dbMs = Date.now() - dbStart;
  timing.totalMs = Date.now() - totalStart;

  stopLoading();

  return {
    success: true,
    aiResult: aiResponse.result,
    dbResult,
    streamingUrls,
    timing,
    error: null,
  };
}

// ─── Convenience: AI-only (no camera) ──────────────────────────────

/**
 * Analyze an already-captured base64 image without the full pipeline.
 *
 * @param {string} base64Image - Base64 JPEG
 * @param {object} options
 * @returns {Promise<{success: boolean, result: object|null, error: string|null}>}
 */
export async function analyzeImage(base64Image, options = {}) {
  try {
    const result = await analyzeMedia(base64Image, options);
    return {
      success: result.success,
      result: result.result,
      error: result.error,
    };
  } catch (err) {
    return {
      success: false,
      result: null,
      error: err.message || 'Analysis failed',
    };
  }
}

// ─── Re-export for convenience ─────────────────────────────────────

export { searchMedia } from './tmdb.js';
