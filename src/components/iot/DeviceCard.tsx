import { cn } from "@/lib/utils";
import { Device } from "@/hooks/useSupabaseDevices";
import { StatusBadge } from "./StatusBadge";
import { motion } from "framer-motion";
import { Cpu, Heart, Factory, Wifi, ScanLine, Trash2, Brain, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSupabaseDevices } from "@/hooks/useSupabaseDevices";
import { format } from "date-fns";
import { useSecurityAnalysis } from "@/hooks/useSecurityAnalysis";
import { SecurityAnalysisModal } from "./SecurityAnalysisModal";
import { VulnerabilityDrawer } from "./VulnerabilityDrawer";
import { useState } from "react";

const typeIcons: Record<string, typeof Cpu> = {
  "smart-home": Cpu,
  healthcare: Heart,
  industrial: Factory,
};

const typeLabels: Record<string, string> = {
  "smart-home": "Smart Home",
  healthcare: "Healthcare",
  industrial: "Industrial",
};

interface DeviceCardProps {
  device: Device;
  className?: string;
  /** Packet Tracer / demo devices — hide destructive DB actions */
  readOnly?: boolean;
}

/**
 * Card displaying an IoT device's info, status, and quick actions.
 */
export function DeviceCard({ device, className, readOnly }: DeviceCardProps) {
  const { scanDevice } = useSupabaseDevices();
  const { analyze, report, loading: analysisLoading } = useSecurityAnalysis();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const TypeIcon = typeIcons[device.type] || Cpu;

  const handleAnalyze = () => {
    setIsModalOpen(true);
    analyze(device.id);
  };

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={cn(
          "group relative overflow-hidden rounded-lg border bg-card p-5 transition-colors hover:border-primary/30",
          className
        )}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-0 transition-opacity group-hover:opacity-100">
          <div className="scanner-line absolute inset-x-0 h-12" />
        </div>

        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <TypeIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-foreground">{device.name}</h3>
              <p className="text-xs text-muted-foreground">{typeLabels[device.type] || device.type}</p>
            </div>
          </div>
          <StatusBadge status={device.status} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-muted-foreground">IP Address</span>
            <p className="font-display text-foreground">{device.ip_address}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Firmware</span>
            <p className="font-display text-foreground">v{device.firmware_version}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Manufacturer</span>
            <p className="text-foreground">{device.manufacturer}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Score</span>
            <p className={cn(
              "font-display font-bold",
              device.security_score >= 70 ? "text-status-safe" : device.security_score >= 40 ? "text-status-warning" : "text-status-critical"
            )}>
              {device.security_score}/100
            </p>
          </div>
        </div>

        {device.last_scan && (
          <p className="mt-2 text-[10px] text-muted-foreground">
            Last scan: {format(new Date(device.last_scan), "MMM d, HH:mm")}
          </p>
        )}

        {!readOnly && (
          <div className="mt-4 flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="flex-1 gap-1.5 border-primary/20 text-primary hover:bg-primary/10 hover:text-primary"
              onClick={() => scanDevice(device.id)}
            >
              <ScanLine className="h-3.5 w-3.5" />
              Scan
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 gap-1.5 border-primary/20 text-primary hover:bg-primary/10 hover:text-primary"
              onClick={handleAnalyze}
            >
              <Brain className="h-3.5 w-3.5" />
              AI Insight
            </Button>
            <Button
              size="sm"
              variant="outline"
              className={cn(
                "gap-1.5 border-primary/20 hover:bg-primary/10",
                device.status === 'safe' && "opacity-50 grayscale pointer-events-none"
              )}
              onClick={() => setIsDrawerOpen(true)}
            >
              <Shield className="h-3.5 w-3.5 text-primary" />
              Audit
            </Button>
          </div>
        )}
        {readOnly && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-[10px] text-muted-foreground italic">
              Mirror mode — AI insight available.
            </p>
            <div className="flex gap-1">
              <Button
                size="sm"
                variant="ghost"
                className="p-1 h-auto text-primary"
                onClick={handleAnalyze}
              >
                <Brain className="h-3.5 w-3.5" />
              </Button>
              {device.status !== 'safe' && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="p-1 h-auto text-primary"
                  onClick={() => setIsDrawerOpen(true)}
                >
                  <Shield className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>
        )}
      </motion.div>

      <SecurityAnalysisModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        report={report}
        loading={analysisLoading}
      />

      <VulnerabilityDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        deviceId={device.id}
        deviceName={device.name}
      />
    </>
  );
}
