import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { socket } from "@/lib/socket";

// 🌍 Mock Geo-IP mapping for demo purposes
const MOCK_COORD_MAP: Record<string, [number, number]> = {
  "192.168.1.1": [34.0522, -118.2437], // Los Angeles
  "10.0.0.1": [40.7128, -74.006],    // New York
  "172.16.0.1": [51.5074, -0.1278],   // London
  "default": [20, 0]                   // Atlantic Ocean
};

// 🎨 Custom Pulse Icon for Leaflet
const pulseIcon = new L.DivIcon({
  className: "threat-pulse-icon",
  html: `<div class="animate-ping absolute inline-flex h-4 w-4 rounded-full bg-red-500 opacity-75"></div>
         <div class="relative inline-flex rounded-full h-4 w-4 bg-red-600"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

interface AttackEvent {
  ip: string;
  lat: number;
  lng: number;
  message: string;
  timestamp: string;
}

/**
 * Real-time Attack Map Component
 * Displays incoming threats on a world map with pulsing markers.
 */
export const AttackMap: React.FC = () => {
  const [attacks, setAttacks] = useState<AttackEvent[]>([]);

  useEffect(() => {
    // 🛰️ Listen for real-time Cisco logs
    socket.on("cisco_log", (data: any) => {
      const coords = MOCK_COORD_MAP[data.ip] || [
        Math.random() * 100 - 50, 
        Math.random() * 200 - 100
      ];
      
      const newAttack: AttackEvent = {
        ip: data.ip,
        lat: coords[0],
        lng: coords[1],
        message: data.message,
        timestamp: data.timestamp
      };

      setAttacks((prev) => [newAttack, ...prev.slice(0, 10)]); // Keep last 10 attacks
    });

    return () => {
      socket.off("cisco_log");
    };
  }, []);

  return (
    <div className="relative h-[400px] w-full overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
      <div className="absolute left-4 top-4 z-[1000] rounded-md bg-background/80 p-2 text-[10px] font-mono text-muted-foreground border shadow-sm">
        📍 SOC REAL-TIME ATTACK CAPTURE
      </div>
      
      <MapContainer 
        center={[20, 0]} 
        zoom={2} 
        style={{ height: "100%", width: "100%", background: "#0D1117" }}
        zoomControl={false}
        attributionControl={false}
      >
        {/* 🗺️ Using CartoDB Dark Matter for a professional SOC feel */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {attacks.map((attack, idx) => (
          <React.Fragment key={`${attack.ip}-${idx}`}>
            <Marker position={[attack.lat, attack.lng]} icon={pulseIcon}>
              <Popup className="soc-popup">
                <div className="font-mono text-xs">
                  <p className="font-bold text-red-500 uppercase">Suspicious Activity</p>
                  <p className="mt-1">Source: {attack.ip}</p>
                  <p className="text-muted-foreground">{attack.message}</p>
                </div>
              </Popup>
            </Marker>
            <Circle 
              center={[attack.lat, attack.lng]} 
              radius={200000} 
              pathOptions={{ color: 'red', fillColor: 'red', fillOpacity: 0.1 }} 
            />
          </React.Fragment>
        ))}
      </MapContainer>
    </div>
  );
};
