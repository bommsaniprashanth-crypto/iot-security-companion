import { useSupabaseDevices } from "@/hooks/useSupabaseDevices";
import { DeviceCard } from "@/components/iot/DeviceCard";
import { AddDeviceDialog } from "@/components/iot/AddDeviceDialog";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/**
 * Devices page — view, filter, and manage IoT devices.
 */
export default function DevicesPage() {
  const { devices, loading } = useSupabaseDevices();
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");

  const filtered = devices.filter((d) => {
    if (filterStatus !== "all" && d.status !== filterStatus) return false;
    if (filterType !== "all" && d.type !== filterType) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gradient-primary">IoT Devices</h1>
          <p className="mt-1 text-sm text-muted-foreground">{devices.length} devices registered</p>
        </div>
        <AddDeviceDialog />
      </motion.div>

      <div className="flex flex-wrap gap-3">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-36 border-border bg-secondary text-foreground">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="border-border bg-card">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="safe">Safe</SelectItem>
            <SelectItem value="warning">Risky</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-40 border-border bg-secondary text-foreground">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent className="border-border bg-card">
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="smart-home">Smart Home</SelectItem>
            <SelectItem value="healthcare">Healthcare</SelectItem>
            <SelectItem value="industrial">Industrial</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {filtered.map((device) => (
            <DeviceCard key={device.id} device={device} />
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="rounded-lg border bg-card p-12 text-center">
          <p className="text-muted-foreground">No devices match your filters.</p>
        </div>
      )}
    </div>
  );
}
