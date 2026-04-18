import { Device } from "@/hooks/useSupabaseDevices";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

interface SecurityScoreBarProps {
  device: Device;
  className?: string;
}

/**
 * Displays a device's security score as a colored progress bar.
 */
export function SecurityScoreBar({ device, className }: SecurityScoreBarProps) {
  const score = device.security_score;
  const color =
    score >= 70
      ? "bg-status-safe"
      : score >= 40
      ? "bg-status-warning"
      : "bg-status-critical";

  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{device.name}</span>
        <span className="font-display font-semibold text-foreground">{score}/100</span>
      </div>
      <div className="h-2 w-full rounded-full bg-accent">
        <div
          className={cn("h-full rounded-full transition-all duration-700", color)}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}
