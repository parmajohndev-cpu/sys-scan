/**
 * SYS.SCAN — Discogs API Module
 *
 * Searches the Discogs database for album metadata.
 *
 * Note: Discogs does not require an API key for basic search (public endpoint).
 * OAuth consumer keys (stored in SecureStore) are used for authenticated
 * requests and higher rate limits.
 *
 * Dependencies: expo-secure-store
 */

import { STORAGE_KEYS, DISCOGS_CONFIG } from '../config/api.config';
import * as SecureStore from 'expo-secure-store';

// ─── Auth Helpers ──────────────────────────────────────────────────

/**
 * Get Discogs OAuth consumer key (optional — public search works without it).
 */
async function getDiscogsKey() {
  return (await SecureStore.getItemAsync(STORAGE_KEYS.DISCOGS_CONSUMER_KEY)) || '';
}

// ─── Authentication (optional for search) ──────────────────────────

/**
 * Build OAuth 1.0a Authorization header for Discogs API.
 * Only needed for authenticated routes; search works with just User-Agent.
 *
 * @param {string} method - HTTP method
 * @param {string} url - Request URL
 * @param {string} token - OAuth access token
 * @param {string} tokenSecret - OAuth access token secret
 * @returns {string} Authorization header value
 */
export function buildDiscogsAuthHeader(method, url, token, tokenSecret) {
  // Discogs supports OAuth 1.0a. For simplicity, we use the public
  // endpoint which doesn't require auth for basic search.
  // This function is provided for future authenticated use.
  return '';
}

// ─── Search Album ──────────────────────────────────────────────────

/**
 * Search Discogs for an album by title and artist.
 *
 * @param {string} title - Album title
 * @param {string} artist - Artist name
 * @param {number} page - Discogs page number (default 1)
 * @param {number} perPage - Results per page (default 10)
 * @returns {Promise<{success: boolean, results: Array, error: string | null}>}
 *   Each result: { title, artist, year, label, genre, rating, coverArtUrl, discogsId }
 */
export async function searchAlbum(title, artist, page = 1, perPage = 10) {
  const maxRetries = 2;
  const retryDelay = 1000;

  // Build query
  const query = encodeURIComponent(`${title} ${artist}`);
  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const url = `${DISCOGS_CONFIG.API_BASE}/database/search?q=${query}&type=release&page=${page}&per_page=${perPage}&token=`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15_000);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': DISCOGS_CONFIG.USER_AGENT,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        lastError = `Discogs API error ${response.status}`;
        if (attempt < maxRetries && (response.status === 429 || response.status >= 500)) {
          await new Promise((r) => setTimeout(r, retryDelay * (attempt + 1)));
          continue;
        }
        throw new Error(lastError);
      }

      const data = await response.json();

      // Map Discogs results to our schema
      const results = (data.results || [])
        .filter((item) => item.type === 'release')
        .slice(0, perPage)
        .map((item) => ({
          title: item.title || '',
          artist: item.artists?.[0]?.name || item.artist || '',
          year: item.year || null,
          label: item.labels?.[0]?.name || null,
          genre: (item.genres || []).join(', ') || null,
          rating: item.average_rating ? parseFloat(item.average_rating) : null,
          coverArtUrl: item.image_uri || null,
          discogsId: item.id,
          // Extra metadata
          format: (item.formats || [])
            .map((f) => f.name)
            .join(', '),
          url: item.uri || null,
        }));

      return {
        success: true,
        results,
        pagination: data.pagination
          ? {
              page: data.pagination.page,
              totalPages: data.pagination.pages,
              totalResults: data.pagination.total_results,
            }
          : null,
        error: null,
      };
    } catch (err) {
      lastError = err.message || String(err);

      if (attempt < maxRetries && (err.name === 'AbortError' || lastError.includes('5'))) {
        await new Promise((r) => setTimeout(r, retryDelay * (attempt + 1)));
        continue;
      }

      throw err;
    }
  }

  return {
    success: false,
    results: [],
    error: lastError || 'All retries exhausted',
  };
}

// ─── Get Album Detail ──────────────────────────────────────────────

/**
 * Fetch full album details by Discogs ID.
 *
 * @param {number|string} discogsId - Discogs release ID
 * @returns {Promise<{success: boolean, album: object | null, error: string | null}>}
 */
export async function getAlbumDetail(discogsId) {
  const maxRetries = 2;
  const retryDelay = 1000;
  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const url = `${DISCOGS_CONFIG.API_BASE}/masters/${discogsId}`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15_000);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': DISCOGS_CONFIG.USER_AGENT,
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        lastError = `Discogs API error ${response.status}`;
        if (attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, retryDelay * (attempt + 1)));
          continue;
        }
        throw new Error(lastError);
      }

      const data = await response.json();

      return {
        success: true,
        album: {
          title: data.title || '',
          artist: data.artists?.[0]?.name || '',
          year: data.year || null,
          label: data.labels?.[0]?.name || null,
          genre: (data.genres || []).join(', ') || null,
          style: (data.styles || []).join(', ') || null,
          rating: data.average_rating ? parseFloat(data.average_rating) : null,
          coverArtUrl: data.images?.[0]?.resource_url || null,
          discogsId: data.id,
          tracklist: data.tracklist?.map((t) => ({
            title: t.title || '',
            duration: t.duration || null,
          })) || null,
          url: data.uri || null,
        },
        error: null,
      };
    } catch (err) {
      lastError = err.message || String(err);
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, retryDelay * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }

  return {
    success: false,
    album: null,
    error: lastError || 'All retries exhausted',
  };
}
