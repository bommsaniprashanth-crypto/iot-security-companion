import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSimulationMode } from "@/context/SimulationModeContext";
import type { PacketTracerAttackKind } from "@/types/packet-tracer";
import { Activity, Radio, ShieldAlert, Zap } from "lucide-react";
import { motion } from "framer-motion";

interface PacketTracerToolbarProps {
  onRunAttack: (kind: PacketTracerAttackKind) => void;
  lastSyncAt: string | null;
  pollError: string | null;
  wsPulse: number;
  disabled?: boolean;
}

/**
 * Demo Mode toggle + attack triggers. Packet Tracer has no API — attacks are scripted overlays on exported inventory.
 */
export function PacketTracerToolbar({
  onRunAttack,
  lastSyncAt,
  pollError,
  wsPulse,
  disabled,
}: PacketTracerToolbarProps) {
  const { packetTracerMode, setPacketTracerMode } = useSimulationMode();

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4 rounded-xl border border-primary/20 bg-gradient-to-br from-primary/5 via-card to-card p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <Radio className="h-5 w-5 text-primary" />
          <div>
            <Label htmlFor="pt-mode" className="text-sm font-semibold text-foreground">
              Simulation mode (Packet Tracer bridge)
            </Label>
            <p className="text-xs text-muted-foreground">
              ON = poll exported JSON + live overlays · OFF = database + demo fallback
            </p>
          </div>
          <Switch
            id="pt-mode"
            checked={packetTracerMode}
            onCheckedChange={setPacketTracerMode}
            className="data-[state=checked]:bg-primary"
          />
        </div>
        {packetTracerMode && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="relative flex h-2 w-2">
              <span
                className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60"
                key={wsPulse}
              />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="font-mono tabular-nums">
              Sync {lastSyncAt ? new Date(lastSyncAt).toLocaleTimeString() : "…"}
            </span>
            {pollError && <span className="text-destructive">({pollError})</span>}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="gap-2 shadow-lg shadow-destructive/20"
              disabled={disabled || !packetTracerMode}
            >
              <Zap className="h-4 w-4" />
              Run attack simulation
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem onClick={() => onRunAttack("ping-flood")}>
              <Activity className="mr-2 h-4 w-4" />
              Ping flood (DDoS-like)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onRunAttack("unauthorized-device")}>
              <ShieldAlert className="mr-2 h-4 w-4" />
              Unauthorized device
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onRunAttack("weak-password")}>
              <ShieldAlert className="mr-2 h-4 w-4" />
              Weak password access
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.div>
  );
}
