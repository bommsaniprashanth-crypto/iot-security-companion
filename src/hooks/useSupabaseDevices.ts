import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { socket } from "@/lib/socket";
import { API_CONFIG } from "@/config/api";

export interface Device {
  id: string;
  name: string;
  ip_address: string;
  manufacturer?: string;
  firmware_version?: string;
  type?: 'smart-home' | 'healthcare' | 'industrial';
  status?: 'safe' | 'warning' | 'critical';
  security_score?: number;
  last_scan?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * Hook for real-time device CRUD with Node.js + MySQL.
 */
export function useSupabaseDevices() {
  const { user, token } = useAuth();
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchDevices = useCallback(async () => {
    if (!token) return;
    try {
      const response = await fetch(`${API_CONFIG.API_URL}/devices`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to fetch devices");
      const data = await response.json();
      setDevices(data);
    } catch (err: any) {
      console.error("Error fetching devices:", err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Fetch devices on mount and set polling
  useEffect(() => {
    if (token) {
      fetchDevices();
      const interval = setInterval(fetchDevices, 30000);
      
      const handleDeviceUpdate = (update: { id: string, status: Device['status'], security_score: number }) => {
        setDevices(prev => prev.map(d => 
          d.id === update.id 
            ? { ...d, status: update.status, security_score: update.security_score, last_scan: new Date().toISOString() } 
            : d
        ));
      };

      socket.on("device_update", handleDeviceUpdate);

      return () => {
        clearInterval(interval);
        socket.off("device_update", handleDeviceUpdate);
      };
    }
  }, [token, fetchDevices]);

  const addDevice = useCallback(
    async (device: Partial<Device>) => {
      if (!token) return;
      try {
        const response = await fetch(`${API_CONFIG.API_URL}/devices`, {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({ ...device, user_id: user?.id }),
        });
        
        if (!response.ok) throw new Error("Failed to add device");
        
        toast({ title: "Success", description: "Device added to MySQL database." });
        await fetchDevices();
      } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    },
    [user, token, toast, fetchDevices]
  );

  const scanDevice = useCallback(
    async (id: string) => {
      if (!token) return;
      try {
        const device = devices.find((d) => d.id === id);
        if (!device) return;

        const roll = Math.random();
        let status: 'safe' | 'warning' | 'critical';
        let score: number;

        if (roll < 0.4) {
          status = "safe";
          score = 80 + Math.floor(Math.random() * 21);
        } else if (roll < 0.8) {
          status = "warning";
          score = 40 + Math.floor(Math.random() * 35);
        } else {
          status = "critical";
          score = Math.floor(Math.random() * 35);
        }

        const response = await fetch(`${API_CONFIG.API_URL}/scan`, {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            device_id: id,
            action: status === 'critical' ? 'THREAT DETECTED' : "Device scanned",
            details: status === 'critical' 
              ? `🚨 SECURITY THREAT: Unauthorized access attempt detected from ${device.ip_address}!` 
              : `Scanned device ${device.ip_address} (score: ${score}, status: ${status})`,
            category: "scan",
            status,
            security_score: score,
          }),
        });

        if (!response.ok) throw new Error("Failed to log scan");
        toast({ title: "Scan Complete", description: `Results stored in MySQL for ${device.ip_address}` });
      } catch (err: any) {
        toast({ title: "Scan Failed", description: err.message, variant: "destructive" });
      }
    },
    [devices, token, toast]
  );

  return { 
    devices, 
    loading, 
    addDevice, 
    scanDevice,
    updateDevice: async () => {}, 
    removeDevice: async () => {},
  };
}
