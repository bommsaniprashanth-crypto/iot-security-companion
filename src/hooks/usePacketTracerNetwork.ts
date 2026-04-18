import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { fetchPacketTracerExport } from "@/services/packetTracerBridge";
import type { Device } from "@/hooks/useSupabaseDevices";
import type {
  PacketTracerAttackKind,
  PacketTracerExportDevice,
  PacketTracerExportPayload,
  PacketTracerTopology,
} from "@/types/packet-tracer";

const POLL_MS = 3500;
const WS_PULSE_MS = 2000;

export interface PacketTracerLogLine {
  id: string;
  action: string;
  details?: string;
  category: string;
  created_at: string;
}

function stableScore(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 1000;
  return 62 + (h % 28);
}

function mapExportDeviceToDevice(d: PacketTracerExportDevice, userId: string): Device {
  const score = d.online ? stableScore(d.id) : 8;
  const status: Device["status"] = d.online ? "safe" : "critical";
  const now = new Date().toISOString();
  return {
    id: d.id,
    user_id: userId,
    name: d.name,
    ip_address: d.ip,
    type: d.type,
    status,
    security_score: score,
    manufacturer: d.manufacturer,
    firmware_version: d.firmware,
    last_scan: now,
    created_at: now,
    updated_at: now,
  };
}

function patchRisk(score: number, status: Device["status"]): Pick<Device, "status" | "security_score" | "last_scan" | "updated_at"> {
  const now = new Date().toISOString();
  return { status, security_score: score, last_scan: now, updated_at: now };
}

/**
 * Polls exported Packet Tracer JSON, maintains attack overlays, and simulates a WebSocket pulse for LIVE UI.
 */
export function usePacketTracerNetwork(enabled: boolean) {
  const { user } = useAuth();
  const userId = user?.id ?? "local";

  const [payload, setPayload] = useState<PacketTracerExportPayload | null>(null);
  const [patches, setPatches] = useState<Record<string, Partial<Device>>>({});
  const [attackedDeviceIds, setAttackedDeviceIds] = useState<string[]>([]);
  const [ghostDevice, setGhostDevice] = useState<Device | null>(null);
  const [logs, setLogs] = useState<PacketTracerLogLine[]>([]);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [pollError, setPollError] = useState<string | null>(null);
  const [wsPulse, setWsPulse] = useState(0);
  const [fetching, setFetching] = useState(false);

  const pushLog = useCallback((action: string, details: string | undefined, category: string) => {
    const line: PacketTracerLogLine = {
      id: `pt-log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      action,
      details,
      category,
      created_at: new Date().toISOString(),
    };
    setLogs((prev) => [line, ...prev].slice(0, 200));
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    const tick = async () => {
      setFetching(true);
      try {
        const data = await fetchPacketTracerExport();
        if (cancelled) return;
        setPayload(data);
        setLastSyncAt(new Date().toISOString());
        setPollError(null);
      } catch (e) {
        if (!cancelled) setPollError(e instanceof Error ? e.message : "Sync failed");
      } finally {
        if (!cancelled) setFetching(false);
      }
    };

    tick();
    const id = window.setInterval(tick, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const id = window.setInterval(() => setWsPulse((n) => n + 1), WS_PULSE_MS);
    return () => window.clearInterval(id);
  }, [enabled]);

  useEffect(() => {
    if (enabled) {
      pushLog("Packet Tracer bridge active", "Polling export + simulated WebSocket pulse (no native PT API)", "system");
    } else {
      setPayload(null);
      setPatches({});
      setAttackedDeviceIds([]);
      setGhostDevice(null);
      setLogs([]);
      setPollError(null);
    }
  }, [enabled, pushLog]);

  const devices = useMemo(() => {
    if (!payload) return [];
    return payload.devices.map((d) => {
      const base = mapExportDeviceToDevice(d, userId);
      const p = patches[base.id];
      return p ? { ...base, ...p } : base;
    });
  }, [payload, patches, userId]);

  const topology: PacketTracerTopology | null = payload?.topology ?? null;

  const runAttackSimulation = useCallback(
    (kind: PacketTracerAttackKind) => {
      const exportDevices = payload?.devices ?? [];
      if (exportDevices.length === 0) {
        pushLog("Attack simulation skipped", "No Packet Tracer export loaded yet — wait for sync.", "threat");
        return;
      }

      if (kind === "ping-flood") {
        const ex = exportDevices.find((d) => d.role === "camera") ?? exportDevices[0];
        const target = mapExportDeviceToDevice(ex, userId);
        setAttackedDeviceIds((prev) => Array.from(new Set([...prev, target.id])));
        setPatches((prev) => ({
          ...prev,
          [target.id]: { ...prev[target.id], ...patchRisk(Math.max(5, target.security_score - 48), "critical") },
        }));
        pushLog("Ping flood detected (Packet Tracer)", `ICMP storm targeting ${target.name} (${target.ip_address})`, "threat");
        return;
      }

      if (kind === "unauthorized-device") {
        const rogue: Device = {
          id: `pt-rogue-${Date.now()}`,
          user_id: userId,
          name: "Unknown device (unauthorized)",
          ip_address: "192.168.10.99",
          type: "industrial",
          status: "warning",
          security_score: 22,
          manufacturer: "Packet Tracer — unregistered MAC",
          firmware_version: "n/a",
          last_scan: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setGhostDevice(rogue);
        setAttackedDeviceIds((prev) => Array.from(new Set([...prev, rogue.id])));
        pushLog("Unauthorized device connected", "New STA joined the simulated WLAN without RADIUS approval", "threat");
        return;
      }

      if (kind === "weak-password") {
        const ex =
          exportDevices.find((d) => d.role === "smart-bulb") ??
          exportDevices[Math.floor(Math.random() * exportDevices.length)];
        const target = mapExportDeviceToDevice(ex, userId);
        setAttackedDeviceIds((prev) => Array.from(new Set([...prev, target.id])));
        setPatches((prev) => ({
          ...prev,
          [target.id]: { ...prev[target.id], ...patchRisk(Math.max(15, target.security_score - 28), "warning") },
        }));
        pushLog("Weak password attempt", `Telnet/HTTP login with default creds on ${target.name}`, "threat");
      }
    },
    [payload, userId, pushLog]
  );

  const displayDevices = useMemo(() => {
    if (!ghostDevice) return devices;
    if (devices.some((d) => d.id === ghostDevice.id)) return devices;
    return [...devices, ghostDevice];
  }, [devices, ghostDevice]);

  return {
    topology,
    devices: displayDevices,
    attackedDeviceIds,
    logs,
    lastSyncAt,
    pollError,
    wsPulse,
    fetching,
    runAttackSimulation,
    pushLog,
  };
}
