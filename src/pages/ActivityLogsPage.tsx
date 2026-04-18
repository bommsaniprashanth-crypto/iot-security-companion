import { useActivityLogs } from "@/hooks/useActivityLogs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion } from "framer-motion";
import { Activity, Loader2, Shield, Scan, AlertTriangle, LogIn, Wifi } from "lucide-react";
import { format } from "date-fns";

const categoryIcons: Record<string, typeof Activity> = {
  system: Activity,
  scan: Scan,
  threat: AlertTriangle,
  auth: LogIn,
  device: Shield,
  network: Wifi,
};

/**
 * Activity Logs page — scrollable, real-time log of all events.
 */
export default function ActivityLogsPage() {
  const { logs, loading } = useActivityLogs();

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gradient-primary">Activity Logs</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Real-time log of all system activity ({logs.length} entries)
        </p>
      </motion.div>

      <div className="rounded-lg border bg-card">
        <ScrollArea className="h-[600px]">
          <div className="divide-y divide-border">
            {logs.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">
                <Activity className="mx-auto h-8 w-8" />
                <p className="mt-2">No activity logs yet.</p>
              </div>
            ) : (
              logs.map((log, i) => {
                const Icon = categoryIcons[log.category] || Activity;
                return (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(i * 0.02, 0.5) }}
                    className="flex items-start gap-3 p-4 hover:bg-accent/30"
                  >
                    <div className="mt-0.5 rounded-md bg-primary/10 p-1.5 text-primary">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-foreground">{log.action}</p>
                        {log.ip_address && log.category === 'network' && (
                          <span className="rounded bg-blue-500/10 px-1.5 py-0.5 font-mono text-[10px] text-blue-400 border border-blue-500/20">
                            {log.ip_address}
                          </span>
                        )}
                      </div>
                      {log.details && (
                        <p className="mt-0.5 text-xs text-muted-foreground truncate">{log.details}</p>
                      )}
                    </div>
                    <span className="shrink-0 font-display text-[10px] text-muted-foreground">
                      {format(new Date(log.created_at), "HH:mm:ss")}
                    </span>
                  </motion.div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
