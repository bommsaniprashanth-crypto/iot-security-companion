const dgram = require('dgram');
const client = dgram.createSocket('udp4');

/**
 * Mock Cisco Syslog Generator
 * Sends a simulated network event to the backend's UDP listener.
 */
function sendCiscoEvent(message, port = 514) {
    const buffer = Buffer.from(message);
    client.send(buffer, port, 'localhost', (err) => {
        if (err) console.error('❌ Error sending syslog:', err);
        else console.log(`🛰️  Sent Cisco Event: "${message}" -> localhost:${port}`);
    });
}

// 🧪 Test Cases
console.log("🚀 Starting Cisco Syslog Mock Tester...");

// 1. Send a 'Safe' Link Up event
sendCiscoEvent("%LINK-5-CHANGED: Interface FastEthernet0/1, changed state to up");

// 2. Send a 'Critical' Access Violation event
setTimeout(() => {
    sendCiscoEvent("%SEC-3-IPACCESSLOGP: list 101 denied tcp 10.0.0.1(1234) -> 172.16.1.1(80), 1 packet");
}, 2000);

// Close client after tests
setTimeout(() => {
    client.close();
    console.log("🏁 Mock test complete.");
}, 5000);
