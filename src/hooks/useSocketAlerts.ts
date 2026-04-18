import { useEffect } from "react";
import { socket } from "@/lib/socket";
import { useToast } from "@/hooks/use-toast";

/**
 * Hook to listen for real-time security alerts via Socket.io.
 * When an "alert" event is received from the server, it displays a toast notification.
 */
export function useSocketAlerts() {
  const { toast } = useToast();

  useEffect(() => {
    // 1. Connection Event
    socket.on("connect", () => {
      console.log("🟢 Connected to Real-time Security Server");
    });

    socket.on("disconnect", () => {
      console.log("🔴 Disconnected from Security Server");
    });

    // 2. Security Alert Event
    socket.on("alert", (data: { ip: string; message: string; timestamp: string }) => {
      console.log("🚨 REAL-TIME ALERT RECEIVED:", data);
      
      toast({
        title: "⚠️ CRITICAL THREAT DETECTED",
        description: `${data.message} from IP: ${data.ip}`,
        variant: "destructive",
        duration: 10000, // Show for 10 seconds
      });

      // Optional: Add a sound effect or browser notification here
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("SECURITY ALERT", {
          body: `${data.message} from ${data.ip}`,
          icon: "/favicon.ico",
        });
      }
    });

    // Cleanup on unmount
    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("alert");
    };
  }, [toast]);

  // Request browser notification permission on mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);
}
