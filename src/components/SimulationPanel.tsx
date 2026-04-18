import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldAlert, Zap, Globe, Lock, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

/**
 * Red Team Simulation Panel
 * Allows users to trigger mock attacks against the SOC for live testing.
 */
export const SimulationPanel: React.FC = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState<string | null>(null);

  const triggerAttack = async (type: string) => {
    setLoading(type);
    try {
      const response = await fetch("http://localhost:5000/api/security/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, ip: "10.0.0.99" }),
      });

      if (!response.ok) throw new Error("Simulation failed");

      toast({
        title: "🛡️ ATTACK SIMULATED",
        description: `Successfully triggered ${type} signature against the network.`,
        variant: "default",
      });
    } catch (err) {
      toast({
        title: "❌ Simulation Failed",
        description: "Verify backend is running on port 5000.",
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  return (
    <Card className="border-red-500/20 bg-red-500/5 backdrop-blur-sm shadow-lg overflow-hidden relative">
      <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 translate-y--8 opacity-10">
         <ShieldAlert size={96} className="text-red-500" />
      </div>

      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-500 text-sm font-mono uppercase tracking-wider">
          <Zap size={16} /> RED TEAM SIMULATION DECK
        </CardTitle>
      </CardHeader>
      
      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 🔥 BRUTE FORCE SIM */}
        <Button 
          variant="outline" 
          className="h-20 flex flex-col gap-2 border-red-500/20 hover:bg-red-500/10 hover:text-red-500"
          onClick={() => triggerAttack('BRUTE_FORCE')}
          disabled={loading !== null}
        >
          {loading === 'BRUTE_FORCE' ? <Loader2 className="animate-spin" /> : <Lock size={20} />}
          <div className="text-xs font-bold">SQL BRUTE FORCE</div>
        </Button>

        {/* 🛰️ PORT VIOLATION SIM */}
        <Button 
          variant="outline" 
          className="h-20 flex flex-col gap-2 border-orange-500/20 hover:bg-orange-500/10 hover:text-orange-500"
          onClick={() => triggerAttack('PORT_VIOLATION')}
          disabled={loading !== null}
        >
          {loading === 'PORT_VIOLATION' ? <Loader2 className="animate-spin" /> : <ShieldAlert size={20} />}
          <div className="text-xs font-bold">PORT SECURITY</div>
        </Button>

        {/* 🌍 DDoS SIM */}
        <Button 
          variant="outline" 
          className="h-20 flex flex-col gap-2 border-amber-500/20 hover:bg-amber-500/10 hover:text-amber-500"
          onClick={() => triggerAttack('DDoS')}
          disabled={loading !== null}
        >
          {loading === 'DDoS' ? <Loader2 className="animate-spin" /> : <Globe size={20} />}
          <div className="text-xs font-bold">DDoS FLOOD</div>
        </Button>
      </CardContent>
    </Card>
  );
};
