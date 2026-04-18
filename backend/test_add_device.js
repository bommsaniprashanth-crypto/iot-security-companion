const fetch = require('node-fetch'); // Assuming node-fetch is available or use built-in fetch if node 18+

async function testAddDevice() {
    const payload = {
        name: "Test Device",
        ip_address: "192.168.1.50",
        manufacturer: "Tester",
        firmware_version: "1.0.0",
        type: "smart-home"
    };

    try {
        console.log("Sending POST request to http://localhost:5000/api/devices...");
        const response = await fetch('http://localhost:5000/api/devices', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        console.log('Status:', response.status);
        console.log('Response:', data);
    } catch (err) {
        console.error('Error:', err.message);
    }
}

testAddDevice();
