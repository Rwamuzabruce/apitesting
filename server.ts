import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";
import fs from "fs/promises";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://dwfspmrbuvqqgdodnghd.supabase.co';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR3ZnNwbXJidXZxcWdkb2RuZ2hkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0ODAyNzIsImV4cCI6MjA4OTA1NjI3Mn0.EqE4fRgr860Td0XI9kJoq_4b1Zewvoo3VhWyov6RzP0';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const firebaseConfig = {
  apiKey: "AIzaSyA2ba1jUA7L0H3-0JbeRud0cLEWHHf4rpk",
  authDomain: "cullo-movies-6813f.firebaseapp.com",
  databaseURL: "https://cullo-movies-6813f-default-rtdb.firebaseio.com",
  projectId: "cullo-movies-6813f",
  storageBucket: "cullo-movies-6813f.firebasestorage.app",
  messagingSenderId: "12310118231",
  appId: "1:12310118231:web:f6034cfa820300ae758812",
  measurementId: "G-ELCTWTYCDJ"
};

const firebaseApp = initializeApp(firebaseConfig);
const firestore = getFirestore(firebaseApp);

async function startServer() {
  const app = express();
  app.use(cors()); // Enable CORS for all routes
  app.use(express.json());

  // --- Data Sync Logic ---

  async function syncFirebaseToJson() {
    try {
      console.log("Fetching data from Firebase...");
      
      const moviesSnapshot = await getDocs(collection(firestore, "movies"));
      const seriesSnapshot = await getDocs(collection(firestore, "series"));
      
      const firebaseMovies = moviesSnapshot.docs.map(doc => ({
        firebase_id: doc.id,
        ...doc.data()
      }));
      
      const firebaseSeries = seriesSnapshot.docs.map(doc => ({
        firebase_id: doc.id,
        ...doc.data()
      }));

      console.log(`Fetched ${firebaseMovies.length} movies and ${firebaseSeries.length} series from Firebase.`);

      // Upsert to Supabase
      if (firebaseMovies.length > 0) {
        const { error: moviesError } = await supabase.from("movies").upsert(
          firebaseMovies.map(m => ({
            firebase_id: m.firebase_id,
            title: m.title || "Untitled",
            genre: m.genre || "Unknown",
            type: m.type || "agasobanuye",
            description: m.description || "",
            isPremium: m.isPremium || false,
            duration: m.duration || 0,
            thumbnailUrl: m.thumbnailUrl || "",
            videoUrl: m.videoUrl || "",
            downloadUrl: m.downloadUrl || "",
            trailerUrl: m.trailerUrl || "",
            trendingScore: m.trendingScore || 0,
            created_at: m.createdAt || new Date().toISOString(),
            updated_at: m.updatedAt || new Date().toISOString()
          })),
          { onConflict: "firebase_id" }
        );
        if (moviesError) console.error("Error upserting movies to Supabase:", moviesError);
      }

      if (firebaseSeries.length > 0) {
        const { error: seriesError } = await supabase.from("series").upsert(
          firebaseSeries.map(s => ({
            firebase_id: s.firebase_id,
            title: s.title || "Untitled",
            genre: s.genre || "Unknown",
            type: s.type || "agasobanuye",
            description: s.description || "",
            year: s.year || new Date().getFullYear(),
            rating: s.rating || 0,
            seasons: s.seasons || [],
            isPremium: s.isPremium || false,
            thumbnailUrl: s.thumbnailUrl || "",
            created_at: s.createdAt || new Date().toISOString(),
            updated_at: s.updatedAt || new Date().toISOString()
          })),
          { onConflict: "firebase_id" }
        );
        if (seriesError) console.error("Error upserting series to Supabase:", seriesError);
      }

      console.log("Syncing Supabase data to local JSON files...");
      const { data: movies, error: fetchMoviesError } = await supabase.from("movies").select("*");
      if (fetchMoviesError) throw fetchMoviesError;
      
      const { data: series, error: fetchSeriesError } = await supabase.from("series").select("*");
      if (fetchSeriesError) throw fetchSeriesError;

      await fs.writeFile(path.join(__dirname, "movies.json"), JSON.stringify({ count: movies?.length || 0, data: movies || [] }, null, 2));
      await fs.writeFile(path.join(__dirname, "series.json"), JSON.stringify({ count: series?.length || 0, data: series || [] }, null, 2));

      console.log("Data synced successfully to JSON files.");
      return { movies: movies?.length || 0, series: series?.length || 0 };
    } catch (error: any) {
      console.error("Sync failed:", error.message);
      return { error: error.message };
    }
  }

  // Sync on startup
  syncFirebaseToJson().catch(console.error);

  // Run sync every 3 hours (3 * 60 * 60 * 1000 ms)
  setInterval(() => {
    console.log("Running scheduled 3-hour sync...");
    syncFirebaseToJson().catch(console.error);
  }, 3 * 60 * 60 * 1000);

  // Endpoint to manually trigger sync
  app.post("/api/internal/sync", async (req, res) => {
    try {
      const result = await syncFirebaseToJson();
      res.json({ success: true, ...result });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Serve the data files statically
  app.get("/movies.json", (req, res) => res.sendFile(path.join(__dirname, "movies.json")));
  app.get("/series.json", (req, res) => res.sendFile(path.join(__dirname, "series.json")));

  app.get("/api/health", async (req, res) => {
    try {
      const { data, error } = await supabase.from("movies").select("id").limit(1);
      if (error) throw error;
      res.json({ status: "ok", supabase: "connected" });
    } catch (error: any) {
      res.status(500).json({ status: "error", supabase: "disconnected", error: error.message });
    }
  });

  // --- Partner & API Key Management ---

  async function getPartnerByApiKey(apiKey: string) {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("api_key", apiKey)
      .single();
    if (error || !data) return null;
    return data;
  }

  const validatePartnerAccess = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const apiKey = req.headers["x-api-key"] || req.query.api_key;
    const origin = req.headers.origin || req.headers.referer;

    if (!apiKey) {
      return res.status(401).json({ status: "error", error: "API key is required." });
    }

    try {
      const partner = await getPartnerByApiKey(apiKey as string);
      if (!partner) {
        return res.status(403).json({ status: "error", error: "Invalid API key." });
      }

      // Domain Enforcement
      if (origin) {
        const url = new URL(origin as string);
        const requestDomain = url.hostname;
        const allowedDomains = [partner.domain, ...(partner.extra_domains || [])];
        
        // Allow localhost for development, otherwise check registered domains
        if (requestDomain !== "localhost" && !allowedDomains.includes(requestDomain)) {
          return res.status(403).json({ 
            status: "error", 
            error: `Domain ${requestDomain} is not authorized for this API key. Register it in your dashboard.` 
          });
        }
      }

      (req as any).partner = partner;
      
      // Track API read asynchronously
      supabase.from("api_logs").insert([{
        partner_id: partner.id,
        partner_email: partner.email,
        endpoint: req.path,
        timestamp: new Date().toISOString()
      }]).then(({ error }) => {
        if (error) console.error("Failed to log API call:", error);
      });

      next();
    } catch (error: any) {
      res.status(500).json({ status: "error", error: error.message });
    }
  };

  // --- Movies / Series Endpoint (MVP 3.0) ---

  app.get("/api/v1/movies", validatePartnerAccess, async (req, res) => {
    const partner = (req as any).partner;
    try {
      const data = await fs.readFile(path.join(__dirname, "movies.json"), "utf-8");
      const parsed = JSON.parse(data);
      let movies = parsed.data;

      // Enforce Limits for Free Plan
      if (partner.plan === "free") {
        movies = movies.slice(0, partner.allowed_movies || 20);
      }

      res.json({
        status: "success",
        count: movies.length,
        plan: partner.plan,
        movies: movies
      });
    } catch (error: any) {
      console.error("Failed to read movies.json:", error);
      res.status(500).json({ status: "error", error: "Database not synced yet. Please try again later." });
    }
  });

  app.get("/api/v1/series", validatePartnerAccess, async (req, res) => {
    const partner = (req as any).partner;
    try {
      const data = await fs.readFile(path.join(__dirname, "series.json"), "utf-8");
      const parsed = JSON.parse(data);
      let series = parsed.data;

      // Enforce Limits for Free Plan
      if (partner.plan === "free") {
        series = series.slice(0, partner.allowed_series || 10);
      }

      res.json({
        status: "success",
        count: series.length,
        plan: partner.plan,
        series: series
      });
    } catch (error: any) {
      console.error("Failed to read series.json:", error);
      res.status(500).json({ status: "error", error: "Database not synced yet. Please try again later." });
    }
  });

  // --- Verify Endpoint (MVP 3.0) ---

  app.get("/api/v1/verify", validatePartnerAccess, (req, res) => {
    const partner = (req as any).partner;
    res.json({
      status: "success",
      partner: {
        email: partner.email,
        plan: partner.plan,
        domain: partner.domain,
        extra_domains: partner.extra_domains || [],
        allowed_movies: partner.allowed_movies,
        allowed_series: partner.allowed_series,
        created_at: partner.created_at
      }
    });
  });

  // --- AfriPay Webhook (MVP 5.0) ---

  app.post("/api/afripay_webhook", async (req, res) => {
    const { status, amount, client_token, comment, transaction_ref, payment_method } = req.body;

    console.log("AfriPay Webhook received:", req.body);

    if (status !== "success") {
      return res.json({ received: true, status: "ignored" });
    }

    try {
      const { data: partner, error: fetchError } = await supabase
        .from("users")
        .select("*")
        .eq("email", client_token)
        .single();
      
      if (fetchError || !partner) {
        console.error("Partner not found for webhook token:", client_token);
        return res.status(404).json({ error: "Partner not found" });
      }

      let updateData: any = {};

      if (comment === "Full API Access") {
        updateData = {
          plan: "full",
          allowed_movies: 9999,
          allowed_series: 9999,
          updated_at: new Date().toISOString()
        };
      } else if (comment && comment.startsWith("Extra Domain:")) {
        const newDomain = comment.replace("Extra Domain: ", "").trim();
        if (newDomain) {
          const currentExtras = partner.extra_domains || [];
          if (!currentExtras.includes(newDomain)) {
            updateData.extra_domains = [...currentExtras, newDomain];
            updateData.updated_at = new Date().toISOString();
          }
        }
      }

      if (Object.keys(updateData).length > 0) {
        await supabase.from("users").update(updateData).eq("id", partner.id);
      }

      // Log transaction
      await supabase.from("transactions").insert([{
        partner_id: partner.id,
        partner_email: client_token,
        amount,
        transaction_ref,
        payment_method,
        comment,
        timestamp: new Date().toISOString()
      }]);

      res.json({ success: true, message: "Partner updated successfully" });
    } catch (error: any) {
      console.error("Webhook processing error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // --- Internal Dashboard Routes ---

  app.get("/api/internal/partner", async (req, res) => {
    const email = req.query.email as string;
    const name = req.query.name as string || "Free User";
    const id = req.query.id as string;
    
    if (!email) return res.status(400).json({ error: "Email required" });

    try {
      const { data: partner, error: fetchError } = await supabase
        .from("users")
        .select("*")
        .eq("email", email)
        .single();
      
      if (fetchError || !partner) {
        // Auto-register new partner
        const newPartner = {
          id: id || crypto.randomUUID(),
          email,
          name,
          api_key: `cmdb_${crypto.randomBytes(16).toString("hex")}`,
          plan: "free",
          allowed_movies: 20,
          allowed_series: 10,
          domain: "",
          extra_domains: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          status: "active",
          last_api_call: null
        };
        
        const { data: inserted, error: insertError } = await supabase
          .from("users")
          .insert([newPartner])
          .select()
          .single();
          
        if (insertError) {
          throw insertError;
        }
        
        return res.json(inserted);
      }

      res.json(partner);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/internal/partner/domain", async (req, res) => {
    const { email, domain } = req.body;
    try {
      const { data: partner, error: fetchError } = await supabase
        .from("users")
        .select("*")
        .eq("email", email)
        .single();
        
      if (fetchError || !partner) return res.status(404).json({ error: "Partner not found" });
      
      await supabase
        .from("users")
        .update({ domain, updated_at: new Date().toISOString() })
        .eq("id", partner.id);
        
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/internal/partner/regenerate", async (req, res) => {
    const { email } = req.body;
    try {
      const { data: partner, error: fetchError } = await supabase
        .from("users")
        .select("*")
        .eq("email", email)
        .single();
        
      if (fetchError || !partner) return res.status(404).json({ error: "Partner not found" });
      
      const newKey = `cmdb_${crypto.randomBytes(16).toString("hex")}`;
      await supabase
        .from("users")
        .update({ api_key: newKey, updated_at: new Date().toISOString() })
        .eq("id", partner.id);
        
      res.json({ api_key: newKey });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // --- Admin Content Management ---

  app.get("/api/internal/preview", async (req, res) => {
    const isAdmin = req.query.admin === "true";
    try {
      const { data: moviesData, error: moviesError } = await supabase.from("movies").select("*");
      if (moviesError) throw moviesError;
      
      const { data: seriesData, error: seriesError } = await supabase.from("series").select("*");
      if (seriesError) throw seriesError;
      
      const movies = (moviesData || []).map((data: any) => {
        return { 
          ...data, 
          type: data.type || "Movie",
          isPremium: isAdmin ? !!data.isPremium : false
        };
      });

      const series = (seriesData || []).map((data: any) => {
        return { 
          ...data, 
          type: "Series",
          isPremium: isAdmin ? !!data.isPremium : false
        };
      });
      
      // If it's a series, also mask episodes if not admin
      const processedSeries = series.map((s: any) => {
        if (!isAdmin && s.seasons) {
          return {
            ...s,
            seasons: s.seasons.map((season: any) => ({
              ...season,
              episodes: season.episodes.map((ep: any) => ({ ...ep, isPremium: false }))
            }))
          };
        }
        return s;
      });

      res.json([...movies, ...processedSeries]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/internal/movies", async (req, res) => {
    const { 
      title, genre, type, description, isPremium, 
      duration, thumbnailUrl, videoUrl, downloadUrl, trailerUrl,
      adminEmail
    } = req.body;
    
    if (adminEmail !== "cullomovies1@gmail.com") {
      return res.status(403).json({ error: "Only the admin can add content" });
    }
    
    if (!title || !genre || !type) {
      return res.status(400).json({ error: "Title, genre, and type are required" });
    }
    
    try {
      const movieData = {
        title,
        genre,
        type, // agasobanuye or icyongereza
        description: description || "",
        isPremium: !!isPremium,
        duration: Number(duration) || 0,
        thumbnailUrl: thumbnailUrl || `https://picsum.photos/seed/${encodeURIComponent(title)}/800/450`,
        videoUrl: videoUrl || "",
        downloadUrl: downloadUrl || "",
        trailerUrl: trailerUrl || "",
        created_at: new Date().toISOString()
      };
      
      const { data: inserted, error } = await supabase
        .from("movies")
        .insert([movieData])
        .select()
        .single();
        
      if (error) throw error;
      
      await syncFirebaseToJson();
      res.json(inserted);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/internal/movies", async (req, res) => {
    const { id, adminEmail } = req.query;
    if (adminEmail !== "cullomovies1@gmail.com") {
      return res.status(403).json({ error: "Only the admin can delete content" });
    }
    if (!id) return res.status(400).json({ error: "ID required" });
    try {
      const { error } = await supabase.from("movies").delete().eq("id", id);
      if (error) throw error;
      await syncFirebaseToJson();
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/internal/series", async (req, res) => {
    const { title, genre, year, rating, seasons, adminEmail } = req.body;
    
    if (adminEmail !== "cullomovies1@gmail.com") {
      return res.status(403).json({ error: "Only the admin can add content" });
    }

    if (!title || !genre) {
      return res.status(400).json({ error: "Title and genre are required" });
    }
    
    try {
      const seriesData = {
        title,
        genre,
        year: Number(year) || new Date().getFullYear(),
        rating: Number(rating) || 0,
        seasons: seasons || [],
        isPremium: false,
        created_at: new Date().toISOString()
      };
      
      const { data: inserted, error } = await supabase
        .from("series")
        .insert([seriesData])
        .select()
        .single();
        
      if (error) throw error;
      
      await syncFirebaseToJson();
      res.json(inserted);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/internal/series", async (req, res) => {
    const { id, adminEmail } = req.query;
    if (adminEmail !== "cullomovies1@gmail.com") {
      return res.status(403).json({ error: "Only the admin can delete content" });
    }
    if (!id) return res.status(400).json({ error: "ID required" });
    try {
      const { error } = await supabase.from("series").delete().eq("id", id);
      if (error) throw error;
      await syncFirebaseToJson();
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/internal/stats", async (req, res) => {
    try {
      console.log("Fetching stats from Supabase...");
      const { count: moviesCount, error: moviesError } = await supabase.from("movies").select("*", { count: 'exact', head: true });
      if (moviesError) throw moviesError;
      
      const { count: seriesCount, error: seriesError } = await supabase.from("series").select("*", { count: 'exact', head: true });
      if (seriesError) throw seriesError;
      
      console.log(`Stats fetched: ${moviesCount} movies, ${seriesCount} series`);
      res.json({
        movies: moviesCount || 0,
        series: seriesCount || 0
      });
    } catch (error: any) {
      console.error("Error fetching stats from Supabase:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // --- Admin Panel Routes ---
  const adminMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const adminEmail = req.headers["x-admin-email"] || req.query.adminEmail;
    if (adminEmail !== "cullomovies1@gmail.com") {
      return res.status(403).json({ error: "Unauthorized. Admin access required." });
    }
    next();
  };

  app.get("/api/internal/admin/users", adminMiddleware, async (req, res) => {
    try {
      const { data: users, error } = await supabase.from("users").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      res.json(users);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/internal/admin/users/:id/plan", adminMiddleware, async (req, res) => {
    const { id } = req.params;
    const { plan, allowed_movies, allowed_series } = req.body;
    try {
      const { error } = await supabase
        .from("users")
        .update({ 
          plan, 
          allowed_movies: Number(allowed_movies), 
          allowed_series: Number(allowed_series),
          updated_at: new Date().toISOString()
        })
        .eq("id", id);
      if (error) throw error;
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/internal/admin/api-logs", adminMiddleware, async (req, res) => {
    try {
      const { data: logs, error } = await supabase.from("api_logs").select("*").order("timestamp", { ascending: false }).limit(100);
      if (error) throw error;
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/internal/admin/notifications", adminMiddleware, async (req, res) => {
    try {
      const { data: notifications, error } = await supabase.from("notifications").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/internal/admin/notifications", adminMiddleware, async (req, res) => {
    const { title, message, type } = req.body;
    try {
      const { data: inserted, error } = await supabase.from("notifications").insert([{
        title,
        message,
        type: type || "info",
        created_at: new Date().toISOString()
      }]).select().single();
      if (error) throw error;
      res.json({ id: inserted.id, success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/internal/admin/notifications/:id", adminMiddleware, async (req, res) => {
    const { id } = req.params;
    try {
      const { error } = await supabase.from("notifications").delete().eq("id", id);
      if (error) throw error;
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // --- Public Notifications Route ---
  app.get("/api/internal/notifications", async (req, res) => {
    try {
      const { data: notifications, error } = await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(5);
      if (error) throw error;
      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // --- Vite Integration ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = process.env.PORT || 3000;
  app.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`CMDB Server running at http://localhost:${PORT}`);
  });
}

startServer();
