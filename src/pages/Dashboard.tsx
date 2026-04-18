import { useThreatSimulation } from "@/hooks/useThreatSimulation";
import { useDashboardDevices } from "@/hooks/useDashboardDevices";
import { StatCard } from "@/components/iot/StatCard";
import { RiskMeter } from "@/components/iot/RiskMeter";
import { DeviceCard } from "@/components/iot/DeviceCard";
import { LiveIndicator } from "@/components/iot/LiveIndicator";
import { NetworkMap } from "@/components/iot/NetworkMap";
import { SecurityScoreBar } from "@/components/iot/SecurityScoreBar";
import { HowItWorks } from "@/components/iot/HowItWorks";
import { LiveLogs } from "@/components/iot/LiveLogs";
import { PacketTracerToolbar } from "@/components/iot/PacketTracerToolbar";
import { Cpu, ShieldCheck, AlertTriangle, ShieldAlert, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { RealTimeAlerts } from "@/components/iot/RealTimeAlerts";
import { AttackMap } from "@/components/AttackMap";
import { SimulationPanel } from "@/components/SimulationPanel";
import type { PacketTracerAttackKind } from "@/types/packet-tracer";

/**
 * Dashboard — real-time overview of IoT devices and security status.
 * Packet Tracer: simulated bridge via `public/packet-tracer-export.json` (see service comments).
 */
export default function Dashboard() {
  const { devices, loading, packetTracerMode, pt } = useDashboardDevices();

  useThreatSimulation(devices, !packetTracerMode && devices.length > 0);

  const safeCount = devices.filter((d) => d.status === "safe").length;
  const warningCount = devices.filter((d) => d.status === "warning").length;
  const criticalCount = devices.filter((d) => d.status === "critical").length;

  const riskScore =
    devices.length === 0
      ? 0
      : Math.round((warningCount * 30 + criticalCount * 70) / devices.length);

  const handleAttack = (kind: PacketTracerAttackKind) => {
    pt.runAttackSimulation(kind);
    toast.message("Attack simulation triggered", {
      description:
        kind === "ping-flood"
          ? "Ping flood → camera/high-value host marked critical."
          : kind === "unauthorized-device"
            ? "Rogue STA injected into the mirrored topology."
            : "Weak credential attempt → target downgraded.",
    });
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PacketTracerToolbar
        onRunAttack={handleAttack}
        lastSyncAt={pt.lastSyncAt}
        pollError={pt.pollError}
        wsPulse={pt.wsPulse}
        disabled={loading}
      />

      <LiveIndicator packetTracerMode={packetTracerMode} syncPulse={pt.wsPulse} />

      <HowItWorks packetTracerMode={packetTracerMode} />

      {/* <SimulationPanel /> */}

      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gradient-primary leading-tight">SOC COMMAND CENTER</h1>
        <p className="mt-1 text-sm text-muted-foreground uppercase font-mono tracking-widest">
           🛰️ Autonomous Security Orchestration, Automation, and Response (SOAR)
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
         {/* <AttackMap /> */}
         <NetworkMap devices={devices} isScanning={loading} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Devices" value={devices.length} icon={Cpu} />
        <StatCard label="Secure" value={safeCount} icon={ShieldCheck} variant="safe" />
        <StatCard label="At Risk" value={warningCount} icon={AlertTriangle} variant="warning" />
        <StatCard label="Critical" value={criticalCount} icon={ShieldAlert} variant="critical" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3 h-[400px]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col items-center justify-center rounded-lg border bg-card p-6 lg:col-span-1"
        >
          <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Overall Risk Score
          </h2>
          <RiskMeter score={riskScore} size="lg" />
        </motion.div>

        <div className="lg:col-span-2 grid gap-6 sm:grid-cols-2">
          <LiveLogs
            supplementalLogs={packetTracerMode ? pt.logs : []}
            title={packetTracerMode ? "Activity logs + Packet Tracer bridge" : "System activity logs"}
          />
          <RealTimeAlerts />
        </div>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Device security scores
        </h2>
        <div className="space-y-3">
          {devices.map((d) => (
            <SecurityScoreBar key={d.id} device={d} />
          ))}
          {devices.length === 0 && (
            <p className="text-center text-sm text-muted-foreground italic py-4">
              No devices yet. Turn Simulation mode on to load the Packet Tracer export, or add devices in the network
              scanner.
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-1">
        <div>
          <h2 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" /> AI RECOMMENDED ACTIONS
          </h2>
          <div className="grid gap-4 sm:grid-cols-1 xl:grid-cols-2">
            <AnimatePresence>
              {devices.slice(0, 4).map((device) => (
                <DeviceCard key={device.id} device={device} readOnly={packetTracerMode} />
              ))}
              {devices.length === 0 && (
                <div className="rounded-lg border border-dashed border-border p-8 text-center sm:col-span-2">
                  <p className="text-sm text-muted-foreground">
                    Connect devices to see AI-driven security recommendations.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
