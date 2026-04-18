import React, { createContext, useContext, useState, useCallback } from "react";
import { IoTDevice, SecurityAlert, DeviceType, RiskLevel, Vulnerability } from "@/data/types";
import { sampleDevices, sampleAlerts } from "@/data/sample-data";

interface DeviceContextType {
  devices: IoTDevice[];
  alerts: SecurityAlert[];
  addDevice: (device: Omit<IoTDevice, "id" | "status" | "lastScan" | "vulnerabilities">) => void;
  removeDevice: (id: string) => void;
  markAlertRead: (id: string) => void;
  scanDevice: (id: string) => void;
  unreadAlertCount: number;
}

const DeviceContext = createContext<DeviceContextType | null>(null);

/** Simulates a security scan by generating random vulnerabilities */
function simulateScan(device: IoTDevice): { vulns: Vulnerability[]; status: RiskLevel } {
  const possibleVulns: Vulnerability[] = [
    {
      id: `vuln-${Date.now()}-1`,
      name: "Weak Password",
      description: "Password does not meet complexity requirements.",
      severity: "warning",
      category: "password",
      recommendation: "Use a password with 12+ characters including uppercase, numbers, and symbols.",
      standard: "NIST SP 800-63B §5.1",
    },
    {
      id: `vuln-${Date.now()}-2`,
      name: "Open HTTP Port (80)",
      description: "Port 80 is open and serving unencrypted HTTP.",
      severity: "warning",
      category: "ports",
      recommendation: "Redirect HTTP to HTTPS. Close port 80 if not needed.",
      standard: "ISO/IEC 27001:2022 A.8.20",
    },
  ];

  // 40% chance device is safe, 40% warning, 20% critical
  const roll = Math.random();
  if (roll < 0.4) return { vulns: [], status: "safe" };
  if (roll < 0.8) return { vulns: [possibleVulns[Math.floor(Math.random() * possibleVulns.length)]], status: "warning" };
  return { vulns: possibleVulns, status: "critical" };
}

export function DeviceProvider({ children }: { children: React.ReactNode }) {
  const [devices, setDevices] = useState<IoTDevice[]>(sampleDevices);
  const [alerts, setAlerts] = useState<SecurityAlert[]>(sampleAlerts);

  const addDevice = useCallback((partial: Omit<IoTDevice, "id" | "status" | "lastScan" | "vulnerabilities">) => {
    const newDevice: IoTDevice = {
      ...partial,
      id: `dev-${Date.now()}`,
      status: "safe",
      lastScan: new Date().toISOString(),
      vulnerabilities: [],
    };
    setDevices((prev) => [...prev, newDevice]);
  }, []);

  const removeDevice = useCallback((id: string) => {
    setDevices((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const markAlertRead = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  }, []);

  const scanDevice = useCallback((id: string) => {
    setDevices((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const { vulns, status } = simulateScan(d);
        return { ...d, vulnerabilities: vulns, status, lastScan: new Date().toISOString() };
      })
    );
  }, []);

  const unreadAlertCount = alerts.filter((a) => !a.read).length;

  return (
    <DeviceContext.Provider value={{ devices, alerts, addDevice, removeDevice, markAlertRead, scanDevice, unreadAlertCount }}>
      {children}
    </DeviceContext.Provider>
  );
}

export function useDevices() {
  const ctx = useContext(DeviceContext);
  if (!ctx) throw new Error("useDevices must be used within DeviceProvider");
  return ctx;
}
