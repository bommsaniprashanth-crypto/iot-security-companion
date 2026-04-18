import time
import requests
import os

# ⚙️ CONFIGURATION
LOG_FILE = "scripts/mock_pt_logs.txt"
API_URL = "http://localhost:5000/api/logs"

def send_to_backend(ip, status, message):
    """Pushes a parsed Cisco event to the Node.js backend."""
    payload = {
        "ip": ip,
        "status": status,
        "message": message
    }
    try:
        requests.post(API_URL, json=payload, timeout=5)
        print(f"🛰️ [COLLECTOR] Pushed: {ip} -> {status}")
    except Exception as e:
        print(f"❌ [COLLECTOR] Failed: {e}")

def watch_logs():
    """Polls the log file for new entries and parses them."""
    print(f"🕵️‍♂️ [SOC WATCHDOG] Monitoring {LOG_FILE}...")
    
    # Ensure file exists
    if not os.path.exists(LOG_FILE):
        open(LOG_FILE, 'w').close()

    # Move to end of file
    with open(LOG_FILE, 'r') as f:
        f.seek(0, os.SEEK_END)
        
        while True:
            line = f.readline()
            if not line:
                time.sleep(1) # Wait for new content
                continue

            # Standard Cisco Log Parsing: %FACILITY-SEV-MNEMONIC: content
            if "%" in line:
                print(f"🔍 [PARSE] Found Cisco Event: {line.strip()}")
                
                # Determine basic status for routing
                status = "SAFE"
                if any(x in line for x in ["denied", "VIOLATION", "Critical", "Alert"]):
                    status = "CRITICAL"
                elif any(x in line for x in ["changed", "Warning", "Error"]):
                    status = "WARNING"
                
                # Push to backend (Using Loopback IP since it's local)
                send_to_backend("127.0.0.1", status, line.strip())

if __name__ == "__main__":
    try:
        watch_logs()
    except KeyboardInterrupt:
        print("\n🏁 [SOC WATCHDOG] Stopped.")
