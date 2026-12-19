/**
 * SYS.SCAN — SQLite Database Layer
 *
 * Handles:
 *  - Database initialization with FTS5 full-text search
 *  - CRUD operations (create, read, update, delete)
 *  - FTS5-powered natural language search
 *  - Seed data insertion
 */

import * as SQLite from 'expo-sqlite';

const DB_NAME = 'sys_scan.db';

let _db = null;

/**
 * Open or create the database connection.
 * Singleton pattern — reuse same instance.
 */
export async function getDatabase() {
  if (_db) return _db;
  _db = SQLite.openDatabase(DB_NAME);
  return _db;
}

// ─── Schema ────────────────────────────────────────────────────────────

const CREATE_SCANS_TABLE = `
  CREATE TABLE IF NOT EXISTS scans (
    id            TEXT PRIMARY KEY DEFAULT (lower(replace(replace(replace(replace(uuid(), '-', ''), ':', ''), '.', ''), ' ', ''))),
    title         TEXT NOT NULL DEFAULT '',
    artist        TEXT NOT NULL DEFAULT '',
    format        TEXT DEFAULT 'Unknown',
    year          INTEGER,
    label         TEXT DEFAULT '',
    genre         TEXT DEFAULT '',
    rating        INTEGER DEFAULT 0,
    coverArtUrl   TEXT DEFAULT '',
    discogsId     TEXT DEFAULT '',
    tmdbId        TEXT DEFAULT '',
    streamingSpotify  TEXT DEFAULT '',
    streamingApple    TEXT DEFAULT '',
    affiliateAmazon   TEXT DEFAULT '',
    notes         TEXT DEFAULT '',
    condition     TEXT DEFAULT '',
    purchasePrice REAL DEFAULT 0,
    barcode       TEXT DEFAULT '',
    catalogNumber TEXT DEFAULT '',
    tags          TEXT DEFAULT '[]',
    scannedAt     TEXT DEFAULT (datetime('now')),
    updatedAt     TEXT DEFAULT (datetime('now')),
    synced        INTEGER DEFAULT 0
  );
`;

const CREATE_SCANS_FTS = `
  CREATE VIRTUAL TABLE IF NOT EXISTS scans_fts USING fts5(
    title, artist, genre, label, tags, condition,
    content='scans',
    content_rowid='rowid',
    tokenize='unicode61 remove_diacritics 2'
  );
`;

// Trigger: keep FTS index in sync with scans table
const FTS_TRIGGERS = `
  CREATE TRIGGER IF NOT EXISTS scans_ai AFTER INSERT ON scans BEGIN
    INSERT INTO scans_fts(rowid, title, artist, genre, label, tags, condition)
    VALUES (new.rowid, new.title, new.artist, new.genre, new.label, new.tags, new.condition);
  END;

  CREATE TRIGGER IF NOT EXISTS scans_ad AFTER DELETE ON scans BEGIN
    INSERT INTO scans_fts(scans_fts, rowid, title, artist, genre, label, tags, condition)
    VALUES ('delete', old.rowid, old.title, old.artist, old.genre, old.label, old.tags, old.condition);
  END;

  CREATE TRIGGER IF NOT EXISTS scans_au AFTER UPDATE ON scans BEGIN
    INSERT INTO scans_fts(scans_fts, rowid, title, artist, genre, label, tags, condition)
    VALUES ('delete', old.rowid, old.title, old.artist, old.genre, old.label, old.tags, old.condition);
    INSERT INTO scans_fts(rowid, title, artist, genre, label, tags, condition)
    VALUES (new.rowid, new.title, new.artist, new.genre, new.label, new.tags, new.condition);
  END;
`;

/**
 * Initialize the database — creates tables + FTS5 virtual table + triggers.
 * Safe to call multiple times (IF NOT EXISTS).
 */
export async function initDatabase() {
  const db = await getDatabase();

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(CREATE_SCANS_TABLE);
        tx.executeSql(CREATE_SCANS_FTS);
        tx.executeSql(FTS_TRIGGERS);
      },
      (err) => reject(err),
      () => resolve()
    );
  });
}

// ─── Seed Data ─────────────────────────────────────────────────────────

const SEED_SCANS = [
  {
    title: 'Kind of Blue',
    artist: 'Miles Davis',
    format: 'Vinyl',
    year: 1959,
    label: 'Columbia',
    genre: 'Jazz',
    rating: 5,
    coverArtUrl: '',
    discogsId: '372931',
    tmdbId: '',
    streamingSpotify: 'https://open.spotify.com/album/1weenlf61n87VJwInMQKfi',
    streamingApple: 'https://music.apple.com/us/album/kind-of-blue/1065973699',
    affiliateAmazon: 'https://www.amazon.com/dp/B002WDFCVK',
    notes: 'Classic modal jazz. Blue note pressing.',
    condition: 'VG+',
    purchasePrice: 45.0,
    tags: JSON.stringify(['jazz', 'classic', 'blue-note']),
    barcode: '074645630524',
    catalogNumber: 'CL 1355',
  },
  {
    title: 'Abbey Road',
    artist: 'The Beatles',
    format: 'Vinyl',
    year: 1969,
    label: 'Apple Records',
    genre: 'Rock',
    rating: 5,
    coverArtUrl: '',
    discogsId: '1742',
    tmdbId: '',
    streamingSpotify: 'https://open.spotify.com/album/0PT5m6MolI7vOyKM05yWtD',
    streamingApple: 'https://music.apple.com/us/album/abbey-road/1441164724',
    affiliateAmazon: 'https://www.amazon.com/dp/B001GZDKU0',
    notes: 'First pressing with "Finished" on side B runout.',
    condition: 'NM',
    purchasePrice: 85.0,
    tags: JSON.stringify(['rock', 'classic', 'beatles']),
    barcode: '094638241223',
    catalogNumber: 'PCS 7088',
  },
  {
    title: 'Random Access Memories',
    artist: 'Daft Punk',
    format: 'Vinyl',
    year: 2013,
    label: 'Columbia',
    genre: 'Electronic',
    rating: 5,
    coverArtUrl: '',
    discogsId: '5733193',
    tmdbId: '',
    streamingSpotify: 'https://open.spotify.com/album/4m2880jivS6kIdXU3MlhPh',
    streamingApple: 'https://music.apple.com/us/album/random-access-memories/674486910',
    affiliateAmazon: 'https://www.amazon.com/dp/B074MWGBQJ',
    notes: 'Gatefold 180g. Excellent sound quality.',
    condition: 'NM',
    purchasePrice: 35.0,
    tags: JSON.stringify(['electronic', 'french-house', 'disco']),
    barcode: '886444444352',
    catalogNumber: '886444444352',
  },
  {
    title: 'The Dark Side of the Moon',
    artist: 'Pink Floyd',
    format: 'Vinyl',
    year: 1973,
    label: 'Harvest',
    genre: 'Progressive Rock',
    rating: 5,
    coverArtUrl: '',
    discogsId: '1719',
    tmdbId: '',
    streamingSpotify: 'https://open.spotify.com/album/4LH4d3cOWNNsVw41Gqt2kv',
    streamingApple: 'https://music.apple.com/us/album/the-dark-side-of-the-moon/1065973930',
    affiliateAmazon: 'https://www.amazon.com/dp/B001BZB6U4',
    notes: 'Pink triangle era. Great dynamics.',
    condition: 'VG',
    purchasePrice: 30.0,
    tags: JSON.stringify(['progressive', 'classic', 'psychedelic']),
    barcode: '094636792729',
    catalogNumber: 'SHVL 804',
  },
  {
    title: 'Blond',
    artist: 'Frank Ocean',
    format: 'Vinyl',
    year: 2016,
    label: 'Hyperdub',
    genre: 'R&B',
    rating: 5,
    coverArtUrl: '',
    discogsId: '8937456',
    tmdbId: '',
    streamingSpotify: 'https://open.spotify.com/album/7rKXqNp3qP8kNp3qP8kNp3',
    streamingApple: 'https://music.apple.com/us/album/blond/1440873068',
    affiliateAmazon: 'https://www.amazon.com/dp/B01FZXM2V2',
    notes: 'Limited edition gatefold. Side C etched.',
    condition: 'NM',
    purchasePrice: 40.0,
    tags: JSON.stringify(['rnb', 'alternative-rnb', 'modern-classic']),
    barcode: '0081227962594',
    catalogNumber: 'HYPER030CD',
  },
  {
    title: '2001: A Space Odyssey',
    artist: 'Stanley Kubrick',
    format: 'Blu-ray',
    year: 1968,
    label: 'MGM',
    genre: 'Sci-Fi',
    rating: 5,
    coverArtUrl: '',
    discogsId: '',
    tmdbId: '62',
    streamingSpotify: '',
    streamingApple: 'https://music.apple.com/us/album/2001-a-space-odyssey/1440873456',
    affiliateAmazon: 'https://www.amazon.com/dp/B075MMRZ23',
    notes: '2K remaster. Criterion Collection.',
    condition: 'NM',
    purchasePrice: 25.0,
    tags: JSON.stringify(['sci-fi', 'classic', 'kubrick']),
    barcode: '012565500427',
    catalogNumber: 'CR 0668',
  },
  {
    title: 'The Shining',
    artist: 'Stanley Kubrick',
    format: 'VHS',
    year: 1980,
    label: 'Warner Home Video',
    genre: 'Horror',
    rating: 4,
    coverArtUrl: '',
    discogsId: '',
    tmdbId: '694',
    streamingSpotify: '',
    streamingApple: 'https://music.apple.com/us/album/the-shining-soundtrack/1440856391',
    affiliateAmazon: 'https://www.amazon.com/dp/B00D03K8XW',
    notes: 'Redd Foxx dubbed version — avoid.',
    condition: 'VG',
    purchasePrice: 5.0,
    tags: JSON.stringify(['horror', 'classic', 'kubrick']),
    barcode: '096570816586',
    catalogNumber: '10245-B',
  },
  {
    title: 'In-R-A-Gid-Whos-Dis',
    artist: 'Devo',
    format: 'Cassette Tape',
    year: 1978,
    label: 'Glenwood',
    genre: 'New Wave',
    rating: 4,
    coverArtUrl: '',
    discogsId: '1089268',
    tmdbId: '',
    streamingSpotify: 'https://open.spotify.com/album/0kXZpJWbMkVnJhKpJWbMkV',
    streamingApple: 'https://music.apple.com/us/album/energy/1440783890',
    affiliateAmazon: 'https://www.amazon.com/dp/B001MPPR7O',
    notes: 'Rare early cassette pressing.',
    condition: 'G',
    purchasePrice: 15.0,
    tags: JSON.stringify(['new-wave', 'punk', 'devo', 'rare']),
    barcode: '',
    catalogNumber: 'GY-51',
  },
  {
    title: 'Goodfellas',
    artist: 'Martin Scorsese',
    format: 'DVD',
    year: 1990,
    label: 'Warner Bros.',
    genre: 'Crime',
    rating: 5,
    coverArtUrl: '',
    discogsId: '',
    tmdbId: '769',
    streamingSpotify: '',
    streamingApple: 'https://music.apple.com/us/album/goodfellas-soundtrack/1440850387',
    affiliateAmazon: 'https://www.amazon.com/dp/B002VWQ0H0',
    notes: '2-Disc Collector\'s Edition.',
    condition: 'NM',
    purchasePrice: 12.0,
    tags: JSON.stringify(['crime', 'scorsese', 'classic']),
    barcode: '012565405260',
    catalogNumber: 'W26454',
  },
  {
    title: 'Thriller',
    artist: 'Michael Jackson',
    format: 'CD',
    year: 1982,
    label: 'Epic',
    genre: 'Pop',
    rating: 5,
    coverArtUrl: '',
    discogsId: '1805167',
    tmdbId: '',
    streamingSpotify: 'https://open.spotify.com/album/2ANVost0y2y52ema1KNaG8',
    streamingApple: 'https://music.apple.com/us/album/thriller-25/1065973804',
    affiliateAmazon: 'https://www.amazon.com/dp/B0013WBIPM',
    notes: 'Original Japanese pressing with obi strip.',
    condition: 'NM',
    purchasePrice: 20.0,
    tags: JSON.stringify(['pop', 'classic', 'mj']),
    barcode: '074643817027',
    catalogNumber: '38KP 54',
  },
  {
    title: 'Blade Runner',
    artist: 'Ridley Scott',
    format: 'Blu-ray',
    year: 1982,
    label: 'Sony Pictures',
    genre: 'Sci-Fi',
    rating: 5,
    coverArtUrl: '',
    discogsId: '',
    tmdbId: '78',
    streamingSpotify: '',
    streamingApple: 'https://music.apple.com/us/album/blade-runner-soundtrack/1440781092',
    affiliateAmazon: 'https://www.amazon.com/dp/B00G0YE6Z6',
    notes: 'Director\'s Cut with Vangelis score. Must own.',
    condition: 'NM',
    purchasePrice: 18.0,
    tags: JSON.stringify(['sci-fi', 'cyberpunk', 'scott']),
    barcode: '078791845251',
    catalogNumber: '1002669',
  },
  {
    title: 'To Pimp a Butterfly',
    artist: 'Kendrick Lamar',
    format: 'Vinyl',
    year: 2015,
    label: 'TDE/Aftermath',
    genre: 'Hip Hop',
    rating: 5,
    coverArtUrl: '',
    discogsId: '7310080',
    tmdbId: '',
    streamingSpotify: 'https://open.spotify.com/album/7ycBtnsMTR0qSObPCWvcSK',
    streamingApple: 'https://music.apple.com/us/album/to-pimp-a-butterfly/977744533',
    affiliateAmazon: 'https://www.amazon.com/dp/B010NBRCM0',
    notes: 'Limited yellow/green swirl vinyl. Essential album.',
    condition: 'NM',
    purchasePrice: 30.0,
    tags: JSON.stringify(['hip-hop', 'jazz-rap', 'modern-classic']),
    barcode: '00602547299472',
    catalogNumber: '00602547',
  },
];

/**
 * Insert seed data if table is empty.
 * Called automatically by initDatabase + seed().
 */
export async function seedData() {
  const db = await getDatabase();

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          'SELECT COUNT(*) as cnt FROM scans',
          [],
          (_, result) => {
            if (result.rows.getItem(0).cnt === 0) {
              SEED_SCANS.forEach((scan) => {
                tx.executeSql(
                  `INSERT INTO scans (
                    id, title, artist, format, year, label, genre, rating,
                    coverArtUrl, discogsId, tmdbId,
                    streamingSpotify, streamingApple, affiliateAmazon,
                    notes, condition, purchasePrice, barcode, catalogNumber, tags
                  ) VALUES (
                    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
                  )`,
                  [
                    scan.id || scan.title.replace(/\s+/g, '-').toLowerCase(),
                    scan.title,
                    scan.artist,
                    scan.format,
                    scan.year,
                    scan.label,
                    scan.genre,
                    scan.rating,
                    scan.coverArtUrl,
                    scan.discogsId,
                    scan.tmdbId,
                    scan.streamingSpotify,
                    scan.streamingApple,
                    scan.affiliateAmazon,
                    scan.notes,
                    scan.condition,
                    scan.purchasePrice,
                    scan.barcode,
                    scan.catalogNumber,
                    scan.tags,
                  ]
                );
              });
            }
            resolve();
          }
        );
      },
      (err) => reject(err),
      () => resolve()
    );
  });
}

// ─── CRUD Operations ───────────────────────────────────────────────────

export const SCAN_FIELDS = [
  'id', 'title', 'artist', 'format', 'year', 'label', 'genre',
  'rating', 'coverArtUrl', 'discogsId', 'tmdbId',
  'streamingSpotify', 'streamingApple', 'affiliateAmazon',
  'notes', 'condition', 'purchasePrice', 'barcode', 'catalogNumber',
  'tags', 'scannedAt', 'updatedAt', 'synced',
];

const INSERT_FIELDS = [
  'title', 'artist', 'format', 'year', 'label', 'genre',
  'rating', 'coverArtUrl', 'discogsId', 'tmdbId',
  'streamingSpotify', 'streamingApple', 'affiliateAmazon',
  'notes', 'condition', 'purchasePrice', 'barcode', 'catalogNumber', 'tags',
];

/**
 * Save a new scan record. Returns the id.
 */
export async function saveScan(data) {
  const db = await getDatabase();
  const id = data.id || crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36);

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          `INSERT INTO scans (${INSERT_FIELDS.join(', ')}, id, scannedAt, updatedAt)
           VALUES (${INSERT_FIELDS.map(() => '?').join(', ')}, ?, datetime('now'), datetime('now'))`,
          [
            data.title || '',
            data.artist || '',
            data.format || 'Unknown',
            data.year || null,
            data.label || '',
            data.genre || '',
            data.rating || 0,
            data.coverArtUrl || '',
            data.discogsId || '',
            data.tmdbId || '',
            data.streamingSpotify || '',
            data.streamingApple || '',
            data.affiliateAmazon || '',
            data.notes || '',
            data.condition || '',
            data.purchasePrice || 0,
            data.barcode || '',
            data.catalogNumber || '',
            data.tags || JSON.stringify([]),
            id,
          ],
          (_, result) => resolve(String(result.insertId)),
          (_, err) => reject(err)
        );
      },
      (err) => reject(err)
    );
  });
}

/**
 * Get a single scan by id.
 */
export async function getScan(id) {
  const db = await getDatabase();

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          `SELECT ${SCAN_FIELDS.join(', ')} FROM scans WHERE id = ?`,
          [id],
          (_, result) => {
            if (result.rows.length === 0) resolve(null);
            else resolve(_formatScan(result.rows.getItem(0)));
          }
        );
      },
      (err) => reject(err)
    );
  });
}

/**
 * Get all scans, with optional sort.
 */
export async function getAllScans(sort = {}) {
  const db = await getDatabase();
  const { sortBy = 'title', sortOrder = 'ASC' } = sort;

  const validSorts = ['title', 'artist', 'year', 'rating', 'scannedAt', 'purchasePrice'];
  const field = validSorts.includes(sortBy) ? sortBy : 'title';
  const order = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          `SELECT ${SCAN_FIELDS.join(', ')} FROM scans ORDER BY ${field} ${order}`,
          [],
          (_, result) => {
            const scans = [];
            for (let i = 0; i < result.rows.length; i++) {
              scans.push(_formatScan(result.rows.getItem(i)));
            }
            resolve(scans);
          }
        );
      },
      (err) => reject(err)
    );
  });
}

/**
 * Full-text search using FTS5 — supports natural language queries.
 */
export async function searchScans(query) {
  const db = await getDatabase();
  const terms = query.trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];

  // Build FTS5 match clause from query terms
  const matchParts = terms.map((t) => `${t}*`);
  const matchExpr = matchParts.join(' OR ');

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          `SELECT s.*, rank FROM scans_fts
           JOIN scans s ON s.rowid = scans_fts.rowid
           JOIN scans_fts ON scans_fts MATCH ?
           ORDER BY rank ASC`,
          [matchExpr],
          (_, result) => {
            const scans = [];
            for (let i = 0; i < result.rows.length; i++) {
              scans.push(_formatScan(result.rows.getItem(i)));
            }
            resolve(scans);
          }
        );
      },
      (err) => reject(err)
    );
  });
}

/**
 * Delete a scan by id.
 */
export async function deleteScan(id) {
  const db = await getDatabase();

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          'DELETE FROM scans WHERE id = ?',
          [id],
          (_, result) => resolve(result.rowsAffected > 0)
        );
      },
      (err) => reject(err)
    );
  });
}

/**
 * Update an existing scan by id.
 */
export async function updateScan(id, data) {
  const db = await getDatabase();

  const updatableFields = INSERT_FIELDS.filter((f) => !(f in { id: 1 }));
  const setClauses = updatableFields.map((f) => `${f} = ?`).join(', ');

  const values = updatableFields.map((f) => data[f] !== undefined ? data[f] : '');
  values.push(id);

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          `UPDATE scans SET ${setClauses}, updatedAt = datetime('now') WHERE id = ?`,
          values,
          (_, result) => resolve(result.rowsAffected > 0)
        );
      },
      (err) => reject(err)
    );
  });
}

/**
 * Delete all scans (for testing/reset).
 */
export async function clearAllScans() {
  const db = await getDatabase();

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql('DELETE FROM scans_fts');
        tx.executeSql('DELETE FROM scans', [], (_, r) => resolve(r.rowsAffected > 0));
      },
      (err) => reject(err)
    );
  });
}

/**
 * Get scan statistics (collection overview).
 */
export async function getCollectionStats() {
  const db = await getDatabase();

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          `SELECT
            COUNT(*) as total,
            COUNT(DISTINCT artist) as unique_artists,
            COUNT(DISTINCT format) as unique_formats,
            COUNT(DISTINCT genre) as unique_genres,
            AVG(rating) as avg_rating,
            SUM(purchasePrice) as total_value,
            MIN(year) as earliest_year,
            MAX(year) as latest_year
          FROM scans`,
          [],
          (_, result) => {
            resolve(_formatScan(result.rows.getItem(0)));
          }
        );
      },
      (err) => reject(err)
    );
  });
}

/**
 * Format raw DB row into clean scan object.
 */
function _formatScan(row) {
  const parseTags = (tags) => {
    try {
      return typeof tags === 'string' ? JSON.parse(tags) : tags;
    } catch {
      return [];
    }
  };

  return {
    id: row.id,
    title: row.title || '',
    artist: row.artist || '',
    format: row.format || 'Unknown',
    year: row.year || null,
    label: row.label || '',
    genre: row.genre || '',
    rating: row.rating || 0,
    coverArtUrl: row.coverArtUrl || '',
    discogsId: row.discogsId || '',
    tmdbId: row.tmdbId || '',
    streamingSpotify: row.streamingSpotify || '',
    streamingApple: row.streamingApple || '',
    affiliateAmazon: row.affiliateAmazon || '',
    notes: row.notes || '',
    condition: row.condition || '',
    purchasePrice: Number(row.purchasePrice) || 0,
    barcode: row.barcode || '',
    catalogNumber: row.catalogNumber || '',
    tags: parseTags(row.tags),
    scannedAt: row.scannedAt || '',
    updatedAt: row.updatedAt || '',
    synced: row.synced || 0,
  };
}

// ─── Export Utilities ──────────────────────────────────────────────────

/**
 * Export scans to CSV format.
 */
export async function exportToCSV(scans) {
  const headers = [
    'Title', 'Artist', 'Format', 'Year', 'Label', 'Genre',
    'Rating', 'Condition', 'Purchase Price', 'Barcode',
    'Catalog Number', 'Discogs ID', 'TMDB ID',
    'Spotify', 'Apple Music', 'Amazon', 'Tags', 'Notes', 'Scanned At'
  ];
  const rows = scans.map((s) => [
    `"${String(s.title).replace(/"/g, '""')}"`,
    `"${String(s.artist).replace(/"/g, '""')}"`,
    s.format,
    s.year || '',
    `"${String(s.label).replace(/"/g, '""')}"`,
    s.genre,
    s.rating,
    s.condition,
    s.purchasePrice.toFixed(2),
    s.barcode || '',
    s.catalogNumber || '',
    s.discogsId || '',
    s.tmdbId || '',
    s.streamingSpotify || '',
    s.streamingApple || '',
    s.affiliateAmazon || '',
    `"${(Array.isArray(s.tags) ? s.tags.join('; ') : String(s.tags)).replace(/"/g, '""')}"`,
    `"${String(s.notes).replace(/"/g, '""')}"`,
    s.scannedAt || '',
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

/**
 * Export scans to JSON format.
 */
export async function exportToJSON(scans) {
  return JSON.stringify(scans, null, 2);
}

export default {
  getDatabase,
  initDatabase,
  seedData,
  saveScan,
  getScan,
  getAllScans,
  searchScans,
  deleteScan,
  updateScan,
  clearAllScans,
  getCollectionStats,
  exportToCSV,
  exportToJSON,
  SCAN_FIELDS,
};
