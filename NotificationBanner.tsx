import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Info, AlertTriangle, CheckCircle, X } from "lucide-react";

export default function NotificationBanner() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/internal/notifications");
        if (res.ok) {
          const data = await res.json();
          setNotifications(data);
        }
      } catch (err) {
        console.error("Failed to fetch notifications", err);
      }
    };

    fetchNotifications();
    // Poll every 5 minutes
    const interval = setInterval(fetchNotifications, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const handleDismiss = (id: string) => {
    setDismissed(prev => new Set(prev).add(id));
  };

  const activeNotifications = notifications.filter(n => !dismissed.has(n.id));

  if (activeNotifications.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
      <AnimatePresence>
        {activeNotifications.map((notif) => (
          <motion.div
            key={notif.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
            className={`p-4 rounded-xl border shadow-lg relative overflow-hidden ${
              notif.type === 'warning' ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' :
              notif.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
              'bg-blue-500/10 border-blue-500/20 text-blue-400'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                {notif.type === 'warning' ? <AlertTriangle className="w-5 h-5" /> :
                 notif.type === 'success' ? <CheckCircle className="w-5 h-5" /> :
                 <Info className="w-5 h-5" />}
              </div>
              <div className="flex-1 pr-6">
                <h4 className="font-bold text-sm mb-1">{notif.title}</h4>
                <p className="text-xs opacity-80">{notif.message}</p>
              </div>
              <button 
                onClick={() => handleDismiss(notif.id)}
                className="absolute top-3 right-3 p-1 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
