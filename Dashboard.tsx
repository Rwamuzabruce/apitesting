import React, { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { motion } from "motion/react";
import { 
  Plus, 
  Trash2, 
  Copy, 
  Check, 
  Key, 
  Calendar, 
  ExternalLink,
  Code,
  Info,
  AlertCircle,
  Zap,
  Film,
  X,
  ArrowRight
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Episode {
  number: number;
  title: string;
  videoUrl: string;
  isPremium?: boolean;
}

interface Season {
  number: number;
  episodes: Episode[];
}

interface Movie {
  id: string;
  title: string;
  genre: string;
  type: string;
  description?: string;
  isPremium?: boolean;
  duration?: number;
  thumbnailUrl?: string;
  videoUrl?: string;
  downloadUrl?: string;
  trailerUrl?: string;
  year?: number;
  rating?: number;
  seasons?: Season[];
}

interface Partner {
  id: string;
  email: string;
  api_key: string;
  plan: "free" | "full";
  domain: string;
  extra_domains: string[];
  allowed_movies: number;
  allowed_series: number;
  created_at: any;
}

export default function Dashboard({ user }: { user: User }) {
  const [partner, setPartner] = useState<Partner | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ movies: 0, series: 0 });
  const [previewMovies, setPreviewMovies] = useState<Movie[]>([]);
  const [loadingPreview, setLoadingPreview] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isAddingMovie, setIsAddingMovie] = useState(false);
  const [contentType, setContentType] = useState<"Movie" | "Series">("Movie");
  const [newMovie, setNewMovie] = useState({ 
    title: "", 
    genre: "", 
    type: "agasobanuye", 
    description: "",
    isPremium: false,
    duration: 120,
    thumbnailUrl: "",
    videoUrl: "",
    downloadUrl: "",
    trailerUrl: "",
    year: new Date().getFullYear(),
    rating: 8.5,
    seasons: [] as Season[]
  });
  const [activeTab, setActiveTab] = useState<"dashboard" | "docs">("dashboard");
  const [isSubmittingMovie, setIsSubmittingMovie] = useState(false);
  const [copied, setCopied] = useState(false);
  const [newDomain, setNewDomain] = useState("");
  const [isUpdatingDomain, setIsUpdatingDomain] = useState(false);
  const [extraDomainToBuy, setExtraDomainToBuy] = useState("");

  const baseUrl = window.location.origin + "/api/v1";

  const fetchPartner = async () => {
    try {
      const res = await fetch(`/api/internal/partner?email=${encodeURIComponent(user.email || "")}&id=${encodeURIComponent(user.id)}&name=${encodeURIComponent(user.user_metadata?.full_name || user.email || "Free User")}`);
      const data = await res.json();
      setPartner(data);
    } catch (err) {
      console.error("Failed to fetch partner", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/internal/stats");
      const data = await res.json();
      if (data && typeof data.movies === 'number' && typeof data.series === 'number') {
        setStats(data);
      }
    } catch (err) {
      console.error("Failed to fetch stats", err);
    }
  };

  const isAdmin = user.email === "cullomovies1@gmail.com";

  const fetchPreview = async () => {
    try {
      const res = await fetch(`/api/internal/preview?admin=${isAdmin}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setPreviewMovies(data);
      } else {
        setPreviewMovies([]);
      }
    } catch (err) {
      console.error("Failed to fetch preview", err);
      setPreviewMovies([]);
    } finally {
      setLoadingPreview(false);
    }
  };

  const deleteItem = async (id: string, type: string) => {
    if (!window.confirm(`Are you sure you want to delete this ${type}?`)) return;
    
    try {
      const endpoint = type === "Series" ? "/api/internal/series" : "/api/internal/movies";
      const res = await fetch(`${endpoint}?id=${id}&adminEmail=${user.email}`, { method: "DELETE" });
      if (res.ok) {
        fetchPreview();
        fetchStats();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to delete item");
      }
    } catch (err) {
      console.error("Delete error", err);
    }
  };

  useEffect(() => {
    fetchPartner();
    fetchStats();
    fetchPreview();
  }, [user.id]);

  const regenerateKey = async () => {
    if (!confirm("Are you sure you want to regenerate your API key? Your old key will stop working immediately.")) return;
    try {
      const res = await fetch("/api/internal/partner/regenerate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email }),
      });
      if (res.ok) {
        const data = await res.json();
        setPartner(prev => prev ? { ...prev, api_key: data.api_key } : null);
        alert("API Key regenerated successfully!");
      }
    } catch (err) {
      console.error("Failed to regenerate key", err);
    }
  };

  const updateDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingDomain(true);
    try {
      const res = await fetch("/api/internal/partner/domain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email, domain: newDomain }),
      });
      if (res.ok) {
        setPartner(prev => prev ? { ...prev, domain: newDomain } : null);
        setNewDomain("");
        alert("Primary domain updated!");
      }
    } catch (err) {
      console.error("Failed to update domain", err);
    } finally {
      setIsUpdatingDomain(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch("/api/internal/sync", { method: "POST" });
      if (res.ok) {
        fetchStats();
        fetchPreview();
        alert("Data synced successfully to JSON files!");
      }
    } catch (err) {
      console.error("Sync failed", err);
    } finally {
      setIsSyncing(false);
    }
  };

  const addMovie = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMovie.title || !newMovie.genre) return;
    setIsSubmittingMovie(true);
    try {
      const endpoint = contentType === "Movie" ? "/api/internal/movies" : "/api/internal/series";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newMovie, adminEmail: user.email }),
      });
      if (res.ok) {
        setNewMovie({ 
          title: "", 
          genre: "", 
          type: "agasobanuye", 
          description: "",
          isPremium: false,
          duration: 120,
          thumbnailUrl: "",
          videoUrl: "",
          downloadUrl: "",
          trailerUrl: "",
          year: new Date().getFullYear(),
          rating: 8.5,
          seasons: []
        });
        setIsAddingMovie(false);
        fetchStats();
        fetchPreview();
      }
    } catch (err) {
      console.error("Failed to add content", err);
    } finally {
      setIsSubmittingMovie(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex bg-zinc-900/50 p-1 rounded-2xl border border-zinc-800 w-fit mb-8"
      >
        <button 
          onClick={() => setActiveTab("dashboard")}
          className={cn(
            "px-6 py-2 rounded-xl text-sm font-bold transition-all",
            activeTab === "dashboard" ? "bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/20" : "text-zinc-500 hover:text-zinc-300"
          )}
        >
          Dashboard
        </button>
        <button 
          onClick={() => setActiveTab("docs")}
          className={cn(
            "px-6 py-2 rounded-xl text-sm font-bold transition-all",
            activeTab === "docs" ? "bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/20" : "text-zinc-500 hover:text-zinc-300"
          )}
        >
          API Documentation
        </button>
      </motion.div>

      {activeTab === "dashboard" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content: Partner Dashboard */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 space-y-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">Partner Dashboard</h1>
              <p className="text-zinc-400 mt-1">Manage your API access, domains, and subscription.</p>
            </div>
            {isAdmin && (
              <button 
                onClick={handleSync}
                disabled={isSyncing}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-semibold rounded-xl transition-all flex items-center gap-2 border border-zinc-700"
              >
                <Zap className={cn("w-4 h-4", isSyncing && "animate-pulse text-emerald-500")} />
                {isSyncing ? "Syncing..." : "Sync Data"}
              </button>
            )}
          </div>

          {/* Plan Status Card */}
          <motion.div 
            whileHover={{ scale: 1.01 }}
            className={cn(
              "p-6 rounded-2xl border shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 transition-all",
              partner?.plan === "full" ? "bg-emerald-500/10 border-emerald-500/20" : "bg-zinc-900 border-zinc-800"
            )}
          >
            <div className="flex items-center gap-4">
              <div className={cn(
                "p-4 rounded-2xl",
                partner?.plan === "full" ? "bg-emerald-500 text-zinc-950" : "bg-zinc-800 text-zinc-400"
              )}>
                <Zap className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  {partner?.plan === "full" ? "Full API Access" : "Free Tier Access"}
                </h2>
                <p className="text-zinc-400 text-sm">
                  {partner?.plan === "full" 
                    ? "Unlimited movies and series. All domains supported." 
                    : `Limited to ${partner?.allowed_movies} movies and ${partner?.allowed_series} series.`}
                </p>
              </div>
            </div>
            
            {partner?.plan === "free" && (
              <form action="https://afripay.africa/checkout" method="post">
                <input type="hidden" name="amount" value="5000" />
                <input type="hidden" name="currency" value="RWF" />
                <input type="hidden" name="comment" value="Full API Access" />
                <input type="hidden" name="client_token" value={user.email || ""} />
                <input type="hidden" name="notify_url" value={`${window.location.origin}/api/afripay_webhook`} />
                <input type="hidden" name="success_url" value={window.location.href} />
                <button 
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold px-6 py-3 rounded-xl transition-all shadow-lg shadow-emerald-500/20 whitespace-nowrap"
                >
                  Upgrade to Full (5,000 RWF)
                </button>
              </form>
            )}
          </motion.div>

          {/* API Key Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white flex items-center">
                <Key className="w-5 h-5 mr-2 text-emerald-500" />
                Your API Key
              </h2>
              <button 
                onClick={regenerateKey}
                className="text-xs text-zinc-500 hover:text-white transition-colors flex items-center gap-1"
              >
                <Zap className="w-3 h-3" />
                Regenerate Key
              </button>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 font-mono text-emerald-400 break-all">
                {partner?.api_key}
              </div>
              <button 
                onClick={() => copyToClipboard(partner?.api_key || "")}
                className={cn(
                  "p-3 rounded-xl transition-all border",
                  copied 
                    ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-500" 
                    : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700"
                )}
              >
                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-xs text-zinc-500 mt-3">
              Include this key in your requests as <code className="bg-zinc-950 px-1 rounded">x-api-key</code> header or <code className="bg-zinc-950 px-1 rounded">api_key</code> query parameter.
            </p>
          </motion.div>

          {/* Domain Management */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl"
          >
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center">
              <ExternalLink className="w-5 h-5 mr-2 text-emerald-500" />
              Domain Enforcement
            </h2>
            
            <div className="space-y-6">
              {/* Primary Domain */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Primary Domain</label>
                <form onSubmit={updateDomain} className="flex gap-2">
                  <input 
                    type="text"
                    placeholder="example.com"
                    value={newDomain || partner?.domain || ""}
                    onChange={(e) => setNewDomain(e.target.value)}
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500/50"
                  />
                  <button 
                    type="submit"
                    disabled={isUpdatingDomain || !newDomain}
                    className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold px-4 py-2.5 rounded-xl transition-all disabled:opacity-50"
                  >
                    {isUpdatingDomain ? "Saving..." : "Update"}
                  </button>
                </form>
                <p className="text-[10px] text-zinc-500">Requests from this domain are allowed by default.</p>
              </div>

              {/* Extra Domains */}
              <div className="pt-4 border-t border-zinc-800">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-white">Extra Domains</h3>
                  <span className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-1 rounded uppercase">
                    {partner?.extra_domains?.length || 0} Purchased
                  </span>
                </div>

                {partner?.extra_domains && partner.extra_domains.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                    {partner.extra_domains.map(d => (
                      <div key={d} className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300 flex items-center justify-between">
                        {d}
                        <Check className="w-3 h-3 text-emerald-500" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 mb-4 italic">No extra domains added yet.</p>
                )}

                <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                  <h4 className="text-xs font-bold text-white mb-2">Purchase Extra Domain</h4>
                  <p className="text-[10px] text-zinc-500 mb-4">Add another domain for 30,000 RWF (One-time payment).</p>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      placeholder="new-domain.com"
                      value={extraDomainToBuy}
                      onChange={(e) => setExtraDomainToBuy(e.target.value)}
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/50"
                    />
                    <form action="https://afripay.africa/checkout" method="post">
                      <input type="hidden" name="amount" value="30000" />
                      <input type="hidden" name="currency" value="RWF" />
                      <input type="hidden" name="comment" value={`Extra Domain: ${extraDomainToBuy}`} />
                      <input type="hidden" name="client_token" value={user.email || ""} />
                      <input type="hidden" name="notify_url" value={`${window.location.origin}/api/afripay_webhook`} />
                      <input type="hidden" name="success_url" value={window.location.href} />
                      <button 
                        type="submit"
                        disabled={!extraDomainToBuy}
                        className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 text-xs font-bold px-4 py-2 rounded-lg transition-all"
                      >
                        Buy Now
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Admin Content Management (Only for Admin) */}
          {isAdmin && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl"
            >
              <div className="px-6 py-4 border-b border-zinc-800 bg-zinc-900/50 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Content Management (Admin)</h2>
                  <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-1 rounded-md font-mono">
                    {previewMovies.length} Items
                  </span>
                </div>
                <button 
                  onClick={() => setIsAddingMovie(true)}
                  className="text-xs bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold px-3 py-1.5 rounded-lg transition-all flex items-center"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Add Content
                </button>
              </div>
              
              <div className="p-6">
                {isAddingMovie && (
                  <motion.form 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    onSubmit={addMovie}
                    className="mb-8 p-6 bg-zinc-950 border border-zinc-800 rounded-2xl space-y-6"
                  >
                    {/* Form fields same as before but integrated here */}
                    <div className="flex items-center justify-between">
                      <div className="flex bg-zinc-900 p-1 rounded-xl">
                        <button 
                          type="button"
                          onClick={() => setContentType("Movie")}
                          className={cn(
                            "px-4 py-1.5 text-xs font-bold rounded-lg transition-all",
                            contentType === "Movie" ? "bg-emerald-500 text-zinc-950" : "text-zinc-500 hover:text-zinc-300"
                          )}
                        >
                          Movie
                        </button>
                        <button 
                          type="button"
                          onClick={() => setContentType("Series")}
                          className={cn(
                            "px-4 py-1.5 text-xs font-bold rounded-lg transition-all",
                            contentType === "Series" ? "bg-emerald-500 text-zinc-950" : "text-zinc-500 hover:text-zinc-300"
                          )}
                        >
                          Series
                        </button>
                      </div>
                      <button type="button" onClick={() => setIsAddingMovie(false)} className="text-zinc-500 hover:text-zinc-300">
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <input 
                        type="text" placeholder="Title" value={newMovie.title}
                        onChange={e => setNewMovie({...newMovie, title: e.target.value})}
                        className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                        required
                      />
                      <input 
                        type="text" placeholder="Genre" value={newMovie.genre}
                        onChange={e => setNewMovie({...newMovie, genre: e.target.value})}
                        className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                        required
                      />
                    </div>

                    {contentType === "Movie" ? (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input 
                          type="text" placeholder="Video URL" value={newMovie.videoUrl}
                          onChange={e => setNewMovie({...newMovie, videoUrl: e.target.value})}
                          className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                        />
                        <input 
                          type="text" placeholder="Download URL" value={newMovie.downloadUrl}
                          onChange={e => setNewMovie({...newMovie, downloadUrl: e.target.value})}
                          className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                        />
                        <input 
                          type="text" placeholder="Trailer URL" value={newMovie.trailerUrl}
                          onChange={e => setNewMovie({...newMovie, trailerUrl: e.target.value})}
                          className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                        />
                      </div>
                    ) : (
                      <>
                        <input 
                          type="text" placeholder="Series Thumbnail URL" value={newMovie.thumbnailUrl}
                          onChange={e => setNewMovie({...newMovie, thumbnailUrl: e.target.value})}
                          className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                        />
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-zinc-500 uppercase">Seasons & Episodes</h4>
                          <button 
                            type="button"
                            onClick={() => setNewMovie({
                              ...newMovie, 
                              seasons: [...newMovie.seasons, { number: newMovie.seasons.length + 1, episodes: [] }]
                            })}
                            className="text-[10px] bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-2 py-1 rounded flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" /> Add Season
                          </button>
                        </div>
                        {newMovie.seasons.map((season, sIdx) => (
                          <div key={sIdx} className="p-4 bg-zinc-900 rounded-xl border border-zinc-800 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-emerald-500">Season {season.number}</span>
                              <button 
                                type="button"
                                onClick={() => {
                                  const newSeasons = [...newMovie.seasons];
                                  newSeasons[sIdx].episodes.push({ 
                                    number: newSeasons[sIdx].episodes.length + 1, 
                                    title: `Episode ${newSeasons[sIdx].episodes.length + 1}`,
                                    videoUrl: "" 
                                  });
                                  setNewMovie({ ...newMovie, seasons: newSeasons });
                                }}
                                className="text-[10px] text-zinc-400 hover:text-white flex items-center gap-1"
                              >
                                <Plus className="w-3 h-3" /> Add Episode
                              </button>
                            </div>
                            {season.episodes.map((ep: any, eIdx: number) => (
                              <div key={eIdx} className="grid grid-cols-2 gap-2">
                                <input 
                                  type="text" placeholder="Ep Title" value={ep.title}
                                  onChange={e => {
                                    const newSeasons = [...newMovie.seasons];
                                    newSeasons[sIdx].episodes[eIdx].title = e.target.value;
                                    setNewMovie({ ...newMovie, seasons: newSeasons });
                                  }}
                                  className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                />
                                <input 
                                  type="text" placeholder="Video URL" value={ep.videoUrl}
                                  onChange={e => {
                                    const newSeasons = [...newMovie.seasons];
                                    newSeasons[sIdx].episodes[eIdx].videoUrl = e.target.value;
                                    setNewMovie({ ...newMovie, seasons: newSeasons });
                                  }}
                                  className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white"
                                />
                              </div>
                            ))}
                          </div>
                        ))}
                      </>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <textarea 
                        placeholder="Description" value={newMovie.description}
                        onChange={e => setNewMovie({...newMovie, description: e.target.value})}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500/50 h-24"
                      />
                      <button 
                        disabled={isSubmittingMovie}
                        className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold rounded-xl transition-all"
                      >
                        {isSubmittingMovie ? "Saving..." : "Save Content"}
                      </button>
                    </div>
                  </motion.form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {previewMovies.map(movie => (
                    <div key={movie.id} className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl flex gap-4 group hover:border-emerald-500/30 transition-all">
                      <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 border border-zinc-800 bg-zinc-900">
                        <img src={movie.thumbnailUrl || `https://picsum.photos/seed/${movie.id}/100/100`} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <h4 className="text-white font-semibold truncate text-sm">{movie.title}</h4>
                          <button onClick={() => deleteItem(movie.id, movie.type)} className="p-1 text-zinc-600 hover:text-red-500 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded uppercase">{movie.genre}</span>
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded uppercase">{movie.type}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Sidebar: Documentation & Stats */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-8"
        >
          {/* Quick Stats */}
          <motion.div 
            whileHover={{ y: -4 }}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl transition-all"
          >
            <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4">API Stats</h2>
            <div className="space-y-4">
              <StatItem label="Total Movies" value={(stats.movies || 0).toLocaleString()} />
              <StatItem label="Total Series" value={(stats.series || 0).toLocaleString()} />
              <StatItem label="Your Plan" value={partner?.plan === "full" ? "Full Access" : "Free Tier"} />
              <StatItem label="API Status" value="Operational" status="success" />
            </div>
          </motion.div>

          {/* Quick Docs */}
          <motion.div 
            whileHover={{ y: -4 }}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl transition-all"
          >
            <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 flex items-center">
              <Code className="w-4 h-4 mr-2" />
              Quick Docs
            </h2>
            <div className="space-y-4">
              <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800">
                <p className="text-xs font-mono text-zinc-500 mb-2 uppercase">Base URL</p>
                <p className="text-[10px] font-mono text-emerald-400 break-all select-all">{baseUrl}</p>
              </div>

              <div className="space-y-3">
                <a href="/#docs" className="flex items-center justify-between group text-sm text-zinc-400 hover:text-white transition-colors">
                  <span>Authentication</span>
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                </a>
                <a href="/#docs" className="flex items-center justify-between group text-sm text-zinc-400 hover:text-white transition-colors">
                  <span>Movies Endpoint</span>
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                </a>
                <a href="/#docs" className="flex items-center justify-between group text-sm text-zinc-400 hover:text-white transition-colors">
                  <span>Series Endpoint</span>
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                </a>
              </div>

              <div className="pt-4 border-t border-zinc-800">
                <div className="flex items-start p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
                  <Info className="w-4 h-4 text-emerald-500 mr-3 mt-0.5 shrink-0" />
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Domain enforcement is active. Ensure your request origin matches your registered domain.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
      ) : (
        <div className="space-y-8">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl">
            <h2 className="text-3xl font-bold text-white mb-6">API Documentation</h2>
            
            <div className="space-y-12">
              {/* Authentication */}
              <section>
                <h3 className="text-xl font-bold text-emerald-500 mb-4 flex items-center gap-2">
                  <Key className="w-5 h-5" />
                  Authentication
                </h3>
                <p className="text-zinc-400 mb-4">
                  All API requests must be authenticated using your API key. You can provide it in two ways:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                    <p className="text-xs font-bold text-zinc-500 mb-2 uppercase">HTTP Header</p>
                    <code className="text-sm text-emerald-400">x-api-key: YOUR_API_KEY</code>
                  </div>
                  <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                    <p className="text-xs font-bold text-zinc-500 mb-2 uppercase">Query Parameter</p>
                    <code className="text-sm text-emerald-400">?api_key=YOUR_API_KEY</code>
                  </div>
                </div>
              </section>

              {/* Endpoints */}
              <section className="space-y-8">
                <h3 className="text-xl font-bold text-emerald-500 mb-4 flex items-center gap-2">
                  <Code className="w-5 h-5" />
                  Endpoints
                </h3>

                {/* Movies */}
                <div className="bg-zinc-950 rounded-2xl border border-zinc-800 overflow-hidden">
                  <div className="px-6 py-4 bg-zinc-900/50 border-b border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-1 bg-emerald-500 text-zinc-950 text-[10px] font-bold rounded">GET</span>
                      <span className="text-sm font-mono text-white">/api/v1/movies</span>
                    </div>
                    <span className="text-xs text-zinc-500">Retrieve all movies</span>
                  </div>
                  <div className="p-6 space-y-4">
                    <p className="text-sm text-zinc-400">Returns a list of movies based on your plan limits.</p>
                    <div className="bg-zinc-900 p-4 rounded-xl font-mono text-xs text-zinc-300 overflow-x-auto">
                      <pre>{JSON.stringify({
                        status: "success",
                        count: 1,
                        plan: "free",
                        movies: [{
                          id: "...",
                          title: "Sample Movie",
                          genre: "Action",
                          type: "agasobanuye",
                          thumbnailUrl: "...",
                          videoUrl: "..."
                        }]
                      }, null, 2)}</pre>
                    </div>
                  </div>
                </div>

                {/* Series */}
                <div className="bg-zinc-950 rounded-2xl border border-zinc-800 overflow-hidden">
                  <div className="px-6 py-4 bg-zinc-900/50 border-b border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-1 bg-emerald-500 text-zinc-950 text-[10px] font-bold rounded">GET</span>
                      <span className="text-sm font-mono text-white">/api/v1/series</span>
                    </div>
                    <span className="text-xs text-zinc-500">Retrieve all series</span>
                  </div>
                  <div className="p-6 space-y-4">
                    <p className="text-sm text-zinc-400">Returns a list of series with seasons and episodes.</p>
                    <div className="bg-zinc-900 p-4 rounded-xl font-mono text-xs text-zinc-300 overflow-x-auto">
                      <pre>{JSON.stringify({
                        status: "success",
                        count: 1,
                        plan: "free",
                        series: [{
                          id: "...",
                          title: "Sample Series",
                          genre: "Drama",
                          seasons: [{
                            number: 1,
                            episodes: [{ number: 1, title: "Pilot", videoUrl: "..." }]
                          }]
                        }]
                      }, null, 2)}</pre>
                    </div>
                  </div>
                </div>

                {/* Verify */}
                <div className="bg-zinc-950 rounded-2xl border border-zinc-800 overflow-hidden">
                  <div className="px-6 py-4 bg-zinc-900/50 border-b border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-1 bg-emerald-500 text-zinc-950 text-[10px] font-bold rounded">GET</span>
                      <span className="text-sm font-mono text-white">/api/v1/verify</span>
                    </div>
                    <span className="text-xs text-zinc-500">Check API key status</span>
                  </div>
                  <div className="p-6 space-y-4">
                    <p className="text-sm text-zinc-400">Check your plan, limits, and registered domains.</p>
                  </div>
                </div>
              </section>

              {/* Example Implementation */}
              <section>
                <h3 className="text-xl font-bold text-emerald-500 mb-4 flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Example Implementation (JavaScript)
                </h3>
                <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-800 font-mono text-xs text-emerald-400 overflow-x-auto">
                  <pre>{`fetch("${baseUrl}/movies", {
  headers: {
    "x-api-key": "${partner?.api_key || 'YOUR_API_KEY'}"
  }
})
.then(res => res.json())
.then(data => console.log(data));`}</pre>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatItem({ label, value, status }: { label: string, value: string, status?: "success" | "warning" }) {
  return (
    <motion.div 
      whileHover={{ x: 4 }}
      className="flex items-center justify-between"
    >
      <span className="text-sm text-zinc-500">{label}</span>
      <div className="flex items-center">
        {status === "success" && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2 animate-pulse" />}
        <span className="text-sm font-bold text-white">{value}</span>
      </div>
    </motion.div>
  );
}

function DocLink({ title, href }: { title: string, href: string }) {
  return (
    <a 
      href={href}
      className="flex items-center justify-between group text-sm text-zinc-400 hover:text-white transition-colors"
    >
      <span>{title}</span>
      <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
    </a>
  );
}
