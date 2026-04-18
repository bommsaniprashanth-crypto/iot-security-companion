import type { Device } from "@/hooks/useSupabaseDevices";

/** Built-in demo devices when Packet Tracer mode is OFF and the database has no rows yet. */
export function createDummyDashboardDevices(userId: string, now: string): Device[] {
  return [
    {
      id: "demo-router-client",
      user_id: userId,
      name: "Demo Smart Plug",
      ip_address: "192.168.0.105",
      type: "smart-home",
      status: "safe",
      security_score: 88,
      manufacturer: "Demo IoT",
      firmware_version: "1.2.0",
      last_scan: now,
      created_at: now,
      updated_at: now,
    },
    {
      id: "demo-sensor-client",
      user_id: userId,
      name: "Demo Motion Sensor",
      ip_address: "192.168.0.112",
      type: "smart-home",
      status: "warning",
      security_score: 52,
      manufacturer: "Demo IoT",
      firmware_version: "0.9.4",
      last_scan: now,
      created_at: now,
      updated_at: now,
    },
  ];
}
