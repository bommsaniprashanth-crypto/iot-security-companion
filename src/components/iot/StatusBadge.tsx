import { cn } from "@/lib/utils";

type RiskLevel = "safe" | "warning" | "critical";

interface StatusBadgeProps {
  status: RiskLevel;
  className?: string;
  pulse?: boolean;
}

const labels: Record<RiskLevel, string> = {
  safe: "Safe",
  warning: "Risky",
  critical: "Critical",
};

/**
 * Colored badge indicating a device's security status.
 */
export function StatusBadge({ status, className, pulse = true }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold font-display uppercase tracking-wider",
        status === "safe" && "bg-status-safe/15 text-status-safe",
        status === "warning" && "bg-status-warning/15 text-status-warning",
        status === "critical" && "bg-status-critical/15 text-status-critical",
        className
      )}
    >
      {pulse && (
        <span
          className={cn(
            "inline-block h-2 w-2 rounded-full",
            status === "safe" && "bg-status-safe",
            status === "warning" && "bg-status-warning animate-pulse-glow",
            status === "critical" && "bg-status-critical animate-pulse-glow"
          )}
        />
      )}
      {labels[status]}
    </span>
  );
}
