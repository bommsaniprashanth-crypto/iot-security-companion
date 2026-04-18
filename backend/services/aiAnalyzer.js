/**
 * Heuristic AI Analyzer Service
 * Provides expert-level security insights based on Cisco log patterns.
 */
class AIAnalyzer {
    analyze(facility, mnemonic, content) {
        let severity = "INFO";
        let explanation = "Standard network activity detected.";
        let recommendation = "No action required at this time.";
        let attackType = "General Traffic";

        // 🛡️ [THREAT INTELLIGENCE ENGINE]
        const pattern = `${facility}-${mnemonic}`.toUpperCase();

        switch (pattern) {
            case "PORT_SECURITY-PSECURE_VIOLATION":
                severity = "CRITICAL";
                attackType = "Physical Intrusion/Spoofing";
                explanation = "A device with an unauthorized MAC address attempted to connect to a secure port. The switch has automatically disabled the port to prevent lateral movement.";
                recommendation = "Investigate the physical port on the switch. Validate the hardware MAC address of the connected device.";
                break;

            case "SEC-IPACCESSLOGP":
                severity = "HIGH";
                attackType = "Firewall Denial";
                explanation = "The edge firewall has denied a packet based on an Access Control List (ACL). This often indicates a reconnaissance scan or a blocked external connection attempt.";
                recommendation = "Monitor the source IP for repeated attempts. If the IP is external, consider temporary blocking at the ISP level.";
                break;

            case "SSH-SSH2_SESSION":
                severity = "INFO";
                attackType = "Administrative Access";
                explanation = "A secure shell session has been established. This is normal admin activity unless it occurs outside of business hours.";
                recommendation = "Cross-reference with the team's activity log to verify authorized maintenance.";
                break;

            case "SYS-CONFIG_I":
                severity = "MEDIUM";
                attackType = "Configuration Change";
                explanation = "A configuration change was made via the CLI. This modifies the device's running behavior and should always be audited.";
                recommendation = "Log into the console and run 'show archive log config all' to verify the specific commands executed.";
                break;

            case "LINK-UPDOWN":
                severity = "LOW";
                attackType = "Infrastructure Event";
                explanation = "A physical or logic interface transitioned state. This could be a normal reboot or a cable disconnection.";
                recommendation = "Check for loose cabling or upstream power issues if the flap persists.";
                break;

            default:
                // Generic severity mapping
                explanation = `Cisco event [${facility}] reported: ${content}`;
        }

        return {
            severity,
            explanation,
            recommendation,
            attackType,
            analyzedAt: new Date().toISOString()
        };
    }
}

module.exports = new AIAnalyzer();
