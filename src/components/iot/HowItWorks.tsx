import { motion } from "framer-motion";
import { Scan, ShieldPlus, Search, BarChart3, Router, AppWindow } from "lucide-react";

const steps = [
  {
    icon: Scan,
    title: "1. Scan network",
    description: "Scanning local IP space for all active connected devices.",
  },
  {
    icon: Search,
    title: "2. Detect devices",
    description: "Fingerprinting devices via MAC address and manufacturer data.",
  },
  {
    icon: ShieldPlus,
    title: "3. Analyze risks",
    description: "Cross-referencing CVE databases for known vulnerabilities.",
  },
  {
    icon: BarChart3,
    title: "4. Show risk level",
    description: "Calculating security scores based on NIST & ISO standards.",
  },
];

const ptSteps = [
  {
    icon: Router,
    title: "Packet Tracer builds the lab",
    description:
      "Router, switch, and IoT end devices are cabled in Packet Tracer with static IPs on your VLAN.",
  },
  {
    icon: AppWindow,
    title: "App reads device data",
    description:
      "There is no PT API — this app polls an exported JSON (or a backend you point at) to mirror inventory.",
  },
  {
    icon: ShieldPlus,
    title: "Security module scores risk",
    description:
      "Status, score, and alerts update from bridge events + scripted attack overlays (DDoS-like, rogue host, weak login).",
  },
];

interface HowItWorksProps {
  packetTracerMode?: boolean;
}

/**
 * Educational section: core pipeline + optional Packet Tracer explanation.
 */
export function HowItWorks({ packetTracerMode }: HowItWorksProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-lg border bg-card p-6">
        <h2 className="mb-6 font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          👉 How this system works
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="relative flex flex-col items-center text-center space-y-3"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary ring-4 ring-background">
                <step.icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-foreground">{step.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground italic">{step.description}</p>
              </div>
              {i < steps.length - 1 && (
                <div className="absolute right-[-1.5rem] top-6 hidden h-[2px] w-12 bg-border lg:block" />
              )}
            </motion.div>
          ))}
        </div>
      </div>

      <div
        className={`rounded-lg border p-6 transition-colors ${
          packetTracerMode ? "border-emerald-500/30 bg-emerald-500/[0.03]" : "bg-muted/30 border-dashed"
        }`}
      >
        <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          🧠 How Packet Tracer ties in (simulated bridge)
        </h2>
        <p className="mb-6 text-xs leading-relaxed text-muted-foreground">
          Cisco Packet Tracer simulates the network; this dashboard <strong className="text-foreground">does not</strong> attach to a
          native PT API. Instead, export or copy your topology to{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-[10px]">public/packet-tracer-export.json</code> and enable Simulation
          mode — the UI polls that file every few seconds and layers security events on top.
        </p>
        <div className="grid gap-6 md:grid-cols-3">
          {ptSteps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i }}
              className="flex flex-col items-center text-center space-y-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-2 ring-emerald-500/20">
                <step.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-foreground">{step.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{step.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
