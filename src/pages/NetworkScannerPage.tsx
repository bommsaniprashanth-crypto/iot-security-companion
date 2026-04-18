import { useState, useEffect } from "react";
import { useSupabaseDevices } from "@/hooks/useSupabaseDevices";
import { NetworkMap } from "@/components/iot/NetworkMap";
import { StatusBadge } from "@/components/iot/StatusBadge";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, Loader2, Wifi, Scan, Radar, ShieldAlert, Cpu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

import { PortForwardingManager } from "@/components/iot/PortForwardingManager";

/**
 * Network Scanner page — shows all connected devices and detects unknown ones.
 * Now includes real-time scanning simulation and port forwarding management.
 */
export default function NetworkScannerPage() {
  const { devices, loading } = useSupabaseDevices();
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  // Simulated "unknown" devices detected on network
  const [unknownDevices, setUnknownDevices] = useState<{ ip: string; mac: string; risk: "safe" | "warning" | "critical"; name: string }[]>([
    { ip: "192.168.1.99", mac: "AA:BB:CC:DD:EE:01", risk: "warning", name: "Unknown Smart Plug" },
    { ip: "192.168.1.145", mac: "AA:BB:CC:DD:EE:02", risk: "critical", name: "Unrecognized Laptop" },
  ]);

  const handleScan = () => {
    setIsScanning(true);
    setScanProgress(0);
    toast.info("Starting deep network scan...");

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          toast.success("Scan complete! 1 new device identified.");
          // Simulate discovering a new device
          setUnknownDevices(prev => [
            ...prev,
            { ip: "192.168.1.201", mac: "FF:EE:DD:CC:BB:AA", risk: "safe" as const, name: "New Connected Hub" }
          ]);
          return 100;
        }
        return prev + 5;
      });
    }, 150);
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-2xl font-bold text-gradient-primary">Network Scanner</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Analyze local topology and detect unauthorized access
          </p>
        </motion.div>
        
        <Button 
          onClick={handleScan} 
          disabled={isScanning}
          className="relative overflow-hidden bg-primary text-primary-foreground transition-all hover:scale-105"
        >
          {isScanning ? (
            <>
              <Radar className="mr-2 h-4 w-4 animate-spin" />
              Scanning {scanProgress}%
            </>
          ) : (
            <>
              <Scan className="mr-2 h-4 w-4" />
              Scan Network Now
            </>
          )}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <NetworkMap devices={devices} isScanning={isScanning} />
        </div>
        
        <div className="space-y-6">
          {/* Scan Status Card */}
          <div className="rounded-lg border bg-card p-6 shadow-sm overflow-hidden relative">
            <h3 className="mb-4 font-display text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Cpu className="h-4 w-4" /> Scanner Status
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Auto-Refresh</span>
                <span className="text-[10px] bg-status-safe/10 text-status-safe px-2 py-0.5 rounded-full font-bold">ENABLED</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Deep Inspection</span>
                <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">READY</span>
              </div>
              {isScanning && (
                <div className="pt-2">
                  <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-primary"
                      initial={{ width: 0 }}
                      animate={{ width: `${scanProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
            {isScanning && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-0 bg-primary/5 animate-pulse" />
              </div>
            )}
          </div>

          {/* Mini Legend */}
          <div className="rounded-lg border bg-card p-4 text-xs space-y-2">
             <div className="flex items-center gap-2 text-status-safe">
               <div className="h-2 w-2 rounded-full bg-status-safe" /> Authorized & Secure
             </div>
             <div className="flex items-center gap-2 text-status-warning">
               <div className="h-2 w-2 rounded-full bg-status-warning" /> Potential Misconfiguration
             </div>
             <div className="flex items-center gap-2 text-status-critical">
               <div className="h-2 w-2 rounded-full bg-status-critical" /> Critical Security Threat
             </div>
          </div>
        </div>
      </div>

      {/* Tables grid */}
      <div className="grid gap-6 xl:grid-cols-2">
        {/* Known devices */}
        <div className="rounded-lg border bg-card">
          <div className="border-b border-border p-4">
            <h2 className="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground font-bold">
              <Wifi className="h-4 w-4" />
              Authorized Nodes ({devices.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="p-4 font-display font-bold">Identity</th>
                  <th className="p-4 font-display font-bold">Endpoint</th>
                  <th className="p-4 font-display font-bold text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {devices.map((d) => (
                  <tr key={d.id} className="border-b border-border/50 last:border-0 hover:bg-accent/20 transition-colors">
                    <td className="p-4 font-semibold text-foreground">{d.name}</td>
                    <td className="p-4 font-display text-muted-foreground">{d.ip_address}</td>
                    <td className="p-4 text-center"><StatusBadge status={d.status} pulse={false} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Unknown devices */}
        <div className="rounded-lg border border-status-warning/20 bg-card">
          <div className="border-b border-border p-4 bg-status-warning/5">
            <h2 className="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wider text-status-warning font-bold">
              <Globe className="h-4 w-4 animate-pulse" />
              Unauthorized Devices ({unknownDevices.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="p-4 font-display font-bold">Endpoint</th>
                  <th className="p-4 font-display font-bold">Identity</th>
                  <th className="p-4 font-display font-bold text-center">Risk Vector</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {unknownDevices.map((d) => (
                    <motion.tr 
                      key={d.ip} 
                      initial={{ opacity: 0, backgroundColor: "rgba(245, 158, 11, 0.1)" }}
                      animate={{ opacity: 1, backgroundColor: "transparent" }}
                      className="border-b border-border/50 last:border-0 hover:bg-status-warning/5 transition-colors"
                    >
                      <td className="p-4 font-display font-medium text-foreground">{d.ip}</td>
                      <td className="p-4 text-xs font-medium text-muted-foreground italic">{d.name}</td>
                      <td className="p-4 text-center"><StatusBadge status={d.risk} /></td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Port Forwarding Section */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <PortForwardingManager devices={devices} />
      </motion.div>
    </div>
  );
}
