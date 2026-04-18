import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { AnalysisReport } from "@/hooks/useSecurityAnalysis";
import { 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Brain, 
  ListCheck, 
  Activity,
  ArrowRight
} from "lucide-react";
import { motion } from "framer-motion";
import { Progress } from "@/components/ui/progress";

interface SecurityAnalysisModalProps {
  report: AnalysisReport | null;
  isOpen: boolean;
  onClose: () => void;
  loading: boolean;
}

export function SecurityAnalysisModal({ report, isOpen, onClose, loading }: SecurityAnalysisModalProps) {
  if (!isOpen) return null;

  const getStatusColor = (verdict: string) => {
    if (verdict.includes("URGENT")) return "text-destructive";
    if (verdict.includes("SUSPICIOUS")) return "text-warning";
    return "text-safe";
  };

  const getStatusIcon = (verdict: string) => {
    if (verdict.includes("URGENT")) return <ShieldAlert className="h-6 w-6 text-destructive" />;
    if (verdict.includes("SUSPICIOUS")) return <AlertTriangle className="h-6 w-6 text-warning" />;
    return <ShieldCheck className="h-6 w-6 text-safe" />;
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[550px] overflow-hidden border-none p-0 bg-transparent shadow-2xl">
        <div className="relative overflow-hidden rounded-xl border bg-card/80 backdrop-blur-xl p-6">
          {/* Animated Background Pulse */}
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
          
          <DialogHeader className="relative z-10 border-b pb-4">
            <div className="flex items-center gap-2">
              <div className="rounded-full bg-primary/10 p-2">
                <Brain className="h-5 w-5 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold tracking-tight">AI Security Analysis</DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  Real-time behavioral audit for <strong>{report?.deviceName || "Device"}</strong>
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="relative z-10 mt-6 space-y-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Activity className="h-10 w-10 animate-pulse text-primary/50" />
                <p className="text-sm font-medium text-muted-foreground animate-pulse">Running heuristic algorithms...</p>
              </div>
            ) : report ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Verdict Section */}
                <div className="flex items-center justify-between rounded-lg bg-secondary/30 p-4">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(report.verdict)}
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">System Verdict</p>
                      <p className={`text-lg font-bold ${getStatusColor(report.verdict)}`}>{report.verdict}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Risk Score</p>
                    <p className="text-2xl font-black text-primary">{report.riskScore}%</p>
                  </div>
                </div>

                {/* Risk Progress */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-bold uppercase text-muted-foreground">
                    <span>Threat Probability</span>
                    <span>{(report.confidenceScore * 100).toFixed(0)}% Confidence</span>
                  </div>
                  <Progress value={report.riskScore} className="h-1.5" />
                </div>

                {/* Summary */}
                <div className="rounded-md border bg-muted/20 p-3 italic text-sm text-foreground/80 leading-relaxed">
                  "{report.summary}"
                </div>

                {/* Findings & Recommendations */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-3">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      <Activity className="h-3.5 w-3.5 text-primary" /> Key Findings
                    </h4>
                    <ul className="space-y-2">
                      {report.findings.map((f, i) => (
                        <li key={i} className="flex gap-2 text-xs text-foreground/70">
                          <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-primary" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      <ListCheck className="h-3.5 w-3.5 text-safe" /> Next Steps
                    </h4>
                    <ul className="space-y-2">
                      {report.recommendations.map((r, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs font-medium text-foreground">
                          <ArrowRight className="mt-0.5 h-3 w-3 shrink-0 text-safe" />
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="py-12 text-center text-sm text-muted-foreground">
                No analysis data available.
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
