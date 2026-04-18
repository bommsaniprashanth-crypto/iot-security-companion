import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_CONFIG } from "@/config/api";

export interface Vulnerability {
  id: string;
  cve: string;
  title: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  description: string;
  recommendation: string;
}

/**
 * Fetches vulnerabilities for a specific device or all devices.
 */
export function useVulnerabilities(deviceId?: string) {
  const { token } = useAuth();
  const [vulnerabilities, setVulnerabilities] = useState<Vulnerability[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;

    const fetchVulnerabilities = async () => {
      try {
        const url = deviceId 
          ? `${API_CONFIG.API_URL}/vulnerabilities/${deviceId}`
          : `${API_CONFIG.API_URL}/vulnerabilities/all`; 
          
        const response = await fetch(url, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          setVulnerabilities(data);
        }
      } catch (err) {
        console.error("❌ Failed to fetch vulnerabilities:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchVulnerabilities();
  }, [token, deviceId]);

  return { vulnerabilities, loading };
}
