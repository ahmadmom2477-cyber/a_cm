import { Router } from "express";
import { GetDownloadLinksParams, GetDownloadLinksQueryParams } from "@workspace/api-zod";

const router = Router();

const YTS_TRACKERS = [
  "udp://open.demonii.com:1337/announce",
  "udp://tracker.openbittorrent.com:80",
  "udp://tracker.coppersurfer.tk:6969",
  "udp://glotorrents.pw:6969/announce",
  "udp://tracker.opentrackr.org:1337/announce",
  "udp://torrent.gresille.org:80/announce",
  "udp://p4p.arenabg.com:1337",
  "udp://tracker.leechers-paradise.org:6969",
].map(encodeURIComponent).join("&tr=");

function buildMagnet(hash: string, title: string): string {
  return `magnet:?xt=urn:btih:${hash}&dn=${encodeURIComponent(title)}&tr=${YTS_TRACKERS}`;
}

function formatBytes(bytes: number): string {
  if (!bytes) return "Unknown";
  const gb = bytes / (1024 ** 3);
  if (gb >= 1) return `${gb.toFixed(2)} GB`;
  const mb = bytes / (1024 ** 2);
  return `${mb.toFixed(0)} MB`;
}

interface YtsTorrent {
  quality: string;
  type: string;
  url: string;
  hash: string;
  size_bytes: number;
  seeds: number;
  peers: number;
}

interface EztvTorrent {
  filename: string;
  magnet_url: string;
  size_bytes: number;
  seeds: number;
  peers: number;
  season: string;
  episode: string;
}

const YTS_MIRRORS = [
  "https://yts.mx",
  "https://yts.pm",
  "https://yts.torrent.wtf",
  "https://api.yts.nz",
];

async function fetchYts(imdbId: string, title: string) {
  for (const mirror of YTS_MIRRORS) {
    try {
      const resp = await fetch(`${mirror}/api/v2/movie_details.json?imdb_id=${imdbId}`, {
        signal: AbortSignal.timeout(8000),
        headers: { "User-Agent": "Mozilla/5.0" },
      });
      if (!resp.ok) continue;
      const json = await resp.json() as { data?: { movie?: { torrents?: YtsTorrent[] } } };
      const torrents = json?.data?.movie?.torrents;
      if (!torrents?.length) continue;
      return torrents.map((t) => ({
        quality: t.quality,
        type: t.type,
        size: formatBytes(t.size_bytes),
        magnet: buildMagnet(t.hash, title),
        torrentUrl: t.url,
        seeds: t.seeds,
        peers: t.peers,
      }));
    } catch {
      // try next mirror
    }
  }
  return null;
}

function torrentQuality(filename: string): string {
  const m = filename.match(/\b(2160p|4k|1080p|720p|480p|360p)\b/i);
  if (!m) return "SD";
  return m[1].replace(/^4k$/i, "2160p").toLowerCase();
}

async function fetchEztv(numericImdbId: string, season?: string, episode?: string) {
  try {
    // Fetch up to 100 results to cover most episodes
    const url = `https://eztvx.to/api/get-torrents?imdb_id=${numericImdbId}&limit=100`;
    const resp = await fetch(url, {
      signal: AbortSignal.timeout(10000),
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (!resp.ok) return null;

    const json = await resp.json() as { torrents?: EztvTorrent[] };
    const all = json?.torrents ?? [];
    if (!all.length) return null;

    const toLink = (t: EztvTorrent) => ({
      quality: torrentQuality(t.filename),
      type: "hdtv",
      size: formatBytes(t.size_bytes),
      magnet: t.magnet_url,
      torrentUrl: null as null,
      seeds: t.seeds,
      peers: t.peers,
    });

    // Try to find episode-specific torrents first
    if (season && episode) {
      const episodeTorrents = all.filter(
        (t) => String(t.season) === String(season) && String(t.episode) === String(episode)
      );
      if (episodeTorrents.length > 0) {
        return episodeTorrents.map(toLink);
      }
    }

    // Fallback: return best quality torrents for the whole show (deduplicated by quality)
    // This still gives usable download options
    const seasonTorrents = season
      ? all.filter((t) => String(t.season) === String(season))
      : all;
    const pool = seasonTorrents.length > 0 ? seasonTorrents : all;
    return pool.map(toLink);
  } catch {
    return null;
  }
}

router.get("/downloads/:imdbId", async (req, res) => {
  const paramsResult = GetDownloadLinksParams.safeParse(req.params);
  const queryResult = GetDownloadLinksQueryParams.safeParse(req.query);

  if (!paramsResult.success) {
    res.status(400).json({ error: "invalid_params", message: "Invalid IMDB ID" });
    return;
  }

  const { imdbId } = paramsResult.data;
  const { type, season, episode } = queryResult.success ? queryResult.data : {};

  // Numeric IMDB ID (strip "tt" prefix) needed for EZTV
  const numericId = imdbId.replace(/^tt/, "");
  // Keep full "tt" prefixed for YTS

  const isSeries = type === "series";

  if (isSeries) {
    // TV series: use EZTV
    const links = await fetchEztv(numericId, season, episode);
    if (links && links.length > 0) {
      // Deduplicate by quality, prefer higher seeds
      const seen = new Map<string, typeof links[number]>();
      for (const l of links) {
        const key = l.quality.toLowerCase();
        const existing = seen.get(key);
        if (!existing || (l.seeds ?? 0) > (existing.seeds ?? 0)) {
          seen.set(key, l);
        }
      }

      const deduped = Array.from(seen.values()).sort((a, b) => {
        const order = ["2160p", "1080p", "720p", "480p", "360p", "sd"];
        return order.indexOf(a.quality.toLowerCase()) - order.indexOf(b.quality.toLowerCase());
      });

      res.json({
        links: deduped,
        available: true,
        source: "eztv",
        browseUrl: `https://eztvx.to/search/${numericId}`,
      });
    } else {
      res.json({
        links: [],
        available: false,
        source: "eztv",
        browseUrl: `https://eztvx.to/search/${numericId}`,
      });
    }
    return;
  }

  // Movie: try YTS
  // Get a title from the media details cache (pass as query param or leave blank)
  const titleParam = (req.query["title"] as string | undefined) ?? "";
  const links = await fetchYts(imdbId, titleParam || imdbId);

  if (links && links.length > 0) {
    res.json({
      links,
      available: true,
      source: "yts",
      browseUrl: `https://yts.mx/movies/${imdbId}`,
    });
  } else {
    // YTS blocked from server — send empty with browse URL so browser can access it
    res.json({
      links: [],
      available: false,
      source: "yts",
      browseUrl: `https://yts.mx/browse-movies?query_term=${imdbId}`,
    });
  }
});

export default router;
