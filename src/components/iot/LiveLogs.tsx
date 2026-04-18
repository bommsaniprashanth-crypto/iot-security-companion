import { useEffect, useMemo, useRef } from "react";
import { useActivityLogs } from "@/hooks/useActivityLogs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Activity, Scan, AlertTriangle, LogIn, Shield, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

const categoryIcons: Record<string, typeof Activity> = {
  system: Activity,
  scan: Scan,
  threat: AlertTriangle,
  auth: LogIn,
  device: Shield,
};

export interface SupplementalLogLine {
  id: string;
  action: string;
  details?: string;
  category: string;
  created_at: string;
}

interface LiveLogsProps {
  /** Merged above DB logs — e.g. Packet Tracer bridge events (exported / manual sync). */
  supplementalLogs?: SupplementalLogLine[];
  title?: string;
}

type MergedLog = {
  id: string;
  action: string;
  details: string | null;
  category: string;
  created_at: string;
  source: "db" | "bridge";
};

/**
 * Auto-scrolling live logs component (DB + optional Packet Tracer bridge lines).
 */
export function LiveLogs({ supplementalLogs = [], title = "System activity logs" }: LiveLogsProps) {
  const { logs, loading } = useActivityLogs();
  const scrollRef = useRef<HTMLDivElement>(null);

  const merged = useMemo(() => {
    const db: MergedLog[] = logs.map((l) => ({
      id: `db-${l.id}`,
      action: l.action,
      details: l.details,
      category: l.category,
      created_at: l.created_at,
      source: "db" as const,
    }));
    const extra: MergedLog[] = supplementalLogs.map((l) => ({
      id: `bridge-${l.id}`,
      action: l.action,
      details: l.details ?? null,
      category: l.category,
      created_at: l.created_at,
      source: "bridge",
    }));
    return [...extra, ...db]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 120);
  }, [logs, supplementalLogs]);

  // Auto-scroll to top when new logs arrive (since we order by newest first)
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [merged]);

  if (loading) {
    return (
      <div className="flex h-32 items-center justify-center rounded-lg border bg-card/50">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card flex flex-col h-full overflow-hidden">
      <div className="border-b border-border p-4 bg-accent/20 flex justify-between items-center">
        <h2 className="font-display text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
          <Activity className="h-3.5 w-3.5 text-primary" /> {title}
        </h2>
        <span className="text-[10px] font-bold text-primary animate-pulse">LIVE</span>
      </div>
      
      <ScrollArea className="flex-1" viewportRef={scrollRef}>
        <div className="divide-y divide-border/50">
          <AnimatePresence initial={false}>
            {merged.map((log) => {
              const Icon = categoryIcons[log.category] || Activity;
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-3 p-3 hover:bg-accent/30 transition-colors"
                >
                  <div
                    className={`mt-0.5 rounded-md p-1.5 ${
                      log.category === "threat"
                        ? "bg-status-critical/10 text-status-critical"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-foreground leading-tight">
                      {log.action}
                      {log.source === "bridge" && (
                        <span className="ml-1.5 rounded bg-amber-500/15 px-1 py-0.5 text-[9px] font-semibold uppercase text-amber-600 dark:text-amber-400">
                          PT
                        </span>
                      )}
                    </p>
                    {log.details && (
                      <p className="mt-0.5 text-[10px] text-muted-foreground line-clamp-2 italic">
                        {log.details}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 font-display text-[9px] text-muted-foreground tabular-nums">
                    {format(new Date(log.created_at), "HH:mm:ss")}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {merged.length === 0 && (
            <div className="p-8 text-center text-xs text-muted-foreground">
              Waiting for network events...
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
