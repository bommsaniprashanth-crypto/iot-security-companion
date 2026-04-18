import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSupabaseDevices } from "@/hooks/useSupabaseDevices";
import { Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";

type DeviceType = "smart-home" | "healthcare" | "industrial";

/**
 * Dialog form for adding a new IoT device.
 */
export function AddDeviceDialog() {
  const { addDevice } = useSupabaseDevices();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<DeviceType>("smart-home");
  const [ip, setIp] = useState("");
  const [firmware, setFirmware] = useState("");
  const [manufacturer, setManufacturer] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !ip.trim()) {
      toast.error("Please fill in device name and IP address.");
      return;
    }

    const ipPattern = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipPattern.test(ip.trim())) {
      toast.error("Please enter a valid IP address.");
      return;
    }

    setLoading(true);
    try {
      await addDevice({
        name: name.trim(),
        type,
        ip_address: ip.trim(),
        firmware_version: firmware.trim() || "1.0.0",
        manufacturer: manufacturer.trim() || "Unknown",
      });
      toast.success(`${name.trim()} added successfully!`);
      setName("");
      setIp("");
      setFirmware("");
      setManufacturer("");
      setOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to add device.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" />
          Add Device
        </Button>
      </DialogTrigger>
      <DialogContent className="border-primary/20 bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-foreground">Add IoT Device</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="device-name" className="text-muted-foreground">Device Name</Label>
            <Input id="device-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Smart Thermostat" className="mt-1 border-border bg-secondary text-foreground placeholder:text-muted-foreground" />
          </div>
          <div>
            <Label htmlFor="device-type" className="text-muted-foreground">Device Type</Label>
            <Select value={type} onValueChange={(v) => setType(v as DeviceType)}>
              <SelectTrigger className="mt-1 border-border bg-secondary text-foreground">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-border bg-card">
                <SelectItem value="smart-home">Smart Home</SelectItem>
                <SelectItem value="healthcare">Healthcare</SelectItem>
                <SelectItem value="industrial">Industrial</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="device-ip" className="text-muted-foreground">IP Address</Label>
            <Input id="device-ip" value={ip} onChange={(e) => setIp(e.target.value)} placeholder="e.g. 192.168.1.100" className="mt-1 border-border bg-secondary text-foreground placeholder:text-muted-foreground" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="device-firmware" className="text-muted-foreground">Firmware</Label>
              <Input id="device-firmware" value={firmware} onChange={(e) => setFirmware(e.target.value)} placeholder="e.g. 2.1.0" className="mt-1 border-border bg-secondary text-foreground placeholder:text-muted-foreground" />
            </div>
            <div>
              <Label htmlFor="device-mfr" className="text-muted-foreground">Manufacturer</Label>
              <Input id="device-mfr" value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} placeholder="e.g. NestTech" className="mt-1 border-border bg-secondary text-foreground placeholder:text-muted-foreground" />
            </div>
          </div>
          <Button type="submit" disabled={loading} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Device
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
