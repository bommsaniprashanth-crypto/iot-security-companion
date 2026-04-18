import requests
import time
import random
from datetime import datetime

# ⚙️ CONFIGURATION
API_URL = "http://localhost:5000/api/logs"
SIMULATED_DEVICES = [
    {"ip": "192.168.1.10", "type": "Smart Camera"},
    {"ip": "192.168.1.15", "type": "Industrial Switch"},
    {"ip": "192.168.1.20", "type": "Healthcare Monitor"},
    {"ip": "192.168.1.25", "type": "Smart Thermostat"},
]

# 📝 EVENT TEMPLATES
MESSAGES = {
    "SAFE": [
        "Normal heartbeat signal received.",
        "Routine firmware check completed.",
        "Energy consumption within normal range.",
        "Encrypted telemetry data synchronized.",
    ],
    "WARNING": [
        "Multiple failed login attempts from subnet.",
        "Unusual traffic spike detected on port 8080.",
        "SSL certificate expiring in 3 days.",
        "Slight temperature variation above baseline.",
    ],
    "CRITICAL": [
        "🚨 URGENT: Remote Code Execution (RCE) attempt blocked!",
        "🚨 SECURITY ALERT: Unauthorized MAC address detected.",
        "🚨 CRITICAL: DNS tunneling activity identified.",
        "🚨 ATTACK: Rapid packet fragmentation (DDoS pattern).",
    ]
}

def send_network_event():
    """Generates a random network event and sends it to the IoT Dashboard."""
    device = random.choice(SIMULATED_DEVICES)
    
    # 🎲 Roll for status probability (80% Safe, 15% Warning, 5% Critical)
    roll = random.random()
    if roll < 0.80:
        status = "SAFE"
    elif roll < 0.95:
        status = "WARNING"
    else:
        status = "CRITICAL"
    
    message = f"[{device['type']}] {random.choice(MESSAGES[status])}"
    
    payload = {
        "ip": device["ip"],
        "status": status,
        "message": message
    }

    try:
        response = requests.post(API_URL, json=payload, timeout=5)
        if response.status_code == 201:
            print(f"✅ [{datetime.now().strftime('%H:%M:%S')}] Pushed to Dashboard: {device['ip']} -> {status}")
        else:
            print(f"⚠️ [{datetime.now().strftime('%H:%M:%S')}] Backend error ({response.status_code}): {response.text}")
    except requests.exceptions.ConnectionError:
        print("❌ Error: Could not connect to backend (http://localhost:5000). Is it running?")
    except Exception as e:
        print(f"❌ Unexpected Error: {e}")

def main():
    print("🛰️ [CISCO BRIDGE] Network Simulation Running...")
    print(f"📡 Forwarding events to {API_URL}")
    print("Press Ctrl+C to stop.\n")
    
    while True:
        send_network_event()
        # Random interval between 2 to 5 seconds to feel more "real world"
        time.sleep(random.uniform(2.0, 5.0))

if __name__ == "__main__":
    main()
