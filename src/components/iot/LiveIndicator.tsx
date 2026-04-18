import { motion } from "framer-motion";
import { format } from "date-fns";
import { useEffect, useState } from "react";

interface LiveIndicatorProps {
  /** Packet Tracer bridge: show export-driven messaging */
  packetTracerMode?: boolean;
  /** Incrementing tick from simulated WebSocket / poll loop for LIVE shimmer */
  syncPulse?: number;
}

/**
 * Live monitoring status bar with real-time timestamp.
 */
export function LiveIndicator({ packetTracerMode, syncPulse = 0 }: LiveIndicatorProps) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      key={syncPulse}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`flex flex-wrap items-center gap-4 rounded-lg border px-4 py-2.5 ${
        packetTracerMode
          ? "border-emerald-500/30 bg-emerald-500/5"
          : "border-status-safe/20 bg-status-safe/5"
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="relative flex h-3 w-3">
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
              packetTracerMode ? "bg-emerald-500" : "bg-status-safe"
            }`}
          />
          <span
            className={`relative inline-flex h-3 w-3 rounded-full ${
              packetTracerMode ? "bg-emerald-500" : "bg-status-safe"
            }`}
          />
        </span>
        <span
          className={`font-display text-xs font-bold uppercase tracking-wider ${
            packetTracerMode ? "text-emerald-600 dark:text-emerald-400" : "text-status-safe"
          }`}
        >
          {packetTracerMode ? "🟢 LIVE NETWORK FROM PACKET TRACER" : "🟢 LIVE SCAN RUNNING"}
        </span>
      </div>
      <span className="text-xs text-muted-foreground">
        Last updated: {format(now, "HH:mm:ss")}
      </span>
      <span className="ml-auto rounded-full bg-primary/10 px-3 py-0.5 font-display text-[10px] font-semibold uppercase text-primary">
        {packetTracerMode ? "Bridge: polling + WS-style pulse" : "System status: active"}
      </span>
    </motion.div>
  );
}
