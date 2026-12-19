/**
 * SYS.SCAN — Discogs API Service
 *
 * Provides:
 *  - Market price lookup via Discogs API
 *  - Media release search
 *  - Collection valuation support
 */

import { DISCOGS_CONFIG } from '../config/api.config';

/**
 * Search Discogs for a release by title/artist.
 * Returns the first matching release with current market price.
 */
export async function searchDiscogsRelease(
  title,
  artist,
  consumerKey,
  consumerSecret
) {
  const url = `${DISCOGS_CONFIG.API_BASE}/database/search?q=${encodeURIComponent(title + ' ' + artist)}&type=release&per_page=1`;

  const headers = {
    'User-Agent': DISCOGS_CONFIG.USER_AGENT,
  };

  if (consumerKey) {
    headers['Authorization'] = `Discogs oauth_consumer_key="${consumerKey}"`;
  }

  try {
    const res = await fetch(url, { headers });
    if (!res.ok) return null;

    const data = await res.json();
    if (!data.results || data.results.length === 0) return null;

    const release = data.results[0];
    return {
      id: release.id,
      title: release.title,
      artist: release.artists?.[0]?.name || artist,
      year: release.year,
      format: release.format?.[0] || '',
      label: release.label?.[0]?.name || '',
      thumb: release.thumb,
      image: release.cover_image,
      marketPrice: null, // will be fetched separately
    };
  } catch (err) {
    console.warn('[Discogs] Search failed:', err);
    return null;
  }
}

/**
 * Get detailed release info including market price.
 * Requires OAuth consumer credentials for full data.
 */
export async function getDiscogsRelease(
  discogsId,
  consumerKey,
  consumerSecret
) {
  const url = `${DISCOGS_CONFIG.API_BASE}/masters/${discogsId}`;

  const headers = {
    'User-Agent': DISCOGS_CONFIG.USER_AGENT,
  };

  if (consumerKey) {
    headers['Authorization'] = `Discogs oauth_consumer_key="${consumerKey}"`;
  }

  try {
    const res = await fetch(url, { headers });
    if (!res.ok) return null;

    const data = await res.json();

    // Fetch market price
    let marketPrice = null;
    try {
      const priceUrl = `${DISCOGS_CONFIG.API_BASE}/marketplace/search?query=release_id:${discogsId}&sort=price_asc&sort_order=asc&format=any`;
      const priceRes = await fetch(priceUrl, { headers });
      if (priceRes.ok) {
        const priceData = await priceRes.json();
        if (priceData.results && priceData.results.length > 0) {
          marketPrice = priceData.results[0].price?.value
            ? priceData.results[0].price.value / 100
            : null;
        }
      }
    } catch {
      // Market price fetch optional
    }

    return {
      id: data.id,
      title: data.title,
      year: data.year,
      formats: data.formats?.map((f) => f.name) || [],
      labels: data.labels?.map((l) => l.name) || [],
      genres: data.genres || [],
      images: data.images || [],
      thumb: data.thumb,
      image: data.cover_image,
      description: data.description || '',
      marketPrice,
      lowestPrice: data.lowest_sale_price
        ? data.lowest_sale_price / 100
        : null,
      ratingAvg: data.rating_avg || 0,
      ratingCount: data.num_for_sale || 0,
    };
  } catch (err) {
    console.warn('[Discogs] Release fetch failed:', err);
    return null;
  }
}

/**
 * Get image URL from Discogs image hash.
 */
export function getDiscogsImageUrl(imageHash, size = '300x300') {
  if (!imageHash) return '';
  return `${DISCOGS_CONFIG.IMAGE_BASE}/${imageHash}-${size}.jpg`;
}

/**
 * Fetch Discogs market price for a specific release ID.
 */
export async function getMarketPrice(
  discogsId,
  consumerKey
) {
  if (!discogsId) return null;

  try {
    const url = `${DISCOGS_CONFIG.API_BASE}/marketplace/search?query=release_id:${discogsId}&sort=price_asc&sort_order=asc&format=any`;
    const headers = { 'User-Agent': DISCOGS_CONFIG.USER_AGENT };
    if (consumerKey) {
      headers['Authorization'] = `Discogs oauth_consumer_key="${consumerKey}"`;
    }

    const res = await fetch(url, { headers });
    if (!res.ok) return null;

    const data = await res.json();
    if (data.results && data.results.length > 0) {
      const priceVal = data.results[0].price?.value;
      return priceVal ? priceVal / 100 : null;
    }
  } catch (err) {
    console.warn('[Discogs] Market price failed:', err);
  }

  return null;
}

export default {
  searchDiscogsRelease,
  getDiscogsRelease,
  getDiscogsImageUrl,
  getMarketPrice,
};
