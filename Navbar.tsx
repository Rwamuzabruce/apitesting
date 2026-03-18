import { Link, useNavigate } from "react-router-dom";
import { supabase } from "./supabase";
import { Clapperboard, LogOut, LayoutDashboard, User as UserIcon, Book, CreditCard, Mail, ShieldAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";

export default function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="p-2 bg-emerald-500 rounded-lg group-hover:bg-emerald-400 transition-colors">
              <Clapperboard className="w-6 h-6 text-zinc-950" />
            </div>
            <span className="text-xl font-bold tracking-tight">CMDB</span>
          </Link>

          <div className="hidden md:flex items-center space-x-6">
            <Link to="/pricing" className="text-sm font-medium text-zinc-400 hover:text-emerald-400 transition-colors flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Pricing
            </Link>
            <Link to="/documentation" className="text-sm font-medium text-zinc-400 hover:text-emerald-400 transition-colors flex items-center gap-2">
              <Book className="w-4 h-4" />
              Docs
            </Link>
            <Link to="/contact" className="text-sm font-medium text-zinc-400 hover:text-emerald-400 transition-colors flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Contact
            </Link>
            <Link 
              to="/explorer" 
              className="text-sm font-medium text-zinc-400 hover:text-emerald-400 transition-colors"
            >
              Explorer
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                {user.email === "cullomovies1@gmail.com" && (
                  <Link 
                    to="/admin" 
                    className="flex items-center space-x-2 text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span className="hidden sm:inline">Admin</span>
                  </Link>
                )}
                <Link 
                  to="/dashboard" 
                  className="flex items-center space-x-2 text-sm font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>
                <div className="h-4 w-px bg-zinc-800 mx-2" />
                <div className="flex items-center space-x-3">
                  <Link 
                    to="/profile"
                    className="flex items-center space-x-2 group"
                  >
                    <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 group-hover:border-emerald-500/50 transition-colors">
                      <UserIcon className="w-4 h-4 text-zinc-400 group-hover:text-emerald-400 transition-colors" />
                    </div>
                    <span className="hidden lg:inline text-sm text-zinc-300 truncate max-w-[150px] group-hover:text-white transition-colors">
                      {user.email}
                    </span>
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="p-2 text-zinc-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <Link 
                to="/auth" 
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-sm font-semibold rounded-lg transition-all shadow-lg shadow-emerald-500/20"
              >
                Get Started
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
