import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useSearchMedia } from "@workspace/api-client-react";
import { Film, Search, X } from "lucide-react";
import { motion } from "framer-motion";

export default function SearchPage() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialQ = searchParams.get("q") || "";

  const [inputValue, setInputValue] = useState(initialQ);

  useEffect(() => {
    setInputValue(initialQ);
  }, [initialQ]);

  const q = initialQ;

  const { data, isLoading } = useSearchMedia(
    { q },
    { query: { enabled: !!q } }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      setLocation(`/search?q=${encodeURIComponent(inputValue.trim())}`);
    }
  };

  return (
    <div className="flex-1 flex flex-col pt-20 md:pt-24 pb-8 px-4 md:px-8 max-w-7xl mx-auto w-full">
      {/* Mobile search input — shown on all screens but especially used on mobile */}
      <div className="mb-8">
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex items-center bg-white/5 border border-white/10 rounded-2xl px-4 py-3 gap-3 focus-within:border-primary/40 transition-colors">
            <Search size={18} className="text-muted-foreground shrink-0" />
            <input
              type="text"
              placeholder="Search movies, series, or directors..."
              className="bg-transparent border-none outline-none text-sm md:text-base w-full text-white placeholder:text-muted-foreground/60"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              autoFocus={!q}
            />
            {inputValue && (
              <button
                type="button"
                onClick={() => setInputValue("")}
                className="text-muted-foreground hover:text-white transition-colors shrink-0 p-1"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </form>

        {q && (
          <div className="mt-4">
            <h1 className="text-xl md:text-3xl font-serif font-semibold text-white">
              Results for <span className="text-primary">"{q}"</span>
            </h1>
            {data?.results?.length ? (
              <p className="text-muted-foreground text-sm mt-1">
                {data.results.length} title{data.results.length !== 1 ? "s" : ""} found
              </p>
            ) : null}
          </div>
        )}

        {!q && (
          <div className="mt-4">
            <h1 className="text-xl md:text-3xl font-serif font-semibold text-white/40">
              What are you looking for?
            </h1>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] bg-white/5 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : !q ? (
        <div className="py-16 text-center">
          <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6 text-muted-foreground">
            <Search size={32} />
          </div>
          <p className="text-muted-foreground max-w-sm mx-auto">
            Search for any movie or TV series to get started.
          </p>
        </div>
      ) : !data?.results?.length ? (
        <div className="py-16 text-center">
          <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6 text-muted-foreground">
            <Film size={32} />
          </div>
          <h2 className="text-xl font-serif text-white mb-2">No results found</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            We couldn't find anything matching "{q}". Try different keywords.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
          {data.results.map((item, i) => (
            <motion.a
              href={`/watch/${item.imdbId}`}
              key={item.imdbId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.04 }}
              className="group flex flex-col gap-2"
            >
              <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-white/5 shadow-xl shadow-black/40 border border-white/10 active:scale-95 transition-transform">
                {item.poster && item.poster !== "N/A" ? (
                  <img
                    src={item.poster}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    <Film size={32} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
                  </div>
                </div>

                {/* Type Badge */}
                <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[9px] font-medium text-white/90 uppercase tracking-wider">
                  {item.type}
                </div>
              </div>

              <div>
                <h3 className="text-white font-medium text-xs sm:text-sm leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
                <p className="text-muted-foreground text-xs mt-0.5">{item.year}</p>
              </div>
            </motion.a>
          ))}
        </div>
      )}
    </div>
  );
}
