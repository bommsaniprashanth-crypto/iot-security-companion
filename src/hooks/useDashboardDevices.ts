import { useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { useSimulationMode } from "@/context/SimulationModeContext";
import { useSupabaseDevices } from "@/hooks/useSupabaseDevices";
import { usePacketTracerNetwork } from "@/hooks/usePacketTracerNetwork";
import { createDummyDashboardDevices } from "@/data/dummy-network-devices";
import type { Device } from "@/hooks/useSupabaseDevices";

/**
 * Chooses device source: Packet Tracer export (simulation ON) or Supabase, with demo fallback when DB is empty.
 */
export function useDashboardDevices() {
  const { packetTracerMode } = useSimulationMode();
  const { user } = useAuth();
  const supa = useSupabaseDevices();
  const pt = usePacketTracerNetwork(packetTracerMode);

  const devices: Device[] = useMemo(() => {
    if (packetTracerMode) return pt.devices;
    if (supa.devices.length > 0) return supa.devices;
    if (user) return createDummyDashboardDevices(user.id, new Date().toISOString());
    return [];
  }, [packetTracerMode, pt.devices, supa.devices, user]);

  const loading = useMemo(() => {
    if (packetTracerMode) return pt.fetching && !pt.pollError && pt.devices.length === 0;
    return supa.loading;
  }, [packetTracerMode, pt.fetching, pt.pollError, pt.devices.length, supa.loading]);

  return {
    devices,
    loading,
    packetTracerMode,
    pt,
    supa,
  };
}
