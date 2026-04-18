import { Device } from "@/hooks/useSupabaseDevices";
import { TopologyGraph } from "./TopologyGraph";

interface NetworkMapProps {
  devices: Device[];
  isScanning?: boolean;
}

/**
 * Visual network map wrapper that uses the Dynamic Topology Graph.
 */
export function NetworkMap({
  devices,
  isScanning = false,
}: NetworkMapProps) {
  return (
    <div className="relative rounded-xl border bg-card/50 p-4 overflow-hidden h-[450px]">
      <div className="flex items-center justify-between mb-4 px-2">
        <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          🗺️ Dynamic Network Topology
          {isScanning && (
            <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-primary" />
          )}
        </h3>
        
        {isScanning && (
          <span className="text-[10px] font-black text-primary uppercase tracking-tighter">
            Live Scan Active
          </span>
        )}
      </div>

      <div className="h-[360px] w-full">
        <TopologyGraph devices={devices} />
      </div>

      <div className="absolute top-16 right-6 flex flex-col gap-2 pointer-events-none">
         <div className="flex items-center gap-2 bg-background/40 backdrop-blur-sm px-3 py-1.5 rounded-full border border-primary/10">
            <div className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.8)]" />
            <span className="text-[9px] font-bold text-foreground">NETWORK HUB</span>
         </div>
         <div className="flex items-center gap-2 bg-background/40 backdrop-blur-sm px-3 py-1.5 rounded-full border border-destructive/10">
            <div className="h-1.5 w-1.5 rounded-full bg-destructive animate-ping" />
            <span className="text-[9px] font-bold text-foreground">THREAT DETECTED</span>
         </div>
      </div>
    </div>
  );
}
