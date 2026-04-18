import { useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_CONFIG } from "@/config/api";

export interface AnalysisReport {
  deviceId: string;
  deviceName: string;
  verdict: string;
  confidenceScore: number;
  summary: string;
  findings: string[];
  riskScore: number;
  recommendations: string[];
}

/**
 * Hook to handle AI security analysis fetching and state management.
 */
export function useSecurityAnalysis() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyze = useCallback(async (deviceId: string) => {
    if (!token) return;
    setLoading(true);
    setReport(null);
    setError(null);
    
    try {
      const response = await fetch(`${API_CONFIG.API_URL}/analyze/${deviceId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) {
        throw new Error("Failed to perform security analysis");
      }
      const data = await response.json();
      setReport(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { analyze, report, loading, error };
}
