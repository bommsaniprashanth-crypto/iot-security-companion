import { useSupabaseAlerts } from "@/hooks/useSupabaseAlerts";
import { AlertItem } from "@/components/iot/AlertItem";
import { motion } from "framer-motion";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Alerts page — real-time security notifications.
 */
export default function AlertsPage() {
  const { alerts, loading, markAllRead } = useSupabaseAlerts();

  const unread = alerts.filter((a) => !a.read);
  const read = alerts.filter((a) => a.read);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gradient-primary">Security Alerts</h1>
          <p className="mt-1 text-sm text-muted-foreground">{unread.length} unread notifications</p>
        </div>
        {unread.length > 0 && (
          <Button variant="outline" onClick={markAllRead} className="gap-2 border-primary/20 text-primary hover:bg-primary/10 hover:text-primary">
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </Button>
        )}
      </motion.div>

      {unread.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Unread
          </h2>
          {unread.map((a) => (
            <AlertItem key={a.id} alert={a} />
          ))}
        </div>
      )}

      {read.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Read
          </h2>
          {read.slice(0, 20).map((a) => (
            <AlertItem key={a.id} alert={a} />
          ))}
        </div>
      )}

      {alerts.length === 0 && (
        <div className="rounded-lg border bg-card p-12 text-center">
          <Bell className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-2 text-muted-foreground">No alerts yet. Add devices and run scans.</p>
        </div>
      )}
    </div>
  );
}
