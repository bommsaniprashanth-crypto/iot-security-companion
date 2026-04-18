import { useState, useCallback } from "react";
import { Device } from "@/hooks/useSupabaseDevices";
import { AddPortRuleDialog } from "./AddPortRuleDialog";
import { Button } from "@/components/ui/button";
import { 
  Globe, 
  Trash2, 
  ShieldAlert, 
  ShieldCheck, 
  Network,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useActivityLogs } from "@/hooks/useActivityLogs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";

interface PortRule {
  id: string;
  deviceId: string;
  deviceName: string;
  externalPort: number;
  internalPort: number;
  protocol: "TCP" | "UDP";
  risk: "safe" | "warning" | "critical";
}

interface PortForwardingManagerProps {
  devices: Device[];
}

/**
 * Port Forwarding Manager — handles the simulation of port forwarding configuration and security analysis.
 */
export function PortForwardingManager({ devices }: PortForwardingManagerProps) {
  const { user } = useAuth();
  const { addLog } = useActivityLogs();
  const [rules, setRules] = useState<PortRule[]>([]);

  const analyzePortRisk = (port: number): "safe" | "warning" | "critical" => {
    const criticalPorts = [21, 23, 502, 3389, 445, 139, 5432, 3306];
    const warningPorts = [80, 8080, 22, 5900];
    
    if (criticalPorts.includes(port)) return "critical";
    if (warningPorts.includes(port)) return "warning";
    return "safe";
  };

  const handleAddRule = useCallback(async (newRule: Omit<PortRule, "id" | "risk">) => {
    const risk = analyzePortRisk(newRule.internalPort);
    const rule: PortRule = {
      ...newRule,
      id: Math.random().toString(36).substring(7),
      risk,
    };

    setRules(prev => [...prev, rule]);
    toast.success(`Port ${rule.externalPort} forwarded to ${rule.deviceName}.`);
    
    // Log the event
    await addLog(
      `Port Forwarding Rule Added`,
      `Forwarding ${rule.externalPort} (External) to ${rule.internalPort} (Internal) on ${rule.deviceName}. Risk: ${risk.toUpperCase()}`,
      "system"
    );

    // If critical, trigger a simulated security alert
    if (risk === "critical" && user) {
      toast.error(`⚠️ Security Alert: Forwarding port ${rule.internalPort} is highly dangerous!`, {
        duration: 5000,
      });

      // Insert real alert into DB for demo
      await supabase.from("alerts").insert({
        user_id: user.id,
        device_id: rule.deviceId,
        device_name: rule.deviceName,
        message: `CRITICAL: Port ${rule.internalPort} is now exposed to the internet. This port is commonly exploited by automated botnets.`,
        severity: "critical",
      });
    }
  }, [addLog, user]);

  const removeRule = useCallback(async (id: string) => {
    const rule = rules.find(r => r.id === id);
    if (!rule) return;

    setRules(prev => prev.filter(r => r.id !== id));
    toast.info(`Port forwarding rule for ${rule.deviceName} removed.`);
    
    await addLog(
      `Port Forwarding Rule Removed`,
      `Stopped forwarding port ${rule.externalPort} to ${rule.deviceName}.`,
      "system"
    );
  }, [rules, addLog]);

  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm overflow-hidden relative">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <Globe className="h-4 w-4 text-primary" /> Port Forwarding Management
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">Expose local services securely via the hub</p>
        </div>
        <AddPortRuleDialog devices={devices} onAddRule={handleAddRule} />
      </div>

      <div className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="p-4 font-display font-bold">Rule Mapping</th>
              <th className="p-4 font-display font-bold">Device</th>
              <th className="p-4 font-display font-bold text-center">Status / Risk</th>
              <th className="p-4 font-display font-bold text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {rules.map((rule) => {
                const isCritical = rule.risk === "critical";
                const isWarning = rule.risk === "warning";

                return (
                  <motion.tr 
                    key={rule.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="border-b border-border/50 group last:border-0 hover:bg-accent/20 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-foreground">{rule.externalPort}</span>
                        <Network className="h-3 w-3 text-muted-foreground rotate-90" />
                        <span className="font-display text-muted-foreground">{rule.internalPort}</span>
                        <span className="text-[10px] bg-secondary px-1.5 py-0.5 rounded text-muted-foreground font-bold">{rule.protocol}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-medium text-foreground">{rule.deviceName}</p>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex justify-center flex-col items-center gap-1">
                        {isCritical ? (
                          <div className="flex items-center gap-1.5 text-status-critical font-bold text-[10px] uppercase">
                            <ShieldAlert className="h-3 w-3" /> Critical Security Risk
                          </div>
                        ) : isWarning ? (
                          <div className="flex items-center gap-1.5 text-status-warning font-bold text-[10px] uppercase">
                            <Info className="h-3 w-3" /> High Risk Detected
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-status-safe font-bold text-[10px] uppercase">
                            <ShieldCheck className="h-3 w-3" /> Safe Configuration
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        onClick={() => removeRule(rule.id)}
                        className="text-muted-foreground hover:text-status-critical hover:bg-status-critical/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
            {rules.length === 0 && (
              <tr>
                <td colSpan={4} className="p-12 text-center">
                  <Globe className="mx-auto h-8 w-8 text-muted-foreground/30 mb-2" />
                  <p className="text-sm text-muted-foreground">No port forwarding rules active.</p>
                  <p className="text-[10px] text-muted-foreground/60 italic mt-1 font-bold">Forwarded ports are monitored by the AI security engine.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
