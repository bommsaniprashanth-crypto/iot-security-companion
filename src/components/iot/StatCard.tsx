import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  /** Optional accent color variant */
  variant?: "default" | "safe" | "warning" | "critical";
  className?: string;
}

/**
 * A dashboard stat card with icon, value, and label.
 * Uses glow effects matching the variant color.
 */
export function StatCard({ label, value, icon: Icon, variant = "default", className }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "relative overflow-hidden rounded-lg border bg-card p-5",
        variant === "safe" && "border-status-safe/20 glow-safe",
        variant === "warning" && "border-status-warning/20 glow-warning",
        variant === "critical" && "border-status-critical/20 glow-critical",
        variant === "default" && "border-glow glow-primary",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 text-3xl font-bold font-display">{value}</p>
        </div>
        <div
          className={cn(
            "rounded-lg p-2.5",
            variant === "safe" && "bg-status-safe/10 text-status-safe",
            variant === "warning" && "bg-status-warning/10 text-status-warning",
            variant === "critical" && "bg-status-critical/10 text-status-critical",
            variant === "default" && "bg-primary/10 text-primary"
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}
