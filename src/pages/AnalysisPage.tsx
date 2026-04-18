import { useSupabaseDevices, Device } from "@/hooks/useSupabaseDevices";
import { useVulnerabilities } from "@/hooks/useVulnerabilities";
import { VulnerabilityList } from "@/components/iot/VulnerabilityList";
import { RiskMeter } from "@/components/iot/RiskMeter";
import { StatusBadge } from "@/components/iot/StatusBadge";
import { AIAdvisorPanel } from "@/components/iot/AIAdvisorPanel";
import { motion } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScanLine, Bot, Loader2 } from "lucide-react";

/**
 * Security Analysis page — deep-dive into device vulnerabilities + AI advisor.
 */
export default function AnalysisPage() {
  const { devices, loading, scanDevice } = useSupabaseDevices();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [aiOpen, setAiOpen] = useState(false);

  // Auto-select first device if none selected
  const effectiveId = selectedId || devices[0]?.id || null;
  const selectedDevice = devices.find((d) => d.id === effectiveId) ?? null;

  const { vulnerabilities } = useVulnerabilities(effectiveId ?? undefined);

  const handleScanAll = async () => {
    for (const d of devices) {
      await scanDevice(d.id);
    }
  };

  const deviceRisk = selectedDevice?.security_score
    ? 100 - selectedDevice.security_score
    : 0;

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
          <h1 className="text-2xl font-bold text-gradient-primary">Security Analysis</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Vulnerability scanning &amp; AI-powered recommendations
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setAiOpen(true)} variant="outline" className="gap-2 border-primary/20 text-primary hover:bg-primary/10">
            <Bot className="h-4 w-4" />
            AI Advisor
          </Button>
          <Button onClick={handleScanAll} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
            <ScanLine className="h-4 w-4" />
            Scan All
          </Button>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="space-y-2 lg:col-span-1">
          <p className="font-display text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Select Device
          </p>
          {devices.map((d) => (
            <button
              key={d.id}
              onClick={() => setSelectedId(d.id)}
              className={`flex w-full items-center justify-between rounded-lg border p-3 text-left text-sm transition-colors ${
                effectiveId === d.id
                  ? "border-primary/30 bg-primary/5 text-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-accent"
              }`}
            >
              <span className="truncate font-medium">{d.name}</span>
              <StatusBadge status={d.status} pulse={false} className="text-[10px]" />
            </button>
          ))}
        </div>

        <div className="space-y-6 lg:col-span-3">
          {selectedDevice ? (
            <>
              <div className="flex flex-wrap items-center gap-6 rounded-lg border bg-card p-6">
                <RiskMeter score={deviceRisk} size="md" />
                <div>
                  <h2 className="font-display text-lg font-bold text-foreground">{selectedDevice.name}</h2>
                  <p className="text-sm text-muted-foreground">
                    {selectedDevice.ip_address} · v{selectedDevice.firmware_version} · {selectedDevice.manufacturer}
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <StatusBadge status={selectedDevice.status} />
                    <span className="font-display text-sm text-muted-foreground">
                      Score: {selectedDevice.security_score}/100
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Vulnerabilities &amp; Recommendations
                </h3>
                <VulnerabilityList vulnerabilities={vulnerabilities} />
              </div>
            </>
          ) : (
            <div className="rounded-lg border bg-card p-12 text-center text-muted-foreground">
              {devices.length === 0 ? "Add devices to start analysis." : "Select a device to view its security analysis."}
            </div>
          )}
        </div>
      </div>

      {/* AI Advisor slide-out panel */}
      <AIAdvisorPanel device={selectedDevice} open={aiOpen} onClose={() => setAiOpen(false)} />
    </div>
  );
}
