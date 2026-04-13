const mongoose = require("mongoose");
const app = require("./app");
const config = require("./config/config");
const connectDB = require('./config/database');
const os = require('os');

let server = config.port;

// Get local IP address
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

connectDB();

const localIP = getLocalIP();

app.listen(server, '0.0.0.0', () => {
  console.log("\n========================================");
  console.log("✅ Server Started Successfully!");
  console.log("========================================");
  console.log("Port:", server);
  console.log("\nAccess URLs:");
  console.log("  📱 From Phone:  http://" + localIP + ":" + server);
  console.log("  💻 From PC:     http://localhost:" + server);
  console.log("\nTest Endpoints:");
  console.log("  http://" + localIP + ":" + server + "/v1/public/auth/login");
  console.log("  http://" + localIP + ":" + server + "/v1/private/news/news-list");
  console.log("\n⚠️  Make sure:");
  console.log("  1. Phone and PC are on same WiFi");
  console.log("  2. Windows Firewall allows port " + server);
  console.log("  3. Use IP: " + localIP + " in your mobile app");
  console.log("========================================\n");
});