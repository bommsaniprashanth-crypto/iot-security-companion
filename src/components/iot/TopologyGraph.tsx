import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Device } from "@/hooks/useSupabaseDevices";
import { Cpu, ShieldAlert, Heart, Factory, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface Node extends Device {
  x: number;
  y: number;
}

interface TopologyGraphProps {
  devices: Device[];
  onSelectDevice?: (device: Device) => void;
}

/**
 * A real-time, interactive, force-directed network topology graph.
 * Renders devices as nodes and simulates spiritual connections.
 */
export function TopologyGraph({ devices, onSelectDevice }: TopologyGraphProps) {
  // 1. Initial State for Nodes (Center of the SVG)
  const [nodes, setNodes] = useState<Node[]>([]);
  const width = 600;
  const height = 400;

  useEffect(() => {
    // Sync devices to nodes, preserving positions for existing devices
    setNodes((prevNodes) => {
      return devices.map((d) => {
        const existing = prevNodes.find((n) => n.id === d.id);
        if (existing) return { ...d, x: existing.x, y: existing.y };
        
        // Random placement for new devices
        return {
          ...d,
          x: width / 2 + (Math.random() - 0.5) * 200,
          y: height / 2 + (Math.random() - 0.5) * 200,
        };
      });
    });
  }, [devices]);

  // 2. Simple Force Simulation (Physics Step)
  useEffect(() => {
    const interval = setInterval(() => {
      setNodes((prev) => {
        return prev.map((node, i) => {
          let dx = 0;
          let dy = 0;

          // Repulsion from other nodes
          prev.forEach((other, j) => {
            if (i === j) return;
            const distSq = Math.pow(other.x - node.x, 2) + Math.pow(other.y - node.y, 2);
            const dist = Math.sqrt(distSq) || 1;
            const force = 1000 / distSq;
            dx -= (force * (other.x - node.x)) / dist;
            dy -= (force * (other.y - node.y)) / dist;
          });

          // Attraction to center
          dx += (width / 2 - node.x) * 0.02;
          dy += (height / 2 - node.y) * 0.02;

          return {
            ...node,
            x: Math.max(50, Math.min(width - 50, node.x + dx)),
            y: Math.max(50, Math.min(height - 50, node.y + dy)),
          };
        });
      });
    }, 33); // ~30fps

    return () => clearInterval(interval);
  }, []);

  const getIcon = (type?: string) => {
    switch (type) {
      case "healthcare": return Heart;
      case "industrial": return Factory;
      default: return Cpu;
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl bg-card/30 p-4 border shadow-inner">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      >
        {/* Draw Edges to Center Hub */}
        <g opacity="0.1">
          {nodes.map((node) => (
            <line
              key={`edge-${node.id}`}
              x1={width / 2}
              y1={height / 2}
              x2={node.x}
              y2={node.y}
              stroke="currentColor"
              strokeWidth="1"
              className="text-primary"
            />
          ))}
        </g>

        {/* Central Hub */}
        <circle
          cx={width / 2}
          cy={height / 2}
          r="12"
          className="fill-primary/20 stroke-primary stroke-2"
        />
        <ShieldCheck
          x={width / 2 - 8}
          y={height / 2 - 8}
          width="16"
          height="16"
          className="text-primary"
        />

        {/* Device Nodes */}
        <AnimatePresence>
          {nodes.map((node) => {
            const Icon = getIcon(node.type);
            const isCritical = node.status === "critical";
            const isWarning = node.status === "warning";

            return (
              <motion.g
                key={node.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ x: node.x, y: node.y, scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 100, damping: 15 }}
                onClick={() => onSelectDevice?.(node)}
                className="cursor-pointer group"
              >
                {/* Threat Pulse Effect */}
                {isCritical && (
                  <circle r="25" className="fill-destructive/20 animate-ping opacity-75" />
                )}
                
                {/* Node Circle */}
                <circle
                  r="18"
                  className={cn(
                    "transition-all duration-300",
                    isCritical ? "fill-destructive shadow-[0_0_15px_rgba(239,68,68,0.5)]" :
                    isWarning ? "fill-warning" : "fill-card stroke-primary/30",
                    "stroke-2 group-hover:stroke-primary"
                  )}
                />

                {/* Device Icon */}
                <Icon
                  x="-10"
                  y="-10"
                  width="20"
                  height="20"
                  className={cn(
                    "transition-colors",
                    isCritical || isWarning ? "text-background" : "text-primary"
                  )}
                />

                {/* Device Label */}
                <text
                  y="30"
                  textAnchor="middle"
                  className="fill-muted-foreground text-[10px] font-bold uppercase tracking-widest hidden group-hover:block"
                >
                  {node.ip_address}
                </text>
              </motion.g>
            );
          })}
        </AnimatePresence>
      </svg>

      <div className="absolute bottom-4 left-4 flex gap-4 text-[10px] uppercase font-bold text-muted-foreground">
        <div className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-primary" /> Hub</div>
        <div className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-safe border" /> Safe</div>
        <div className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-destructive animate-pulse" /> Threat</div>
      </div>
    </div>
  );
}
