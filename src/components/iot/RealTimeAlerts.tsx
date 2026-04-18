import React, { useState, useEffect } from "react";
import { socket } from "@/lib/socket";
import { ShieldAlert, Clock, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Alert {
  ip: string;
  message: string;
  timestamp: string;
}

/**
 * A real-time alerts feed that listens to the Socket.io server.
 * This provides a persistent history of alerts during the current session.
 */
export function RealTimeAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    const handleAlert = (data: Alert) => {
      setAlerts((prev) => [data, ...prev].slice(0, 5)); // Keep last 5 alerts
    };

    socket.on("alert", handleAlert);
    return () => {
      socket.off("alert", handleAlert);
    };
  }, []);

  return (
    <div className="flex flex-col h-full rounded-lg border bg-card p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-destructive" /> Real-time Alerts
        </h2>
        {alerts.length > 0 && (
          <span className="flex h-2 w-2 rounded-full bg-destructive animate-pulse" />
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
        <AnimatePresence initial={false}>
          {alerts.map((alert, i) => (
            <motion.div
              key={`${alert.timestamp}-${i}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-md border-l-4 border-l-destructive bg-destructive/5 p-3 text-sm transition-colors hover:bg-destructive/10"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-destructive">THREAT DETECTED</span>
                <span className="flex items-center gap-1 text-[10px] text-muted-foreground uppercase">
                  <Clock className="h-3 w-3" /> {new Date(alert.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="mt-1 font-medium text-foreground">{alert.message}</p>
              <div className="mt-2 flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                <Info className="h-3 w-3" /> Source IP: {alert.ip}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {alerts.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full py-8 text-center space-y-2 opacity-50">
            <ShieldAlert className="h-8 w-8 text-muted-foreground/30" />
            <p className="text-xs text-muted-foreground italic">No active threats detected. Monitoring network...</p>
          </div>
        )}
      </div>
    </div>
  );
}
