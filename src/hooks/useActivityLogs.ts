import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";

export interface ActivityLog {
  id: number;
  device_id?: string;
  action: string;
  details?: string;
  category: string;
  created_at: string;
  user_id?: string;
  ip_address?: string;
  device_name?: string;
  current_status?: string;
}

import { socket } from "@/lib/socket";
import { API_CONFIG } from "@/config/api";

/**
 * Real-time activity logs hook using Node.js + MySQL.
 */
export function useActivityLogs() {
  const { user, token } = useAuth();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    if (!token) return;
    try {
      const response = await fetch(`${API_CONFIG.API_URL}/logs`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to fetch logs");
      const data = await response.json();
      setLogs(data);
    } catch (err: any) {
      console.error("Error fetching logs:", err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchLogs();
      socket.on("cisco_log", (newLog: ActivityLog) => {
        setLogs((prev) => [newLog, ...prev]);
      });
      const interval = setInterval(fetchLogs, 10000);
      return () => {
        socket.off("cisco_log");
        clearInterval(interval);
      };
    }
  }, [token, fetchLogs]);

  const addLog = useCallback(
    async (action: string, details?: string, category = "system") => {
      if (!token) return;
      try {
        const response = await fetch(`${API_CONFIG.API_URL}/logs`, {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            action,
            details,
            category,
            user_id: user?.id,
          }),
        });
        if (!response.ok) throw new Error("Failed to add log");
        fetchLogs(); 
      } catch (err: any) {
        console.error("Error adding log:", err);
      }
    },
    [user, token, fetchLogs]
  );

  return { logs, loading, addLog };
}
