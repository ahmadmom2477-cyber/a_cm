# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Am Cinema App

**Am Cinema** is a dark, cinematic movie streaming discovery web application.

### Features
- Search for any movie, TV show, or episode by name (powered by OMDB API)
- Browse trending movies and TV series on the home page
- Watch content via embedded Vidsrc player with 4 switchable sources (Source 1–4)
- Season/episode selection for TV series
- Custom subtitle file upload (.srt support)
- Ad blocking via Service Worker (blocks 80+ ad/tracker domains)
- Download panel: quality-based torrent/magnet links per title
  - TV series: fetches torrent links from EZTV with episode-specific filtering
  - Movies: fetches from YTS with graceful fallback "Browse on YTS" link

### Architecture
- **Frontend**: React + Vite at `artifacts/am-cinema/` (served at `/`)
- **Backend**: Express 5 API server at `artifacts/api-server/` (served at `/api`)
- **API routes**:
  - `GET /api/search?q=...` — search movies/shows via OMDB
  - `GET /api/media/:imdbId` — get detailed info for a specific title
  - `GET /api/trending/movies` — popular movies list
  - `GET /api/trending/series` — popular TV series list
  - `GET /api/downloads/:imdbId?type=&season=&episode=` — download links via YTS/EZTV
  - `GET /api/proxy?url=...` — proxy vidsrc URLs (legacy, kept for future use)
- **Ad blocking**: `public/adblock-sw.js` Service Worker registered in `main.tsx`

### Video Sources
- Source 1: `vidsrcme.ru` (vidsrc.me CDN)
- Source 2: `vidsrc.to`
- Source 3: `vsembed.ru`
- Source 4: `2embed.cc`

### Download Sources
- **Movies**: YTS API (`yts.mx` and mirrors). Server-blocked in Replit dev; fallback browse link shown. Works in production deployment.
- **TV Series**: EZTV API (`eztvx.to/api/get-torrents?imdb_id=`). Returns magnet links with quality/size/seeds. Filters by season+episode when available; falls back to show-level results.

### External Services
- **OMDB API** (`https://www.omdbapi.com`) — movie search and details. Uses `OMDB_API_KEY` env var (falls back to "trilogy").
- **Vidsrc** — video embedding for streaming content
- **YTS** (`yts.mx`) — movie torrent download links
- **EZTV** (`eztvx.to`) — TV series torrent download links

### Environment Variables
- `OMDB_API_KEY` (optional) — OMDB API key for higher rate limits
