import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface RiskMeterProps {
  /** 0–100 risk score */
  score: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * A circular risk meter gauge showing overall security score.
 * 0–39 = Safe (green), 40–69 = Warning (amber), 70–100 = Critical (red).
 */
export function RiskMeter({ score, size = "md", className }: RiskMeterProps) {
  const clamped = Math.min(100, Math.max(0, score));
  const radius = size === "sm" ? 40 : size === "md" ? 60 : 80;
  const stroke = size === "sm" ? 6 : size === "md" ? 8 : 10;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;
  const svgSize = (radius + stroke) * 2;

  const color =
    clamped < 40
      ? "hsl(var(--status-safe))"
      : clamped < 70
      ? "hsl(var(--status-warning))"
      : "hsl(var(--status-critical))";

  const label = clamped < 40 ? "Low Risk" : clamped < 70 ? "Medium Risk" : "High Risk";

  return (
    <div className={cn("relative inline-flex flex-col items-center", className)}>
      <svg width={svgSize} height={svgSize} className="-rotate-90">
        {/* Background circle */}
        <circle
          cx={radius + stroke}
          cy={radius + stroke}
          r={radius}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth={stroke}
        />
        {/* Progress arc */}
        <motion.circle
          cx={radius + stroke}
          cy={radius + stroke}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 8px ${color})` }}
        />
      </svg>
      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="font-display text-2xl font-bold text-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          style={{ fontSize: size === "sm" ? "1rem" : size === "md" ? "1.5rem" : "2rem" }}
        >
          {clamped}
        </motion.span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
    </div>
  );
}
