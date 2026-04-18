import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { Tables } from "@/integrations/supabase/types";

export type Alert = Tables<"alerts">;

/**
 * Real-time alerts hook scoped to the authenticated user.
 */
export function useSupabaseAlerts() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchAlerts = async () => {
      try {
        const { data, error } = await supabase
          .from("alerts")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });
          
        if (error) {
          console.error("Error fetching alerts:", error);
          throw error;
        }
        
        setAlerts(data ?? []);
      } catch (err: any) {
        console.error("Exception in fetchAlerts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();

    const channelId = Math.random().toString(36).substring(7);
    const channel = supabase
      .channel(`alerts-realtime-${channelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "alerts", filter: `user_id=eq.${user.id}` },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setAlerts((prev) => [payload.new as Alert, ...prev]);
          } else if (payload.eventType === "UPDATE") {
            setAlerts((prev) =>
              prev.map((a) => (a.id === (payload.new as Alert).id ? (payload.new as Alert) : a))
            );
          } else if (payload.eventType === "DELETE") {
            setAlerts((prev) => prev.filter((a) => a.id !== (payload.old as any).id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const markAlertRead = useCallback(async (id: string) => {
    await supabase.from("alerts").update({ read: true }).eq("id", id);
  }, []);

  const markAllRead = useCallback(async () => {
    if (!user) return;
    await supabase.from("alerts").update({ read: true }).eq("user_id", user.id).eq("read", false);
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  }, [user]);

  const unreadCount = alerts.filter((a) => !a.read).length;

  return { alerts, loading, markAlertRead, markAllRead, unreadCount };
}
