import { useSupabaseDevices } from "@/hooks/useSupabaseDevices";
import { useVulnerabilities } from "@/hooks/useVulnerabilities";
import { StatusBadge } from "@/components/iot/StatusBadge";
import { RiskMeter } from "@/components/iot/RiskMeter";
import { motion } from "framer-motion";
import { FileText, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

/**
 * Reports page — on-screen security summary with download.
 */
export default function ReportsPage() {
  const { devices, loading } = useSupabaseDevices();
  const { vulnerabilities } = useVulnerabilities();

  const safeCount = devices.filter((d) => d.status === "safe").length;
  const warningCount = devices.filter((d) => d.status === "warning").length;
  const criticalCount = devices.filter((d) => d.status === "critical").length;
  const riskScore = devices.length === 0 ? 0 : Math.round((warningCount * 30 + criticalCount * 70) / devices.length);

  const downloadReport = () => {
    let report = `IoT SECURITY REPORT\n`;
    report += `Generated: ${format(new Date(), "PPpp")}\n`;
    report += `${"=".repeat(50)}\n\n`;
    report += `SUMMARY\n`;
    report += `Total Devices: ${devices.length}\n`;
    report += `Safe: ${safeCount} | Risky: ${warningCount} | Critical: ${criticalCount}\n`;
    report += `Total Vulnerabilities: ${vulnerabilities.length}\n`;
    report += `Risk Score: ${riskScore}/100\n\n`;
    report += `${"=".repeat(50)}\n`;
    report += `DEVICE DETAILS\n`;
    report += `${"=".repeat(50)}\n\n`;

    devices.forEach((d) => {
      report += `Device: ${d.name}\n`;
      report += `  Type: ${d.type} | IP: ${d.ip_address} | Status: ${d.status.toUpperCase()}\n`;
      report += `  Score: ${d.security_score}/100 | Firmware: v${d.firmware_version}\n\n`;
    });

    report += `${"=".repeat(50)}\n`;
    report += `STANDARDS REFERENCED\n`;
    report += `  - ISO/IEC 27001:2022\n  - NIST CSF\n  - NIST SP 800-183\n  - NIST SP 800-63B\n`;

    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `iot-security-report-${format(new Date(), "yyyy-MM-dd")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
          <h1 className="text-2xl font-bold text-gradient-primary">Security Report</h1>
          <p className="mt-1 text-sm text-muted-foreground">Generated {format(new Date(), "PPp")}</p>
        </div>
        <Button onClick={downloadReport} className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
          <Download className="h-4 w-4" />
          Download Report
        </Button>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col items-center justify-center rounded-lg border bg-card p-6">
          <RiskMeter score={riskScore} size="md" />
          <p className="mt-3 text-sm text-muted-foreground">Overall Risk Score</p>
        </div>

        <div className="rounded-lg border bg-card p-6 lg:col-span-2">
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Executive Summary
          </h2>
          <div className="mt-4 space-y-3 text-sm text-foreground">
            <p>
              Your IoT environment consists of <strong>{devices.length}</strong> monitored devices
              with <strong>{vulnerabilities.length}</strong> vulnerabilities identified.
            </p>
            <div className="grid grid-cols-3 gap-3 rounded-lg bg-accent/50 p-4 text-center">
              <div>
                <p className="text-2xl font-bold font-display text-status-safe">{safeCount}</p>
                <p className="text-xs text-muted-foreground">Secure</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-display text-status-warning">{warningCount}</p>
                <p className="text-xs text-muted-foreground">At Risk</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-display text-status-critical">{criticalCount}</p>
                <p className="text-xs text-muted-foreground">Critical</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-card">
        <div className="border-b border-border p-4">
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Device Breakdown
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="p-4 font-display font-semibold">Device</th>
                <th className="p-4 font-display font-semibold">Type</th>
                <th className="p-4 font-display font-semibold">IP</th>
                <th className="p-4 font-display font-semibold">Status</th>
                <th className="p-4 font-display font-semibold">Score</th>
              </tr>
            </thead>
            <tbody>
              {devices.map((d) => (
                <tr key={d.id} className="border-b border-border/50 last:border-0">
                  <td className="p-4 font-medium text-foreground">{d.name}</td>
                  <td className="p-4 capitalize text-muted-foreground">{d.type.replace("-", " ")}</td>
                  <td className="p-4 font-display text-muted-foreground">{d.ip_address}</td>
                  <td className="p-4"><StatusBadge status={d.status} pulse={false} /></td>
                  <td className="p-4 font-display text-foreground">{d.security_score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Security Standards Referenced
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            { title: "ISO/IEC 27001:2022", desc: "Information security management systems — requirements for establishing, implementing, maintaining ISMS." },
            { title: "NIST Cybersecurity Framework", desc: "Five core functions: Identify, Protect, Detect, Respond, Recover." },
            { title: "NIST SP 800-183", desc: "Networks of Things — IoT networking and security primitives." },
            { title: "NIST SP 800-63B", desc: "Digital identity guidelines — authentication and lifecycle management." },
          ].map((s) => (
            <div key={s.title} className="rounded-lg bg-accent/50 p-4">
              <h3 className="font-display text-sm font-semibold text-primary">{s.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
