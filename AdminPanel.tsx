import React, { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { motion } from "motion/react";
import { Database, Users, Bell, Activity, Save, Trash2, Plus, Film, Tv, CheckCircle, AlertCircle } from "lucide-react";

interface AdminPanelProps {
  user: User;
}

export default function AdminPanel({ user }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState({ movies: 0, series: 0 });
  const [usersList, setUsersList] = useState<any[]>([]);
  const [apiLogs, setApiLogs] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");
  
  // New Notification State
  const [newNotif, setNewNotif] = useState({ title: "", message: "", type: "info" });

  const isAdmin = user.email === "cullomovies1@gmail.com";

  useEffect(() => {
    if (isAdmin) {
      fetchStats();
      if (activeTab === "users") fetchUsers();
      if (activeTab === "logs") fetchLogs();
      if (activeTab === "notifications") fetchNotifications();
    }
  }, [isAdmin, activeTab]);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/internal/stats");
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error("Failed to fetch stats", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/internal/admin/users", {
        headers: { "x-admin-email": user.email || "" }
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setUsersList(data);
      } else {
        console.error("Failed to fetch users:", data);
        setUsersList([]);
      }
    } catch (err) {
      console.error("Failed to fetch users", err);
      setUsersList([]);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await fetch("/api/internal/admin/api-logs", {
        headers: { "x-admin-email": user.email || "" }
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setApiLogs(data);
      } else {
        console.error("Failed to fetch logs:", data);
        setApiLogs([]);
      }
    } catch (err) {
      console.error("Failed to fetch logs", err);
      setApiLogs([]);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/internal/admin/notifications", {
        headers: { "x-admin-email": user.email || "" }
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setNotifications(data);
      } else {
        console.error("Failed to fetch notifications:", data);
        setNotifications([]);
      }
    } catch (err) {
      console.error("Failed to fetch notifications", err);
      setNotifications([]);
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    setSyncMessage("");
    try {
      const res = await fetch("/api/internal/sync", { method: "POST" });
      if (res.ok) {
        setSyncMessage("Data synced successfully to JSON files!");
        fetchStats();
      } else {
        setSyncMessage("Failed to sync data.");
      }
    } catch (err) {
      console.error("Sync failed", err);
      setSyncMessage("Failed to sync data.");
    } finally {
      setIsSyncing(false);
      setTimeout(() => setSyncMessage(""), 3000);
    }
  };

  const updateUserPlan = async (id: string, plan: string, allowed_movies: number, allowed_series: number) => {
    try {
      const res = await fetch(`/api/internal/admin/users/${id}/plan`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-admin-email": user.email || ""
        },
        body: JSON.stringify({ plan, allowed_movies, allowed_series })
      });
      if (res.ok) {
        fetchUsers();
        alert("User plan updated successfully!");
      }
    } catch (err) {
      console.error("Failed to update user plan", err);
    }
  };

  const addNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/internal/admin/notifications", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-admin-email": user.email || ""
        },
        body: JSON.stringify(newNotif)
      });
      if (res.ok) {
        setNewNotif({ title: "", message: "", type: "info" });
        fetchNotifications();
      }
    } catch (err) {
      console.error("Failed to add notification", err);
    }
  };

  const deleteNotification = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this notification?")) return;
    try {
      const res = await fetch(`/api/internal/admin/notifications/${id}`, {
        method: "DELETE",
        headers: { "x-admin-email": user.email || "" }
      });
      if (res.ok) {
        fetchNotifications();
      }
    } catch (err) {
      console.error("Failed to delete notification", err);
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white">Access Denied</h2>
          <p className="text-zinc-400 mt-2">You do not have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
        <p className="text-zinc-400 mt-2">Manage users, content, and system settings.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Navigation */}
        <div className="w-full md:w-64 space-y-2">
          <button
            onClick={() => setActiveTab("overview")}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
              activeTab === "overview" ? "bg-emerald-500/10 text-emerald-400" : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <Database className="w-5 h-5" />
            <span className="font-medium">Overview & Sync</span>
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
              activeTab === "users" ? "bg-emerald-500/10 text-emerald-400" : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="font-medium">Manage Users</span>
          </button>
          <button
            onClick={() => setActiveTab("notifications")}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
              activeTab === "notifications" ? "bg-emerald-500/10 text-emerald-400" : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <Bell className="w-5 h-5" />
            <span className="font-medium">System Notifications</span>
          </button>
          <button
            onClick={() => setActiveTab("logs")}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
              activeTab === "logs" ? "bg-emerald-500/10 text-emerald-400" : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
            }`}
          >
            <Activity className="w-5 h-5" />
            <span className="font-medium">API Read Logs</span>
          </button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1">
          {activeTab === "overview" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center">
                  <Save className="w-5 h-5 mr-2 text-emerald-400" />
                  Sync Database to JSON
                </h2>
                <p className="text-zinc-400 mb-6 text-sm">
                  The API serves data from local JSON files to prevent Firebase read limits. 
                  Click the button below to fetch the latest data from Firebase and save it to the JSON files.
                </p>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={handleSync}
                    disabled={isSyncing}
                    className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 px-6 py-3 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center"
                  >
                    {isSyncing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-zinc-950 mr-2"></div>
                        Syncing...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save to JSON
                      </>
                    )}
                  </button>
                  {syncMessage && (
                    <span className="text-emerald-400 text-sm flex items-center">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      {syncMessage}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex items-center space-x-4">
                  <div className="p-4 bg-emerald-500/10 rounded-xl text-emerald-400">
                    <Film className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-zinc-400 text-sm">Total Movies</p>
                    <p className="text-3xl font-bold text-white">{stats.movies}</p>
                  </div>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex items-center space-x-4">
                  <div className="p-4 bg-emerald-500/10 rounded-xl text-emerald-400">
                    <Tv className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-zinc-400 text-sm">Total Series</p>
                    <p className="text-3xl font-bold text-white">{stats.series}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "users" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 overflow-x-auto">
                <h2 className="text-xl font-bold text-white mb-6">Manage Users & Subscriptions</h2>
                <table className="w-full text-left text-sm text-zinc-400">
                  <thead className="text-xs text-zinc-500 uppercase bg-zinc-950/50">
                    <tr>
                      <th className="px-4 py-3 rounded-tl-lg">Email</th>
                      <th className="px-4 py-3">Plan</th>
                      <th className="px-4 py-3">Movie Limit</th>
                      <th className="px-4 py-3">Series Limit</th>
                      <th className="px-4 py-3 rounded-tr-lg">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((u) => (
                      <tr key={u.id} className="border-b border-zinc-800/50 last:border-0">
                        <td className="px-4 py-4 font-medium text-white">{u.email}</td>
                        <td className="px-4 py-4">
                          <select 
                            className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-white"
                            value={u.plan}
                            onChange={(e) => updateUserPlan(u.id, e.target.value, u.allowed_movies, u.allowed_series)}
                          >
                            <option value="free">Free</option>
                            <option value="full">Full</option>
                          </select>
                        </td>
                        <td className="px-4 py-4">
                          <input 
                            type="number" 
                            className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 w-20 text-white"
                            value={u.allowed_movies}
                            onChange={(e) => updateUserPlan(u.id, u.plan, Number(e.target.value), u.allowed_series)}
                          />
                        </td>
                        <td className="px-4 py-4">
                          <input 
                            type="number" 
                            className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 w-20 text-white"
                            value={u.allowed_series}
                            onChange={(e) => updateUserPlan(u.id, u.plan, u.allowed_movies, Number(e.target.value))}
                          />
                        </td>
                        <td className="px-4 py-4">
                          <button 
                            onClick={() => updateUserPlan(u.id, u.plan, u.allowed_movies, u.allowed_series)}
                            className="text-emerald-400 hover:text-emerald-300 text-xs font-medium"
                          >
                            Save
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === "notifications" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Create System Notification</h2>
                <form onSubmit={addNotification} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-zinc-400 mb-1">Title</label>
                      <input 
                        type="text" 
                        required
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                        value={newNotif.title}
                        onChange={(e) => setNewNotif({...newNotif, title: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-zinc-400 mb-1">Type</label>
                      <select 
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500"
                        value={newNotif.type}
                        onChange={(e) => setNewNotif({...newNotif, type: e.target.value})}
                      >
                        <option value="info">Info</option>
                        <option value="warning">Warning</option>
                        <option value="success">Success</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Message</label>
                    <textarea 
                      required
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500 min-h-[100px]"
                      value={newNotif.message}
                      onChange={(e) => setNewNotif({...newNotif, message: e.target.value})}
                    />
                  </div>
                  <button type="submit" className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 px-6 py-2.5 rounded-xl font-bold transition-all flex items-center">
                    <Plus className="w-4 h-4 mr-2" />
                    Publish Notification
                  </button>
                </form>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Recent Notifications</h2>
                <div className="space-y-4">
                  {notifications.map((notif) => (
                    <div key={notif.id} className="flex items-start justify-between p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                            notif.type === 'warning' ? 'bg-amber-500/10 text-amber-500' :
                            notif.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' :
                            'bg-blue-500/10 text-blue-500'
                          }`}>
                            {notif.type}
                          </span>
                          <h3 className="font-bold text-white">{notif.title}</h3>
                        </div>
                        <p className="text-sm text-zinc-400">{notif.message}</p>
                      </div>
                      <button 
                        onClick={() => deleteNotification(notif.id)}
                        className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {notifications.length === 0 && (
                    <p className="text-zinc-500 text-sm text-center py-4">No notifications found.</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "logs" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 overflow-x-auto">
                <h2 className="text-xl font-bold text-white mb-6">Recent API Reads</h2>
                <table className="w-full text-left text-sm text-zinc-400">
                  <thead className="text-xs text-zinc-500 uppercase bg-zinc-950/50">
                    <tr>
                      <th className="px-4 py-3 rounded-tl-lg">Time</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3 rounded-tr-lg">Endpoint</th>
                    </tr>
                  </thead>
                  <tbody>
                    {apiLogs.map((log) => (
                      <tr key={log.id} className="border-b border-zinc-800/50 last:border-0">
                        <td className="px-4 py-3 whitespace-nowrap">
                          {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Just now'}
                        </td>
                        <td className="px-4 py-3 text-white">{log.partner_email}</td>
                        <td className="px-4 py-3 font-mono text-emerald-400 text-xs">{log.endpoint}</td>
                      </tr>
                    ))}
                    {apiLogs.length === 0 && (
                      <tr>
                        <td colSpan={3} className="px-4 py-8 text-center text-zinc-500">No API logs found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
