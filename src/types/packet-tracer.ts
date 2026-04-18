/**
 * Types for data that *would* come from Cisco Packet Tracer via export/manual sync.
 * Packet Tracer does not expose a public HTTP API — integrations are typically:
 * - exported scenario / activity logs
 * - screenshots + manual inventory
 * - third-party automation (outside PT) reading PC command history
 */

export type PacketTracerDeviceRole = "camera" | "smart-bulb" | "sensor" | "laptop" | "other";

export interface PacketTracerExportDevice {
  id: string;
  name: string;
  ip: string;
  role: PacketTracerDeviceRole;
  type: "smart-home" | "healthcare" | "industrial";
  online: boolean;
  manufacturer: string;
  firmware: string;
}

export interface PacketTracerTopology {
  router: { name: string; ip: string };
  switch: { name: string; ip: string };
  network: string;
  vlanId?: string;
}

export interface PacketTracerExportPayload {
  source?: string;
  exportedAt?: string;
  topology: PacketTracerTopology;
  devices: PacketTracerExportDevice[];
}

export type PacketTracerAttackKind = "ping-flood" | "unauthorized-device" | "weak-password";
