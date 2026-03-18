import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Film, Tv, Filter, ArrowRight, Star, Clock, Globe, X, Lock } from "lucide-react";
import { User } from "@supabase/supabase-js";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Episode {
  episodeNumber: number;
  title: string;
  videoUrl: string;
  isPremium: boolean;
}

interface Season {
  seasonNumber: number;
  episodesCount: number;
  episodes: Episode[];
}

interface Movie {
  id: string;
  title: string;
  description: string;
  genre: string;
  type: string; // agasobanuye or icyongereza
  isPremium: boolean;
  duration: number;
  thumbnailUrl: string;
  videoUrl: string;
  downloadUrl: string;
  trailerUrl: string;
  // Series specific fields if mixed
  year?: number;
  rating?: number;
  seasons?: Season[];
}

export default function ExplorerPage({ user }: { user: User | null }) {
  const [items, setItems] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedItem, setSelectedItem] = useState<Movie | null>(null);

  const isAdmin = user?.email === "cullomovies1@gmail.com";

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await fetch(`/api/internal/preview?admin=${isAdmin}`);
        const data = await res.json();
        setItems(data);
      } catch (err) {
        console.error("Failed to fetch items", err);
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, [isAdmin]);

  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.genre.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === "All" || item.type === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            Explore the <span className="text-emerald-500">Database</span>
          </h1>
          <p className="text-zinc-400 max-w-2xl mx-auto">
            Browse through our extensive collection of movies and TV series. 
            All data is served in real-time from our global edge network.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col md:flex-row gap-4 items-center bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800 backdrop-blur-sm">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
            <input 
              type="text"
              placeholder="Search by title, genre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-emerald-500/50 transition-all"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            {["All", "Movie", "Series", "agasobanuye", "icyongereza"].map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-sm font-bold transition-all ${
                  filter === t 
                    ? "bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/20" 
                    : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Results Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-zinc-900/50 rounded-3xl animate-pulse border border-zinc-800" />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-zinc-900/20 rounded-3xl border border-dashed border-zinc-800">
            <div className="inline-flex p-4 bg-zinc-900 rounded-full mb-4">
              <Search className="w-8 h-8 text-zinc-700" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No results found</h3>
            <p className="text-zinc-500">Try adjusting your search or filters to find what you're looking for.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                onClick={() => setSelectedItem(item)}
                className="group relative bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden hover:border-emerald-500/50 transition-all hover:shadow-2xl hover:shadow-emerald-500/10 cursor-pointer"
              >
                <div className="aspect-video bg-zinc-950 relative overflow-hidden">
                  {item.thumbnailUrl ? (
                    <img 
                      src={item.thumbnailUrl} 
                      alt={item.title} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                      <Film className="w-12 h-12 text-zinc-800" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent opacity-60" />
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className="px-2 py-1 bg-zinc-950/80 backdrop-blur-md text-[10px] font-bold text-emerald-500 rounded border border-emerald-500/20 uppercase tracking-widest">
                      {item.type}
                    </span>
                    {item.isPremium && (
                      <span className="px-2 py-1 bg-amber-500 text-zinc-950 text-[10px] font-bold rounded flex items-center gap-1 uppercase tracking-widest">
                        <Lock className="w-3 h-3" />
                        Premium
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-xl font-bold text-white truncate group-hover:text-emerald-400 transition-colors">
                      {item.title}
                    </h3>
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-500">{item.genre}</span>
                    <div className="flex items-center text-emerald-500">
                      <Star className="w-4 h-4 mr-1 fill-current" />
                      <span className="font-bold">{item.rating || (Math.random() * 2 + 7).toFixed(1)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-zinc-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{item.duration ? `${item.duration} min` : `${item.seasons?.length || 0} Seasons`}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Globe className="w-3 h-3" />
                      <span>{item.year || "2024"}</span>
                    </div>
                  </div>
                  <button className="w-full py-3 bg-zinc-800 group-hover:bg-emerald-500 group-hover:text-zinc-950 text-white text-sm font-bold rounded-xl transition-all flex items-center justify-center">
                    View Details
                    <ArrowRight className="w-4 h-4 ml-2 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Item Details Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto custom-scrollbar"
            >
            <div className="relative aspect-video sm:aspect-[21/9] bg-zinc-950">
              <img 
                src={selectedItem.thumbnailUrl} 
                alt={selectedItem.title} 
                className="w-full h-full object-cover opacity-50"
                referrerPolicy="no-referrer"
              />
              <button 
                onClick={() => setSelectedItem(null)}
                className="absolute top-6 right-6 p-2 bg-zinc-950/50 hover:bg-zinc-950 rounded-full text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-8 left-8 right-8">
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-2 py-1 bg-emerald-500 text-zinc-950 text-[10px] font-bold rounded uppercase tracking-widest">
                    {selectedItem.type}
                  </span>
                  {selectedItem.isPremium && (
                    <span className="px-2 py-1 bg-amber-500 text-zinc-950 text-[10px] font-bold rounded uppercase tracking-widest">
                      Premium
                    </span>
                  )}
                </div>
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-2">{selectedItem.title}</h2>
                <p className="text-zinc-400 text-sm md:text-base max-w-2xl">{selectedItem.description}</p>
              </div>
            </div>

            <div className="p-8 space-y-8">
              {selectedItem.type === "Series" ? (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-white flex items-center">
                    <Tv className="w-5 h-5 mr-2 text-emerald-500" />
                    Seasons & Episodes
                  </h3>
                  <div className="space-y-4">
                    {selectedItem.seasons?.map((season) => (
                      <div key={season.seasonNumber} className="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden">
                        <div className="px-6 py-4 bg-zinc-900/50 border-b border-zinc-800 flex items-center justify-between">
                          <span className="font-bold text-white">Season {season.seasonNumber}</span>
                          <span className="text-xs text-zinc-500">{season.episodesCount} Episodes</span>
                        </div>
                        <div className="divide-y divide-zinc-900">
                          {season.episodes.map((episode) => (
                            <div key={episode.episodeNumber} className="px-6 py-4 flex items-center justify-between hover:bg-zinc-900/30 transition-colors">
                              <div className="flex items-center gap-4">
                                <span className="text-zinc-600 font-mono text-sm">E{episode.episodeNumber}</span>
                                <span className="text-zinc-300 text-sm">{episode.title}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                {episode.isPremium && (
                                  <span className="text-[10px] text-amber-500 font-bold uppercase border border-amber-500/20 px-1.5 py-0.5 rounded">Premium</span>
                                )}
                                <button className="p-2 bg-zinc-800 hover:bg-emerald-500 hover:text-zinc-950 rounded-lg transition-all">
                                  <ArrowRight className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-white">Movie Details</h3>
                    <div className="space-y-2">
                      <DetailRow label="Genre" value={selectedItem.genre} />
                      <DetailRow label="Duration" value={`${selectedItem.duration} min`} />
                      <DetailRow label="Type" value={selectedItem.type} />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-white">Links</h3>
                    <div className="flex flex-wrap gap-3">
                      <ActionButton label="Watch Trailer" icon={<Film className="w-4 h-4" />} />
                      <ActionButton label="Stream Now" icon={<Tv className="w-4 h-4" />} primary />
                      <ActionButton label="Download" icon={<ArrowRight className="w-4 h-4" />} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
      </AnimatePresence>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
      <span className="text-zinc-500 text-sm">{label}</span>
      <span className="text-zinc-200 text-sm font-medium">{value}</span>
    </div>
  );
}

function ActionButton({ label, icon, primary }: { label: string; icon: React.ReactNode; primary?: boolean }) {
  return (
    <button className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
      primary 
        ? "bg-emerald-500 text-zinc-950 hover:bg-emerald-400" 
        : "bg-zinc-800 text-white hover:bg-zinc-700 border border-zinc-700"
    }`}>
      {icon}
      {label}
    </button>
  );
}
