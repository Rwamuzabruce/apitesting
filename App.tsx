import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { User } from "@supabase/supabase-js";
import LandingPage from "./LandingPage";
import AuthPage from "./AuthPage";
import Dashboard from "./Dashboard";
import ProfilePage from "./ProfilePage";
import ExplorerPage from "./ExplorerPage";
import PricingPage from "./PricingPage";
import DocumentationPage from "./DocumentationPage";
import ContactPage from "./ContactPage";
import AdminPanel from "./AdminPanel";
import Navbar from "./Navbar";
import Footer from "./Footer";
import NotificationBanner from "./NotificationBanner";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
      if (session?.user) {
        syncUser(session.user);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        syncUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const syncUser = (u: User) => {
    fetch(`/api/internal/partner?email=${encodeURIComponent(u.email || "")}&id=${encodeURIComponent(u.id)}&name=${encodeURIComponent(u.user_metadata?.full_name || u.email || "Free User")}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500/30">
        <Navbar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/pricing" element={<PricingPage user={user} />} />
          <Route path="/documentation" element={<DocumentationPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/explorer" element={<ExplorerPage user={user} />} />
          <Route 
            path="/auth" 
            element={user ? <Navigate to="/dashboard" /> : <AuthPage />} 
          />
          <Route 
            path="/dashboard" 
            element={user ? <Dashboard user={user} /> : <Navigate to="/auth" />} 
          />
          <Route 
            path="/admin" 
            element={user ? <AdminPanel user={user} /> : <Navigate to="/auth" />} 
          />
          <Route 
            path="/profile" 
            element={user ? <ProfilePage user={user} /> : <Navigate to="/auth" />} 
          />
        </Routes>
        <Footer />
        <NotificationBanner />
      </div>
    </Router>
  );
}
