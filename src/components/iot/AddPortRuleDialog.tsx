import { useState } from "react";
import { Device } from "@/hooks/useSupabaseDevices";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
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
import { Plus, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

interface AddPortRuleDialogProps {
  devices: Device[];
  onAddRule: (rule: {
    deviceId: string;
    deviceName: string;
    externalPort: number;
    internalPort: number;
    protocol: "TCP" | "UDP";
  }) => void;
}

/**
 * Add Port Rule Dialog — allowing users to configure new forwarding rules.
 */
export function AddPortRuleDialog({ devices, onAddRule }: AddPortRuleDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [externalPort, setExternalPort] = useState("");
  const [internalPort, setInternalPort] = useState("");
  const [protocol, setProtocol] = useState<"TCP" | "UDP">("TCP");

  const handleAdd = () => {
    if (!selectedDeviceId || !externalPort || !internalPort) {
      toast.error("Please fill all fields.");
      return;
    }

    const extPort = parseInt(externalPort);
    const intPort = parseInt(internalPort);

    if (isNaN(extPort) || isNaN(intPort) || extPort < 1 || extPort > 65535 || intPort < 1 || intPort > 65535) {
      toast.error("Port must be between 1 and 65535.");
      return;
    }

    const device = devices.find((d) => d.id === selectedDeviceId);
    if (!device) return;

    onAddRule({
      deviceId: selectedDeviceId,
      deviceName: device.name,
      externalPort: extPort,
      internalPort: intPort,
      protocol,
    });

    // Reset and close
    setOpen(false);
    setSelectedDeviceId("");
    setExternalPort("");
    setInternalPort("");
    setProtocol("TCP");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-2 bg-primary text-primary-foreground">
          <Plus className="h-4 w-4" /> Add Rule
        </Button>
      </DialogTrigger>
      <DialogContent className="border-border bg-card">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display text-lg">
            <ShieldAlert className="h-5 w-5 text-primary" />
            Forward New Port
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="device" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Select Target Device</Label>
            <Select value={selectedDeviceId} onValueChange={setSelectedDeviceId}>
              <SelectTrigger id="device" className="border-border bg-secondary text-foreground">
                <SelectValue placeholder="Choose device..." />
              </SelectTrigger>
              <SelectContent className="border-border bg-card">
                {devices.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name} ({d.ip_address})
                  </SelectItem>
                ))}
                {devices.length === 0 && (
                  <p className="p-2 text-center text-xs text-muted-foreground italic">No devices found.</p>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="extPort" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">External Port</Label>
              <Input
                id="extPort"
                type="number"
                placeholder="e.g. 8080"
                value={externalPort}
                onChange={(e) => setExternalPort(e.target.value)}
                className="border-border bg-secondary text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="intPort" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Internal Port</Label>
              <Input
                id="intPort"
                type="number"
                placeholder="e.g. 80"
                value={internalPort}
                onChange={(e) => setInternalPort(e.target.value)}
                className="border-border bg-secondary text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="protocol" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Protocol</Label>
            <Select value={protocol} onValueChange={(val: "TCP" | "UDP") => setProtocol(val)}>
              <SelectTrigger id="protocol" className="border-border bg-secondary text-foreground">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-border bg-card">
                <SelectItem value="TCP">TCP</SelectItem>
                <SelectItem value="UDP">UDP</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)} className="text-foreground">Cancel</Button>
          <Button onClick={handleAdd} className="bg-primary text-primary-foreground">Confirm Forwarding</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
