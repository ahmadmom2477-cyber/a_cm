import { Router } from "express";
import { SearchMediaQueryParams, GetMediaDetailsParams } from "@workspace/api-zod";

const router = Router();

const OMDB_BASE = "https://www.omdbapi.com";

function getOmdbKey(): string {
  return process.env.OMDB_API_KEY || "trilogy";
}

function mapOmdbSearchItem(item: Record<string, string>) {
  return {
    imdbId: item["imdbID"] ?? "",
    title: item["Title"] ?? "",
    year: item["Year"] ?? "",
    type: item["Type"] ?? "movie",
    poster: item["Poster"] !== "N/A" ? item["Poster"] : null,
    rated: null,
    plot: null,
    genre: null,
    imdbRating: null,
    totalSeasons: null,
  };
}

function mapOmdbDetail(d: Record<string, string>) {
  return {
    imdbId: d["imdbID"] ?? "",
    title: d["Title"] ?? "",
    year: d["Year"] ?? "",
    type: d["Type"] ?? "movie",
    poster: d["Poster"] !== "N/A" ? d["Poster"] : null,
    rated: d["Rated"] !== "N/A" ? d["Rated"] : null,
    plot: d["Plot"] !== "N/A" ? d["Plot"] : null,
    genre: d["Genre"] !== "N/A" ? d["Genre"] : null,
    director: d["Director"] !== "N/A" ? d["Director"] : null,
    actors: d["Actors"] !== "N/A" ? d["Actors"] : null,
    imdbRating: d["imdbRating"] !== "N/A" ? d["imdbRating"] : null,
    runtime: d["Runtime"] !== "N/A" ? d["Runtime"] : null,
    totalSeasons: d["totalSeasons"] !== "N/A" ? d["totalSeasons"] : null,
    language: d["Language"] !== "N/A" ? d["Language"] : null,
    country: d["Country"] !== "N/A" ? d["Country"] : null,
    awards: d["Awards"] !== "N/A" ? d["Awards"] : null,
  };
}

router.get("/search", async (req, res) => {
  const parseResult = SearchMediaQueryParams.safeParse(req.query);
  if (!parseResult.success) {
    res.status(400).json({ error: "invalid_params", message: "Missing required query parameter: q" });
    return;
  }

  const { q, type, year } = parseResult.data;
  const key = getOmdbKey();

  const params = new URLSearchParams({ apikey: key, s: q });
  if (type) params.append("type", type);
  if (year) params.append("y", year);

  try {
    const response = await fetch(`${OMDB_BASE}/?${params.toString()}`);
    const data = await response.json() as Record<string, unknown>;

    if (data["Response"] === "False") {
      res.json({ results: [], total: 0 });
      return;
    }

    const searchArr = (data["Search"] as Record<string, string>[]) ?? [];
    const total = parseInt((data["totalResults"] as string) ?? "0", 10);

    res.json({
      results: searchArr.map(mapOmdbSearchItem),
      total,
    });
  } catch (err) {
    req.log.error({ err }, "OMDB search error");
    res.status(500).json({ error: "search_failed", message: "Failed to fetch search results" });
  }
});

router.get("/media/:imdbId", async (req, res) => {
  const parseResult = GetMediaDetailsParams.safeParse(req.params);
  if (!parseResult.success) {
    res.status(400).json({ error: "invalid_params", message: "Invalid IMDB ID" });
    return;
  }

  const { imdbId } = parseResult.data;
  const key = getOmdbKey();
  const params = new URLSearchParams({ apikey: key, i: imdbId, plot: "full" });

  try {
    const response = await fetch(`${OMDB_BASE}/?${params.toString()}`);
    const data = await response.json() as Record<string, string>;

    if (data["Response"] === "False") {
      res.status(404).json({ error: "not_found", message: `No media found for IMDB ID: ${imdbId}` });
      return;
    }

    res.json(mapOmdbDetail(data));
  } catch (err) {
    req.log.error({ err }, "OMDB media detail error");
    res.status(500).json({ error: "fetch_failed", message: "Failed to fetch media details" });
  }
});

const POPULAR_MOVIES = [
  "tt0468569", "tt1375666", "tt0109830", "tt0816692", "tt0133093",
  "tt0137523", "tt0245429", "tt0120737", "tt0088763", "tt6751668",
];

const POPULAR_SERIES = [
  "tt0944947", "tt0903747", "tt0455275", "tt4574334", "tt1520211",
  "tt2861424", "tt5753856", "tt0386676", "tt0108778", "tt2707408",
];

async function fetchOmdbList(ids: string[], key: string) {
  const results = await Promise.allSettled(
    ids.map(async (id) => {
      const params = new URLSearchParams({ apikey: key, i: id });
      const resp = await fetch(`${OMDB_BASE}/?${params.toString()}`);
      const data = await resp.json() as Record<string, string>;
      if (data["Response"] === "False") return null;
      return mapOmdbSearchItem({
        imdbID: data["imdbID"],
        Title: data["Title"],
        Year: data["Year"],
        Type: data["Type"],
        Poster: data["Poster"],
      });
    })
  );

  return results
    .filter((r) => r.status === "fulfilled" && r.value !== null)
    .map((r) => (r as PromiseFulfilledResult<ReturnType<typeof mapOmdbSearchItem>>).value);
}

router.get("/trending/movies", async (req, res) => {
  const key = getOmdbKey();
  try {
    const results = await fetchOmdbList(POPULAR_MOVIES, key);
    res.json({ results, total: results.length });
  } catch (err) {
    req.log.error({ err }, "trending movies error");
    res.status(500).json({ error: "fetch_failed", message: "Failed to fetch trending movies" });
  }
});

router.get("/trending/series", async (req, res) => {
  const key = getOmdbKey();
  try {
    const results = await fetchOmdbList(POPULAR_SERIES, key);
    res.json({ results, total: results.length });
  } catch (err) {
    req.log.error({ err }, "trending series error");
    res.status(500).json({ error: "fetch_failed", message: "Failed to fetch trending series" });
  }
});

export default router;
