/**
 * SYS.SCAN — TMDB API Module
 *
 * Searches The Movie Database for movie/TV metadata.
 *
 * Dependencies: expo-secure-store (for optional API key)
 */

import { STORAGE_KEYS, TMDB_CONFIG, isMovieFormat } from '../config/api.config';
import * as SecureStore from 'expo-secure-store';

// ─── Auth Helpers ──────────────────────────────────────────────────

/**
 * Get TMDB API key from SecureStore (optional for basic search).
 */
async function getTmdbApiKey() {
  return (await SecureStore.getItemAsync(STORAGE_KEYS.TMDB_API_KEY)) || '';
}

// ─── Search Media ──────────────────────────────────────────────────

/**
 * Search TMDB for a movie or TV show by title.
 *
 * @param {string} title - Movie/show title
 * @param {string} format - Media format (used to narrow to movies vs TV)
 * @param {number} year - Optional release year for disambiguation
 * @returns {Promise<{success: boolean, results: Array, error: string | null}>}
 *   Each result: { title, director, year, genre, rating, posterUrl, tmdbId }
 */
export async function searchMedia(title, format, year = null) {
  const maxRetries = 2;
  const retryDelay = 1000;

  const apiKey = await getTmdbApiKey();

  // Determine media type based on format
  const includeAdult = false;
  let mediaType = 'movie'; // default

  if (format) {
    if (isMovieFormat(format)) {
      mediaType = 'movie';
    } else {
      // If it's not clearly a movie format, search both
      mediaType = 'multi';
    }
  }

  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const baseUrl = `${TMDB_CONFIG.API_BASE}/search/${mediaType}`;

      const params = new URLSearchParams({
        query: title,
        include_adult: String(includeAdult),
        page: '1',
      });

      // Append API key if available
      if (apiKey) {
        params.set('api_key', apiKey);
      }

      const url = `${baseUrl}?${params.toString()}`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15_000);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        lastError = `TMDB API error ${response.status}`;
        if (attempt < maxRetries && (response.status === 429 || response.status >= 500)) {
          await new Promise((r) => setTimeout(r, retryDelay * (attempt + 1)));
          continue;
        }
        throw new Error(lastError);
      }

      const data = await response.json();

      // Map TMDB results to our schema
      const results = (data.results || [])
        .filter((item) => item.media_type === mediaType || mediaType === 'multi')
        .slice(0, 10)
        .map((item) => ({
          title: item.title || item.name || '',
          director: null, // requires a second call to get crew info
          year: item.release_date
            ? item.release_date.substring(0, 4)
            : item.first_air_date
              ? item.first_air_date.substring(0, 4)
              : null,
          genre: null, // requires a second call to get genres
          rating: item.vote_average ? parseFloat(item.vote_average.toFixed(1)) : null,
          posterUrl: item.poster_path
            ? `${TMDB_CONFIG.IMAGE_BASE}/${TMDB_CONFIG.POSTER_SIZE}${item.poster_path}`
            : null,
          tmdbId: item.id,
          mediaType: item.media_type || mediaType,
          overview: item.overview || null,
          // Extra — will be filled by enrichResult()
          genreNames: null,
          directorName: null,
        }));

      return {
        success: true,
        results,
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

// ─── Enrich Movie Detail ───────────────────────────────────────────

/**
 * Get full movie details including director and genres.
 *
 * @param {number} tmdbId - TMDB movie ID
 * @returns {Promise<{success: boolean, movie: object | null, error: string | null}>}
 */
export async function getMovieDetail(tmdbId) {
  const maxRetries = 2;
  const retryDelay = 1000;

  const apiKey = await getTmdbApiKey();

  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const params = new URLSearchParams({
        append_to_response: 'credits',
      });
      if (apiKey) params.set('api_key', apiKey);

      const url = `${TMDB_CONFIG.API_BASE}/movie/${tmdbId}?${params.toString()}`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15_000);

      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        lastError = `TMDB API error ${response.status}`;
        if (attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, retryDelay * (attempt + 1)));
          continue;
        }
        throw new Error(lastError);
      }

      const data = await response.json();

      // Extract director from credits
      const director = (data.credits?.crew || [])
        .filter((person) => person.job === 'Director')
        .map((person) => person.name)
        .join(', ');

      // Extract genres
      const genreNames = (data.genres || []).map((g) => g.name).join(', ');

      return {
        success: true,
        movie: {
          title: data.title || '',
          director: director || null,
          year: data.release_date
            ? data.release_date.substring(0, 4)
            : null,
          genre: genreNames,
          rating: data.vote_average
            ? parseFloat(data.vote_average.toFixed(1))
            : null,
          posterUrl: data.poster_path
            ? `${TMDB_CONFIG.IMAGE_BASE}/${TMDB_CONFIG.POSTER_SIZE}${data.poster_path}`
            : null,
          tmdbId: data.id,
          overview: data.overview || null,
          runtime: data.runtime || null,
          tagline: data.tagline || null,
          url: `https://www.themoviedb.org/movie/${data.id}`,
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
    movie: null,
    error: lastError || 'All retries exhausted',
  };
}

// ─── Convenience: Search + Enrich ──────────────────────────────────

/**
 * Search and enrich results in one call — gets poster + director + genre for top result.
 *
 * @param {string} title - Movie title
 * @param {string} format - Media format
 * @returns {Promise<{success: boolean, enriched: object | null, error: string | null}>}
 */
export async function searchAndEnrich(title, format) {
  const searchResult = await searchMedia(title, format);

  if (!searchResult.success || searchResult.results.length === 0) {
    return {
      success: searchResult.success,
      enriched: null,
      error: searchResult.error,
    };
  }

  // Enrich the top result (usually the best match)
  const topResult = searchResult.results[0];
  const detailResult = await getMovieDetail(topResult.tmdbId);

  if (detailResult.success && detailResult.movie) {
    return {
      success: true,
      enriched: {
        ...topResult,
        director: detailResult.movie.director,
        genre: detailResult.movie.genre,
        overview: detailResult.movie.overview,
        runtime: detailResult.movie.runtime,
        tagline: detailResult.movie.tagline,
      },
      error: null,
    };
  }

  // Return search result without enrichment if detail fails
  return {
    success: true,
    enriched: topResult,
    error: null,
  };
}
