import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Search, Film, Home } from "lucide-react";
import { useSearchMedia } from "@workspace/api-client-react";
import { useDebounce } from "@/hooks/use-debounce";
import { motion, AnimatePresence } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [location, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 300);

  const { data: searchResults, isLoading: isSearchLoading } = useSearchMedia(
    { q: debouncedSearch },
    { query: { enabled: debouncedSearch.length > 2 } }
  );

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
      setIsSearchFocused(false);
      setSearchQuery("");
    }
  };

  const isHome = location === "/";
  const isSearch = location.startsWith("/search");

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground relative selection:bg-primary/30 selection:text-primary">
      {/* Navbar */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          isScrolled ? "glass-panel py-3" : "bg-transparent py-4 md:py-5"
        }`}
      >
        <div className="container max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between gap-4 md:gap-6">
          <Link href="/" className="flex items-center gap-2 group z-50 shrink-0">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground group-hover:scale-105 transition-transform duration-300">
              <Film size={16} strokeWidth={2.5} />
            </div>
            <span className="font-serif text-xl font-semibold tracking-wide text-white">Am<span className="text-primary italic">Cinema</span></span>
          </Link>

          {/* Desktop Search */}
          <div className="flex-1 max-w-xl mx-auto relative z-50 hidden md:block">
            <form onSubmit={handleSearchSubmit} className="relative group">
              <div className={`absolute inset-0 bg-primary/20 blur-xl rounded-full transition-opacity duration-500 ${isSearchFocused ? "opacity-100" : "opacity-0 group-hover:opacity-50"}`} />
              <div className="relative flex items-center bg-card/80 backdrop-blur-md border border-white/10 rounded-full px-4 py-2 overflow-hidden transition-colors focus-within:border-primary/50">
                <Search size={18} className="text-muted-foreground mr-3 shrink-0" />
                <input
                  type="text"
                  placeholder="Search movies, series, or directors..."
                  className="bg-transparent border-none outline-none text-sm w-full text-white placeholder:text-muted-foreground/70"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                />
              </div>

              {/* Search Dropdown */}
              <AnimatePresence>
                {isSearchFocused && debouncedSearch.length > 2 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full mt-4 left-0 right-0 glass-panel rounded-2xl overflow-hidden shadow-2xl shadow-black border border-white/10"
                  >
                    <div className="p-2">
                      {isSearchLoading ? (
                        <div className="py-8 text-center text-muted-foreground text-sm flex items-center justify-center gap-2">
                          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                          Searching the archives...
                        </div>
                      ) : searchResults?.results?.length ? (
                        <div className="space-y-1">
                          {searchResults.results.slice(0, 5).map((result) => (
                            <Link
                              key={result.imdbId}
                              href={`/watch/${result.imdbId}`}
                              className="flex items-center gap-4 p-2 rounded-xl hover:bg-white/5 transition-colors group/item"
                            >
                              <div className="w-12 h-16 rounded-md overflow-hidden bg-muted/20 shrink-0">
                                {result.poster && result.poster !== "N/A" ? (
                                  <img src={result.poster} alt={result.title} className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-500" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                    <Film size={16} />
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="text-white text-sm font-medium truncate">{result.title}</h4>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                  <span>{result.year}</span>
                                  <span className="w-1 h-1 rounded-full bg-white/20" />
                                  <span className="capitalize">{result.type}</span>
                                </div>
                              </div>
                            </Link>
                          ))}
                          <button
                            type="button"
                            onClick={() => setLocation(`/search?q=${encodeURIComponent(debouncedSearch)}`)}
                            className="w-full py-3 text-sm text-primary hover:bg-primary/10 rounded-xl transition-colors mt-2"
                          >
                            View all results
                          </button>
                        </div>
                      ) : (
                        <div className="py-8 text-center text-muted-foreground text-sm">
                          No results found for "{debouncedSearch}"
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>

          {/* Mobile search icon */}
          <div className="md:hidden flex items-center z-50">
            <Link href="/search">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors active:scale-95">
                <Search size={18} />
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content — extra bottom padding on mobile for nav bar */}
      <main className="flex-1 flex flex-col w-full relative z-10 pb-[72px] md:pb-0">
        {children}
      </main>

      {/* Footer — hidden on mobile (bottom nav takes its place) */}
      <footer className="border-t border-white/5 py-10 mt-12 relative z-10 bg-background/50 hidden md:block">
        <div className="container max-w-7xl mx-auto px-4 md:px-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-4 opacity-50 hover:opacity-100 transition-opacity">
            <Film size={16} />
            <span className="font-serif text-lg font-semibold">Am<span className="text-primary italic">Cinema</span></span>
          </Link>
          <p className="text-sm text-muted-foreground/50 max-w-md mx-auto leading-relaxed">
            The premium cinematic experience. Curated discovery, immersive interface, and seamless playback for the true film aficionado.
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-50 md:hidden glass-panel border-t border-white/10" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
        <div className="flex items-center justify-around px-2 py-2">
          <Link href="/">
            <div className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-colors ${isHome ? "text-primary" : "text-muted-foreground"}`}>
              <Home size={22} strokeWidth={isHome ? 2.5 : 1.8} />
              <span className="text-[10px] font-medium">Home</span>
            </div>
          </Link>
          <Link href="/search">
            <div className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-colors ${isSearch ? "text-primary" : "text-muted-foreground"}`}>
              <Search size={22} strokeWidth={isSearch ? 2.5 : 1.8} />
              <span className="text-[10px] font-medium">Search</span>
            </div>
          </Link>
        </div>
      </nav>
    </div>
  );
}
