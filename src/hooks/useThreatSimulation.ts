import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { Device } from "@/hooks/useSupabaseDevices";

const threats = [
  { message: "🔓 Unauthorized access attempt detected", severity: "critical" as const },
  { message: "🌊 DDoS attack pattern identified", severity: "critical" as const },
  { message: "🔑 Brute-force login attempt detected", severity: "warning" as const },
  { message: "📡 Unknown device connected to network", severity: "warning" as const },
  { message: "⚠️ Weak encryption protocol in use", severity: "warning" as const },
  { message: "🛡️ Firewall rule bypassed", severity: "critical" as const },
  { message: "📊 Unusual data exfiltration pattern", severity: "critical" as const },
  { message: "🔄 Outdated TLS certificate detected", severity: "warning" as const },
];

/**
 * Simulates real-world threats every 15-30 seconds.
 * Picks a random device and generates alerts + status changes.
 */
export function useThreatSimulation(devices: Device[], enabled: boolean) {
  const { user } = useAuth();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!enabled || !user || devices.length === 0) return;

    const simulate = async () => {
      const device = devices[Math.floor(Math.random() * devices.length)];
      const threat = threats[Math.floor(Math.random() * threats.length)];

      // Insert alert
      await supabase.from("alerts").insert({
        user_id: user.id,
        device_id: device.id,
        device_name: device.name,
        message: `${threat.message} on ${device.name}`,
        severity: threat.severity,
      });

      // Randomly update device status
      if (Math.random() > 0.5) {
        const newScore = threat.severity === "critical"
          ? Math.max(0, device.security_score - Math.floor(Math.random() * 20))
          : Math.max(0, device.security_score - Math.floor(Math.random() * 10));

        await supabase.from("devices").update({
          status: threat.severity,
          security_score: newScore,
        }).eq("id", device.id);
      }

      // Log the event
      await supabase.from("activity_logs").insert({
        user_id: user.id,
        action: "Threat detected",
        details: `${threat.message} on ${device.name}`,
        category: "threat",
      });
    };

    // Run every 15-30 seconds
    const getDelay = () => 15000 + Math.random() * 15000;

    const scheduleNext = () => {
      intervalRef.current = setTimeout(() => {
        simulate();
        scheduleNext();
      }, getDelay());
    };

    scheduleNext();

    return () => {
      if (intervalRef.current) clearTimeout(intervalRef.current);
    };
  }, [enabled, user, devices.length]); // only re-run when device count or enabled changes
}
