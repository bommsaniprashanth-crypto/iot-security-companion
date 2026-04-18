import { Alert } from "@/hooks/useSupabaseAlerts";
import { cn } from "@/lib/utils";
import { AlertTriangle, ShieldAlert, CheckCircle2 } from "lucide-react";
import { useSupabaseAlerts } from "@/hooks/useSupabaseAlerts";
import { format } from "date-fns";

interface AlertItemProps {
  alert: Alert;
}

/**
 * A single alert row showing severity icon, message, and timestamp.
 */
export function AlertItem({ alert }: AlertItemProps) {
  const { markAlertRead } = useSupabaseAlerts();

  return (
    <button
      onClick={() => markAlertRead(alert.id)}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg border p-4 text-left transition-all hover:bg-accent/50",
        alert.read ? "border-border opacity-60" : "border-primary/20 bg-card"
      )}
    >
      <div
        className={cn(
          "mt-0.5 rounded-md p-1.5",
          alert.severity === "critical" && "bg-status-critical/15 text-status-critical",
          alert.severity === "warning" && "bg-status-warning/15 text-status-warning",
          alert.severity === "safe" && "bg-status-safe/15 text-status-safe"
        )}
      >
        {alert.severity === "critical" ? (
          <ShieldAlert className="h-4 w-4" />
        ) : alert.severity === "warning" ? (
          <AlertTriangle className="h-4 w-4" />
        ) : (
          <CheckCircle2 className="h-4 w-4" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground">{alert.message}</p>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-display">{alert.device_name}</span>
          <span>•</span>
          <span>{format(new Date(alert.created_at), "MMM d, HH:mm")}</span>
        </div>
      </div>

      {!alert.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary animate-pulse-glow" />}
    </button>
  );
}
