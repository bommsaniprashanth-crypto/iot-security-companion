/**
 * Cisco Packet Tracer bridge (simulated).
 *
 * IMPORTANT: Packet Tracer has no official REST/WebSocket API for live telemetry.
 * This module simulates what a real integration would look like:
 * 1. Drop an exported JSON file into `public/packet-tracer-export.json`, or run `npm run pt:watch` and save `packet-tracer-export.json` into `pt-inbox/` (auto-copied to `public/`).
 * 2. Poll that endpoint on an interval (feels real-time when the file updates).
 * 3. Optionally replace polling with WebSockets once a backend ingests exports/logs.
 *
 * In a lab workflow you can: Simulation → export stats / copy device table → save as JSON → app picks it up on next poll.
 */

import type { PacketTracerExportPayload } from "@/types/packet-tracer";

const DEFAULT_EXPORT_PATH = "/packet-tracer-export.json";

export async function fetchPacketTracerExport(baseUrl = DEFAULT_EXPORT_PATH): Promise<PacketTracerExportPayload> {
  const res = await fetch(`${baseUrl}?t=${Date.now()}`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Packet Tracer export fetch failed: ${res.status}`);
  }
  return res.json() as Promise<PacketTracerExportPayload>;
}
