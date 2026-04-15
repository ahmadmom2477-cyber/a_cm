import { useState, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { useGetMediaDetails, useGetDownloadLinks, getGetDownloadLinksQueryKey } from "@workspace/api-client-react";
import { Upload, ChevronLeft, Calendar, Star, Clock, Info, RefreshCw, Download, ExternalLink, ArrowDownToLine } from "lucide-react";

const PROVIDERS = [
  {
    id: "vidsrcme",
    label: "Source 1",
    buildUrl: (imdbId: string, type: string, season: string, episode: string, subUrl?: string | null) => {
      const endpoint = type === "series" ? "tv" : "movie";
      let url = `https://vidsrcme.ru/embed/${endpoint}?imdb=${imdbId}`;
      if (type === "series") url += `&season=${season}&episode=${episode}`;
      if (subUrl) url += `&sub_url=${encodeURIComponent(subUrl)}`;
      return url;
    },
  },
  {
    id: "vidsrc-to",
    label: "Source 2",
    buildUrl: (imdbId: string, type: string, season: string, episode: string) => {
      if (type === "series") {
        return `https://vidsrc.to/embed/tv/${imdbId}/${season}/${episode}`;
      }
      return `https://vidsrc.to/embed/movie/${imdbId}`;
    },
  },
  {
    id: "vsembed",
    label: "Source 3",
    buildUrl: (imdbId: string, type: string, season: string, episode: string) => {
      if (type === "series") {
        return `https://vsembed.ru/embed/tv?imdb=${imdbId}&season=${season}&episode=${episode}`;
      }
      return `https://vsembed.ru/embed/movie?imdb=${imdbId}`;
    },
  },
  {
    id: "2embed",
    label: "Source 4",
    buildUrl: (imdbId: string, type: string, season: string, episode: string) => {
      if (type === "series") {
        return `https://www.2embed.cc/embedtv/${imdbId}&s=${season}&e=${episode}`;
      }
      return `https://www.2embed.cc/embed/${imdbId}`;
    },
  },
];

export default function Watch() {
  const params = useParams();
  const imdbId = params.imdbId as string;
  const [, setLocation] = useLocation();

  const [season, setSeason] = useState<string>("1");
  const [episode, setEpisode] = useState<string>("1");
  const [subtitleUrl, setSubtitleUrl] = useState<string | null>(null);
  const [providerId, setProviderId] = useState<string>(PROVIDERS[0].id);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: media, isLoading } = useGetMediaDetails(imdbId, {
    query: { enabled: !!imdbId },
  });

  const downloadParams = {
    type: media?.type as "movie" | "series" | undefined,
    season: media?.type === "series" ? season : undefined,
    episode: media?.type === "series" ? episode : undefined,
  };
  const { data: downloads, isLoading: downloadsLoading } = useGetDownloadLinks(
    imdbId,
    downloadParams,
    {
      query: {
        enabled: !!media,
        queryKey: getGetDownloadLinksQueryKey(imdbId, downloadParams),
      },
    }
  );

  const handleSubtitleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const blob = new Blob([text], { type: "text/plain" });
      setSubtitleUrl(URL.createObjectURL(blob));
    };
    reader.readAsText(file);
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col pt-24 px-4 md:px-8 max-w-7xl mx-auto w-full animate-pulse">
        <div className="w-full aspect-video bg-white/5 rounded-2xl mb-8" />
        <div className="h-10 bg-white/5 rounded w-1/3 mb-4" />
        <div className="h-4 bg-white/5 rounded w-2/3 mb-2" />
        <div className="h-4 bg-white/5 rounded w-1/2 mb-8" />
      </div>
    );
  }

  if (!media) {
    return (
      <div className="flex-1 flex items-center justify-center pt-24">
        <div className="text-center">
          <h2 className="text-2xl font-serif mb-2">Media not found</h2>
          <p className="text-muted-foreground mb-6">
            The requested title could not be located.
          </p>
          <button
            onClick={() => setLocation("/")}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  const isSeries = media.type === "series";
  const totalSeasons = media.totalSeasons ? parseInt(media.totalSeasons, 10) : 1;

  const activeProvider = PROVIDERS.find((p) => p.id === providerId) ?? PROVIDERS[0];
  const embedUrl = activeProvider.buildUrl(
    imdbId,
    media.type,
    season,
    episode,
    subtitleUrl
  );

  return (
    <div className="flex-1 flex flex-col pt-20 md:pt-24 pb-8 md:pb-12 px-4 md:px-8 max-w-7xl mx-auto w-full">
      <button
        onClick={() => window.history.back()}
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-white transition-colors mb-6 self-start group"
        data-testid="button-back"
      >
        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
          <ChevronLeft size={16} />
        </div>
        <span className="text-sm font-medium">Back</span>
      </button>

      {/* Provider Switcher */}
      <div className="flex items-center gap-2 mb-3 overflow-x-auto scrollbar-hide pb-1 -mx-4 px-4 md:mx-0 md:px-0">
        <span className="text-xs text-muted-foreground uppercase tracking-widest font-semibold mr-1">
          Source:
        </span>
        {PROVIDERS.map((p) => (
          <button
            key={p.id}
            onClick={() => setProviderId(p.id)}
            data-testid={`button-provider-${p.id}`}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border active:scale-95 shrink-0 ${
              providerId === p.id
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-white/5 text-muted-foreground border-white/10 hover:bg-white/10 hover:text-white"
            }`}
          >
            {p.label}
          </button>
        ))}
        <span className="text-xs text-muted-foreground ml-2 hidden sm:inline">
          If one source doesn't load, try another
        </span>
      </div>

      {/* Player */}
      <div
        className="relative w-full aspect-video bg-black rounded-xl md:rounded-2xl overflow-hidden shadow-2xl shadow-black/50 border border-white/10 mb-6 md:mb-8"
        data-testid="player-container"
      >
        <iframe
          key={embedUrl}
          src={embedUrl}
          className="w-full h-full"
          allowFullScreen
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          referrerPolicy="no-referrer-when-downgrade"
          sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
          data-testid="iframe-player"
        />
      </div>

      {/* Meta + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-serif font-semibold text-white mb-3 md:mb-4 leading-tight">
              {media.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground font-medium mb-6">
              {media.year && (
                <div className="flex items-center gap-1.5">
                  <Calendar size={14} className="text-primary" />
                  <span>{media.year}</span>
                </div>
              )}
              {media.runtime && (
                <div className="flex items-center gap-1.5">
                  <Clock size={14} className="text-primary" />
                  <span>{media.runtime}</span>
                </div>
              )}
              {media.imdbRating && (
                <div className="flex items-center gap-1.5">
                  <Star size={14} className="text-primary fill-primary/20" />
                  <span className="text-white">{media.imdbRating}</span>
                </div>
              )}
              {media.rated && (
                <div className="px-2 py-0.5 rounded text-xs border border-white/20 text-white/70">
                  {media.rated}
                </div>
              )}
            </div>
            <p className="text-lg text-white/80 leading-relaxed">{media.plot}</p>
          </div>

          <div className="space-y-6 pt-6 border-t border-white/5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {media.director && (
                <div>
                  <h3 className="text-sm text-muted-foreground uppercase tracking-widest mb-2 font-semibold">
                    Director
                  </h3>
                  <p className="text-white">{media.director}</p>
                </div>
              )}
              {media.actors && (
                <div>
                  <h3 className="text-sm text-muted-foreground uppercase tracking-widest mb-2 font-semibold">
                    Cast
                  </h3>
                  <p className="text-white leading-relaxed">{media.actors}</p>
                </div>
              )}
              {media.genre && (
                <div className="md:col-span-2">
                  <h3 className="text-sm text-muted-foreground uppercase tracking-widest mb-2 font-semibold">
                    Genre
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {media.genre.split(",").map((g) => (
                      <span
                        key={g}
                        className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm text-white/80"
                      >
                        {g.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Series Controls */}
          {isSeries && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <h3 className="text-lg font-serif font-semibold text-white mb-4">
                Episodes
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-muted-foreground uppercase tracking-wider mb-2 font-semibold">
                    Season
                  </label>
                  <select
                    value={season}
                    onChange={(e) => {
                      setSeason(e.target.value);
                      setEpisode("1");
                    }}
                    data-testid="select-season"
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white appearance-none outline-none focus:border-primary/50 transition-colors"
                  >
                    {Array.from({ length: isNaN(totalSeasons) ? 1 : totalSeasons }).map(
                      (_, i) => (
                        <option key={i + 1} value={i + 1}>
                          Season {i + 1}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground uppercase tracking-wider mb-2 font-semibold">
                    Episode
                  </label>
                  <select
                    value={episode}
                    onChange={(e) => setEpisode(e.target.value)}
                    data-testid="select-episode"
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white appearance-none outline-none focus:border-primary/50 transition-colors"
                  >
                    {Array.from({ length: 24 }).map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        Episode {i + 1}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Subtitles */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-lg font-serif font-semibold text-white mb-4 flex items-center gap-2">
              <Info size={18} className="text-primary" />
              Subtitles
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Upload a .srt subtitle file to display during playback.
            </p>
            <input
              type="file"
              accept=".srt"
              ref={fileInputRef}
              onChange={handleSubtitleUpload}
              className="hidden"
              data-testid="input-subtitle"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              data-testid="button-upload-subtitle"
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white font-medium transition-colors group"
            >
              <Upload
                size={16}
                className="text-primary group-hover:-translate-y-0.5 transition-transform"
              />
              {subtitleUrl ? "Change Subtitle File" : "Upload .srt File"}
            </button>
            {subtitleUrl && (
              <div className="mt-3 text-xs text-primary bg-primary/10 px-3 py-2 rounded-lg border border-primary/20 text-center">
                Subtitle loaded. Reload the player to apply.
              </div>
            )}
          </div>

          {/* Download Panel */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-lg font-serif font-semibold text-white mb-4 flex items-center gap-2">
              <Download size={18} className="text-primary" />
              Download
            </h3>

            {downloadsLoading ? (
              <div className="space-y-2 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 rounded-xl bg-white/5" />
                ))}
              </div>
            ) : downloads?.available && downloads.links.length > 0 ? (
              <div className="space-y-2">
                {downloads.links.map((link, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2 p-3 rounded-xl bg-black/30 border border-white/10 hover:border-primary/30 transition-colors"
                    data-testid={`download-quality-${link.quality}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="px-2 py-0.5 rounded bg-primary/20 text-primary text-xs font-bold uppercase tracking-wider shrink-0">
                        {link.quality}
                      </span>
                      <span className="text-xs text-muted-foreground truncate">
                        {link.size ?? ""}
                        {link.seeds !== undefined && link.seeds > 0 && (
                          <span className="ml-2 text-green-400/70">{link.seeds} seeds</span>
                        )}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {link.torrentUrl && (
                        <a
                          href={link.torrentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Download .torrent file"
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-primary/20 hover:text-primary text-muted-foreground transition-colors"
                          data-testid={`button-download-torrent-${link.quality}`}
                        >
                          <ArrowDownToLine size={14} />
                        </a>
                      )}
                      {link.magnet && (
                        <a
                          href={link.magnet}
                          title="Open magnet link in torrent client"
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-primary/20 hover:text-primary text-muted-foreground transition-colors"
                          data-testid={`button-download-magnet-${link.quality}`}
                        >
                          <Download size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
                {downloads.browseUrl && (
                  <a
                    href={downloads.browseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full mt-3 px-4 py-2 rounded-xl border border-white/10 text-xs text-muted-foreground hover:text-white hover:border-white/20 transition-colors"
                  >
                    <ExternalLink size={12} />
                    Browse more on {downloads.source === "yts" ? "YTS" : "EZTV"}
                  </a>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {isSeries
                    ? "Select a season and episode above to find download links."
                    : "No direct download links found for this title."}
                </p>
                {downloads?.browseUrl && (
                  <a
                    href={downloads.browseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-white font-medium transition-colors"
                    data-testid="button-browse-downloads"
                  >
                    <ExternalLink size={14} className="text-primary" />
                    Browse on {downloads?.source === "yts" ? "YTS" : "EZTV"}
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Troubleshoot */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-sm text-muted-foreground uppercase tracking-widest mb-3 font-semibold flex items-center gap-2">
              <RefreshCw size={14} />
              Video not loading?
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Try switching the source above</li>
              <li>Wait a few seconds for the player to initialize</li>
              <li>Some titles may not be available on all sources</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
