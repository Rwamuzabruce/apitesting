import React, { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { motion } from "motion/react";
import { 
  User as UserIcon, 
  Mail, 
  Calendar, 
  Shield, 
  Key, 
  Database,
  Settings,
  Bell,
  Lock,
  ChevronRight
} from "lucide-react";

export default function ProfilePage({ user }: { user: User }) {
  const [stats, setStats] = useState({ keysCount: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileStats = async () => {
      try {
        const res = await fetch(`/api/internal/partner?email=${encodeURIComponent(user.email || "")}&id=${encodeURIComponent(user.id)}`);
        const partner = await res.json();
        setStats({ keysCount: partner.api_key ? 1 : 0 });
      } catch (err) {
        console.error("Failed to fetch profile stats", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileStats();
  }, [user.id, user.email]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        {/* Profile Header */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <UserIcon size={120} />
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
            <div className="w-32 h-32 rounded-full bg-emerald-500 flex items-center justify-center border-4 border-zinc-800 shadow-xl">
              <UserIcon className="w-16 h-16 text-zinc-950" />
            </div>
            
            <div className="text-center md:text-left space-y-2">
              <h1 className="text-3xl font-bold text-white tracking-tight">
                {user.user_metadata?.full_name || "Developer Account"}
              </h1>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 text-zinc-400 text-sm">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>{user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {new Date(user.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="pt-4">
                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 text-xs font-bold rounded-full border border-emerald-500/20 uppercase tracking-widest">
                  Verified Developer
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Stats Cards */}
          <StatCard 
            icon={<Key className="w-5 h-5 text-emerald-500" />}
            label="Active API Keys"
            value={loading ? "..." : stats.keysCount.toString()}
          />
          <StatCard 
            icon={<Database className="w-5 h-5 text-blue-500" />}
            label="API Requests"
            value="1.2k"
            subValue="This month"
          />
          <StatCard 
            icon={<Shield className="w-5 h-5 text-purple-500" />}
            label="Security Level"
            value="High"
            subValue="MFA Enabled"
          />
        </div>

        {/* Settings Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-zinc-500" />
              Account Settings
            </h2>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
              <SettingsItem icon={<UserIcon />} label="Edit Profile" />
              <SettingsItem icon={<Mail />} label="Email Preferences" />
              <SettingsItem icon={<Bell />} label="Notifications" />
              <SettingsItem icon={<Lock />} label="Security & Privacy" last />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-zinc-500" />
              Developer Options
            </h2>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
              <SettingsItem icon={<Key />} label="Manage API Keys" />
              <SettingsItem icon={<Code />} label="Webhooks" />
              <SettingsItem icon={<Shield />} label="OAuth Applications" />
              <SettingsItem icon={<Settings />} label="Usage Limits" last />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function StatCard({ icon, label, value, subValue }: { icon: React.ReactNode, label: string, value: string, subValue?: string }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-zinc-800 rounded-lg">
          {icon}
        </div>
        <span className="text-sm font-medium text-zinc-400">{label}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold text-white">{value}</span>
        {subValue && <span className="text-xs text-zinc-500">{subValue}</span>}
      </div>
    </div>
  );
}

function SettingsItem({ icon, label, last }: { icon: React.ReactNode, label: string, last?: boolean }) {
  return (
    <button className={`w-full flex items-center justify-between p-4 hover:bg-zinc-800 transition-colors ${!last ? 'border-b border-zinc-800' : ''}`}>
      <div className="flex items-center gap-3">
        <div className="text-zinc-500">
          {React.cloneElement(icon as React.ReactElement, { className: "w-4 h-4" })}
        </div>
        <span className="text-sm text-zinc-300">{label}</span>
      </div>
      <ChevronRight className="w-4 h-4 text-zinc-600" />
    </button>
  );
}

function Code({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      fill="none" 
      viewBox="0 0 24 24" 
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
  );
}
