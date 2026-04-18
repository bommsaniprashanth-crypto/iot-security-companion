/** IoT device categories */
export type DeviceType = "smart-home" | "healthcare" | "industrial";

/** Security risk levels */
export type RiskLevel = "safe" | "warning" | "critical";

/** A vulnerability found during security analysis */
export interface Vulnerability {
  id: string;
  name: string;
  description: string;
  severity: RiskLevel;
  category: "password" | "ports" | "firmware" | "encryption" | "access";
  recommendation: string;
  /** Related security standard (ISO 27000 / NIST) */
  standard: string;
}

/** An IoT device registered in the system */
export interface IoTDevice {
  id: string;
  name: string;
  type: DeviceType;
  ipAddress: string;
  status: RiskLevel;
  lastScan: string;
  vulnerabilities: Vulnerability[];
  firmwareVersion: string;
  manufacturer: string;
}

/** Alert notification */
export interface SecurityAlert {
  id: string;
  deviceId: string;
  deviceName: string;
  message: string;
  severity: RiskLevel;
  timestamp: string;
  read: boolean;
}
