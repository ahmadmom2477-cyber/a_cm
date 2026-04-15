import { useGetTrendingMovies, useGetTrendingSeries } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Play, TrendingUp, Tv, Film } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { data: trendingMovies, isLoading: isMoviesLoading } = useGetTrendingMovies();
  const { data: trendingSeries, isLoading: isSeriesLoading } = useGetTrendingSeries();

  const heroMovie = trendingMovies?.results?.[0];

  return (
    <div className="flex-1 flex flex-col pb-20">
      {/* Hero Section */}
      <section className="relative w-full h-[55vh] sm:h-[65vh] min-h-[420px] sm:min-h-[500px] flex items-end pb-16 sm:pb-20 md:pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-black z-0">
          {heroMovie?.poster && heroMovie.poster !== "N/A" ? (
            <img 
              src={heroMovie.poster} 
              alt="Hero" 
              className="w-full h-full object-cover opacity-40 object-top"
            />
          ) : (
            <div className="w-full h-full bg-white/5" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/50 to-transparent" />
        </div>

        <div className="container max-w-7xl mx-auto px-4 md:px-8 relative z-10 w-full">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-xs font-medium text-primary mb-6 uppercase tracking-widest">
              <TrendingUp size={14} />
              <span>Trending Now</span>
            </div>
            
            <h1 className="text-3xl sm:text-5xl md:text-7xl font-serif font-bold text-white mb-3 md:mb-4 leading-[1.1] text-balance">
              {heroMovie ? heroMovie.title : "Immersive Cinematic Discovery"}
            </h1>

            <p className="text-sm sm:text-lg md:text-xl text-white/70 mb-6 md:mb-8 max-w-xl leading-relaxed text-balance line-clamp-3 sm:line-clamp-none">
              {heroMovie?.plot ? heroMovie.plot : "Step into a private screening room. Discover and stream the world's most captivating stories."}
            </p>
            
            <div className="flex flex-wrap items-center gap-4">
              {heroMovie ? (
                <Link href={`/watch/${heroMovie.imdbId}`} className="inline-flex items-center gap-3 px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold hover:bg-primary/90 transition-all hover:scale-105 hover:shadow-lg hover:shadow-primary/20">
                  <Play fill="currentColor" size={18} />
                  <span>Watch Now</span>
                </Link>
              ) : (
                <div className="h-14 w-40 bg-white/10 rounded-full animate-pulse" />
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container max-w-7xl mx-auto px-4 md:px-8 mt-12 space-y-24 relative z-20">
        
        {/* Trending Movies */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-serif font-semibold text-white flex items-center gap-3">
              <Film className="text-primary" />
              Trending Movies
            </h2>
          </div>

          <div className="relative">
            <div className="flex overflow-x-auto gap-6 pb-8 snap-x snap-mandatory scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
              {isMoviesLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="min-w-[160px] md:min-w-[220px] aspect-[2/3] bg-white/5 rounded-xl animate-pulse flex-shrink-0" />
                ))
              ) : trendingMovies?.results?.map((movie, i) => (
                <motion.div
                  key={movie.imdbId}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="snap-start flex-shrink-0 w-[160px] md:w-[220px]"
                >
                  <Link href={`/watch/${movie.imdbId}`} className="group block">
                    <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-white/5 shadow-xl shadow-black/40 border border-white/10 mb-4">
                      {movie.poster && movie.poster !== "N/A" ? (
                        <img 
                          src={movie.poster} 
                          alt={movie.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <Film size={32} />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                          <Play fill="currentColor" size={20} className="ml-1" />
                        </div>
                      </div>
                    </div>
                    <h3 className="text-white font-medium text-sm md:text-base leading-tight line-clamp-1 group-hover:text-primary transition-colors">
                      {movie.title}
                    </h3>
                    <div className="flex items-center text-xs text-muted-foreground mt-1 gap-2">
                      <span>{movie.year}</span>
                      {movie.imdbRating && movie.imdbRating !== "N/A" && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-white/20" />
                          <span className="flex items-center gap-1 text-primary">
                            <Star size={10} fill="currentColor" />
                            {movie.imdbRating}
                          </span>
                        </>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
            
            {/* Fade edges */}
            <div className="absolute top-0 right-0 bottom-0 w-24 bg-gradient-to-l from-background to-transparent pointer-events-none hidden md:block" />
          </div>
        </section>

        {/* Trending Series */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-serif font-semibold text-white flex items-center gap-3">
              <Tv className="text-primary" />
              Trending Series
            </h2>
          </div>

          <div className="relative">
            <div className="flex overflow-x-auto gap-6 pb-8 snap-x snap-mandatory scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
              {isSeriesLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="min-w-[160px] md:min-w-[220px] aspect-[2/3] bg-white/5 rounded-xl animate-pulse flex-shrink-0" />
                ))
              ) : trendingSeries?.results?.map((series, i) => (
                <motion.div
                  key={series.imdbId}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="snap-start flex-shrink-0 w-[160px] md:w-[220px]"
                >
                  <Link href={`/watch/${series.imdbId}`} className="group block">
                    <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-white/5 shadow-xl shadow-black/40 border border-white/10 mb-4">
                      {series.poster && series.poster !== "N/A" ? (
                        <img 
                          src={series.poster} 
                          alt={series.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <Tv size={32} />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                          <Play fill="currentColor" size={20} className="ml-1" />
                        </div>
                      </div>
                    </div>
                    <h3 className="text-white font-medium text-sm md:text-base leading-tight line-clamp-1 group-hover:text-primary transition-colors">
                      {series.title}
                    </h3>
                    <div className="flex items-center text-xs text-muted-foreground mt-1 gap-2">
                      <span>{series.year}</span>
                      {series.imdbRating && series.imdbRating !== "N/A" && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-white/20" />
                          <span className="flex items-center gap-1 text-primary">
                            <Star size={10} fill="currentColor" />
                            {series.imdbRating}
                          </span>
                        </>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
            
            {/* Fade edges */}
            <div className="absolute top-0 right-0 bottom-0 w-24 bg-gradient-to-l from-background to-transparent pointer-events-none hidden md:block" />
          </div>
        </section>

      </div>
    </div>
  );
}
