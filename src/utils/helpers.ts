/**
 * SYS.SCAN Utility Helpers
 * Discogs / TMDB data mapping, format constants, IDs
 */

import theme, { COLORS } from '../styles/moog-theme';

// ── Format Constants ──────────────────────────────────────────

export const FORMATS = [
  { key: 'vinyl-lp', label: 'LP', desc: '12" Vinyl' },
  { key: 'vinyl-sp', label: 'SP', desc: '7" Vinyl' },
  { key: 'vinyl-maxi', label: 'MAXI', desc: '12" Maxi-Single' },
  { key: 'cd', label: 'CD', desc: 'Compact Disc' },
  { key: 'cassette', label: 'CAS', desc: 'Cassette Tape' },
  { key: 'digital', label: 'DIG', desc: 'Digital / Streaming' },
];

export type FormatKey = (typeof FORMATS)[number]['key'];

const formatOrder: FormatKey[] = FORMATS.map((f) => f.key);

export function getNextFormat(current: FormatKey): FormatKey {
  const idx = formatOrder.indexOf(current);
  return formatOrder[(idx + 1) % formatOrder.length];
}

export function getFormatLabel(key: FormatKey): string {
  return FORMATS.find((f) => f.key === key)?.label ?? key;
}

// ── Scanned Item Types ────────────────────────────────────────

export interface MediaItem {
  id: string;
  title: string;
  artist: string;
  year?: number;
  coverUrl?: string;
  format: FormatKey;
  source: 'discogs' | 'tmdb' | 'unknown';
  discogsId?: number;
  tmdbId?: number;
  matchScore: number; // 0-100
  metadata?: Record<string, unknown>;
}

export type MatchSource = 'discogs' | 'tmdb' | 'unknown';

// ── Discogs API Helpers ───────────────────────────────────────

const DISCOGS_TOKEN = ''; // Set via environment / Gemini lookup
const DISCOGS_BASE = 'https://api.discogs.com';

export async function searchDiscogs(query: string, format?: FormatKey) {
  if (!DISCOGS_TOKEN) return null;

  const params = new URLSearchParams({
    q: query,
    type: format === 'digital' ? 'digital' : 'release',
    format: format ?? '',
  });

  try {
    const res = await fetch(`${DISCOGS_BASE}/database/search?${params}`, {
      headers: { Authorization: `Bearer ${DISCOGS_TOKEN}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { results: DiscogsRelease[] };
    if (data.results?.length) {
      return mapDiscogsToMediaItem(data.results[0]);
    }
  } catch {
    // offline / network error
  }
  return null;
}

interface DiscogsRelease {
  id: number;
  title: string;
  year?: number;
  art_url?: string;
  artists: [{ name: string }];
  formats?: [{ name: string }];
}

function mapDiscogsToMediaItem(r: DiscogsRelease): MediaItem {
  const formatMap: Record<string, FormatKey> = {
    'Vinyl LP': 'vinyl-lp',
    'Vinyl': 'vinyl-lp',
    '7inch': 'vinyl-sp',
    'CD': 'cd',
    Cassette: 'cassette',
    'Digital Album': 'digital',
    'Digital Track': 'digital',
  };

  let format: FormatKey = 'digital';
  if (r.formats?.[0]) {
    const f = r.formats[0].name;
    for (const [key, val] of Object.entries(formatMap)) {
      if (f.toLowerCase().includes(key.toLowerCase())) {
        format = val;
        break;
      }
    }
  }

  return {
    id: `discogs-${r.id}`,
    title: r.title,
    artist: r.artists?.[0]?.name ?? 'Unknown',
    year: r.year,
    coverUrl: r.art_url,
    format,
    source: 'discogs',
    discogsId: r.id,
    matchScore: 85,
  };
}

// ── TMDB API Helpers ──────────────────────────────────────────

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_KEY = ''; // Set via environment / Gemini lookup

export async function searchTMDB(query: string) {
  if (!TMDB_KEY) return null;

  const params = new URLSearchParams({
    query,
    include_adult: 'false',
  });

  try {
    const res = await fetch(
      `${TMDB_BASE}/search/multi?${params}&api_key=${TMDB_KEY}`,
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { results: TMDBResult[] };
    if (data.results?.length) {
      const movie = data.results.find(
        (r) => r.media_type === 'movie' || r.media_type === 'tv',
      );
      if (movie) {
        return mapTMDBToMediaItem(movie);
      }
    }
  } catch {
    // offline
  }
  return null;
}

interface TMDBResult {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  poster_path?: string;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
}

function mapTMDBToMediaItem(r: TMDBResult): MediaItem {
  const title = r.title ?? r.name ?? 'Unknown';
  const year = (r.release_date ?? r.first_air_date ?? '')?.slice(0, 4);

  return {
    id: `tmdb-${r.id}`,
    title,
    artist: 'N/A', // TMDB needs separate cast query
    year: year ? parseInt(year, 10) : undefined,
    coverUrl: r.poster_path
      ? `https://image.tmdb.org/t/p/w500${r.poster_path}`
      : undefined,
    format: 'digital',
    source: 'tmdb',
    tmdbId: r.id,
    matchScore: 70,
  };
}

// ── Barcode / ID Helpers ──────────────────────────────────────

export function generateScanId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `SCAN-${ts}${rand}`.toUpperCase();
}

export function parseBarcode(barcode: string): {
  ean: string;
  checksum: string;
  checkDigit: string;
} {
  const cleaned = barcode.replace(/[- ]/g, '');
  return {
    ean: cleaned.slice(0, -1),
    checksum: cleaned.slice(-1),
    checkDigit: cleaned.slice(-1),
  };
}

// ── Mock Data (for dev / offline) ─────────────────────────────

export function getMockItems(count: number = 12): MediaItem[] {
  const artists = [
    'Kraftwerk',
    'Depeche Mode',
    'Daft Punk',
    'Aphex Twin',
    'Brian Eno',
    'Jean-Michel Jarre',
    'Tangerine Dream',
    'Vangelis',
    'Gas',
    'Steve Reich',
    'Pharoah Sanders',
    'Alice Coltrane',
  ];
  const titles = [
    'Trans-Europe Express',
    'Music Non-Stop',
    'Random Access Memories',
    'Selected Ambient Works',
    'Music for Airports',
    'Oxygène',
    'Phaedra',
    'Blade Runner Score',
    'Pushim',
    'Drum Theory',
    'A Coltrane Prayer',
    'Journey in Saffron',
  ];
  const formats: FormatKey[] = [
    'vinyl-lp',
    'vinyl-lp',
    'cd',
    'cd',
    'cassette',
    'vinyl-sp',
    'vinyl-lp',
    'cd',
    'cassette',
    'cd',
    'vinyl-lp',
    'vinyl-lp',
  ];

  return Array.from({ length: count }, (_, i) => ({
    id: `mock-${i + 1}`,
    title: titles[i % titles.length],
    artist: artists[i % artists.length],
    year: 1975 + (i * 3) % 50,
    format: formats[i % formats.length],
    source: 'discogs',
    matchScore: 60 + Math.floor(Math.random() * 40),
  }));
}

// ── Hex helpers ───────────────────────────────────────────────

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
}

export function dimColor(hex: string, factor: number = 0.5): string {
  const rgb = hexToRgb(hex);
  return `rgba(${Math.round(rgb.r * factor)}, ${Math.round(rgb.g * factor)}, ${Math.round(rgb.b * factor)}, 0.3)`;
}
