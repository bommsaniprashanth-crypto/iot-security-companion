import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

const STORAGE_KEY = "iot-security-analyzer-packet-tracer-mode";

interface SimulationModeContextValue {
  /** When true, dashboard reads the Packet Tracer export bridge instead of live DB (or dummy fallback). */
  packetTracerMode: boolean;
  setPacketTracerMode: (v: boolean) => void;
  togglePacketTracerMode: () => void;
}

const SimulationModeContext = createContext<SimulationModeContextValue | null>(null);

function readInitial(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function SimulationModeProvider({ children }: { children: React.ReactNode }) {
  const [packetTracerMode, setPacketTracerModeState] = useState(readInitial);

  const setPacketTracerMode = useCallback((v: boolean) => {
    setPacketTracerModeState(v);
    try {
      localStorage.setItem(STORAGE_KEY, v ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, []);

  const togglePacketTracerMode = useCallback(() => {
    setPacketTracerMode(!packetTracerMode);
  }, [packetTracerMode, setPacketTracerMode]);

  const value = useMemo(
    () => ({ packetTracerMode, setPacketTracerMode, togglePacketTracerMode }),
    [packetTracerMode, setPacketTracerMode, togglePacketTracerMode]
  );

  return <SimulationModeContext.Provider value={value}>{children}</SimulationModeContext.Provider>;
}

export function useSimulationMode() {
  const ctx = useContext(SimulationModeContext);
  if (!ctx) throw new Error("useSimulationMode must be used within SimulationModeProvider");
  return ctx;
}
