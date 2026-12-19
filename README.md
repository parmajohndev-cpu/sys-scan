# SYS.SCAN — AI Vision + Camera + Media Database Integration

> Physical media archiving via React Native + Expo + Google Gemini + Discogs + TMDB.

## Quick Start

```bash
# 1. Install dependencies
cd /Users/johnpetricciani/SYS.SCAN
npm install

# 2. Set up API keys
npx expo prebuild --clean

# 3. Run on iOS simulator or Android emulator
npx expo start
```

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  Camera     │────▶│  Gemini AI   │────▶│  Database   │
│  Capture    │     │  Vision      │     │  Lookup     │
│  (1024px)   │     │  (identify)  │     │  (route)    │
└─────────────┘     └──────────────┘     └─────────────┘
                                              │
                                   ┌──────────┴──────────┐
                                   ▼                     ▼
                            ┌────────────┐      ┌────────────┐
                            │  Discogs   │      │    TMDB    │
                            │  (music)   │      │  (movies)  │
                            └────────────┘      └────────────┘
                                   │                     │
                                   └──────────┬──────────┘
                                              ▼
                                     ┌────────────────┐
                                     │ Streaming URLs │
                                     │ Spotify/Apple  │
                                     │ /Amazon        │
                                     └────────────────┘
```

## Modules

| File | Purpose |
|------|---------|
| `src/utils/camera.js` | Camera capture, JPEG compression (1024px max), base64 output |
| `src/utils/ai-vision.js` | Google Gemini API call, response parsing, retry logic |
| `src/utils/discogs.js` | Discogs album search & detail retrieval |
| `src/utils/tmdb.js` | TMDB movie search, detail retrieval, enrichment |
| `src/utils/api-router.js` | Full pipeline orchestration (camera → AI → DB → links) |
| `src/config/api.config.js` | API constants, pricing refs, format detection |

## Usage

### Basic Scan (full pipeline)

```javascript
import { scan } from './src/utils/api-router';
import { useRef } from 'react';

const cameraRef = useRef(null);

// On button press:
const result = await scan({ cameraRef, enrichDetails: true });

if (result.success) {
  console.log('Title:', result.aiResult.title);
  console.log('Artist/Director:', result.aiResult.artist);
  console.log('Format:', result.aiResult.format);
  console.log('DB Source:', result.dbResult.source);
  console.log('Top Result:', result.dbResult.topResult);
  console.log('Streaming:', result.streamingUrls);
}
```

### AI-only (no camera)

```javascript
import { analyzeImage } from './src/utils/api-router';

const result = await analyzeImage(base64Image);
// result.success, result.result, result.error
```

### Database lookups (standalone)

```javascript
import { searchAlbum } from './src/utils/discogs';
import { searchAndEnrich } from './src/utils/tmdb';

// Music
const albums = await searchAlbum('Abbey Road', 'The Beatles');
// albums.results → [{ title, artist, year, label, genre, rating, coverArtUrl, discogsId }]

// Movies
const movies = await searchAndEnrich('The Godfather', 'DVD');
// movies.enriched → { title, director, year, genre, rating, posterUrl, tmdbId }
```

## API Key Setup

Keys are stored in `expo-secure-store` (encrypted on-device).

```bash
# Gemini AI
node scripts/setup-keys.js AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXX

# Discogs OAuth (optional — search works without it)
node scripts/setup-keys.js discogs <consumer-key> <consumer-secret>

# TMDB (optional — basic search works without it)
node scripts/setup-keys.js tmdb <api-key>
```

## Pricing

| Service | Rate | Per Scan |
|---------|------|----------|
| Gemini Flash 1.5 | ~$0.075/1M tokens | ~$0.00017 |
| Discogs | Free | — |
| TMDB | Free (unlimited with key) | — |

## Error Handling

All modules implement:
- **Retry logic** (max 2 retries with exponential backoff)
- **Network timeouts** (15s for DB, 30s for AI)
- **Categorized errors** (permission denied, hardware unavailable, etc.)
- **Graceful degradation** (scan continues even if DB lookup fails)

## Security

- API keys stored in `expo-secure-store` (AES-256 encrypted)
- Keys never hardcoded or committed to version control
- All API calls made client-side (no backend proxy needed)
- Gemini uses `gemini-1.5-flash` for cost efficiency
