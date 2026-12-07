const { spawn } = require('child_process');
const localtunnel = require('localtunnel');
const fs = require('fs');

(async () => {
  console.log("Spinning up local infrastructure...");

  // Start backend
  const backend = spawn('node', ['server.js'], { cwd: './backend', shell: true });
  
  // Expose backend
  const backendTunnel = await localtunnel({ port: 5000 });
  console.log('✅ Backend API Tunnel Created: ', backendTunnel.url);
  
  // Write frontend config
  const envContent = `VITE_BACKEND_URL=${backendTunnel.url}\n`;
  fs.writeFileSync('./frontend/.env.local', envContent, { encoding: 'utf8' });
  
  // Start frontend purely
  const frontend = spawn('npx', ['vite', '--host', '0.0.0.0'], { cwd: './frontend', shell: true });
  
  // Expose frontend
  // Wait slightly to ensure vite started bound to 5173
  setTimeout(async () => {
     try {
       const frontendTunnel = await localtunnel({ port: 5173 });
       console.log('✅ PUBLIC MOBILE APP URL (NO WARNINGS): ', frontendTunnel.url);
       console.log('Open the link above on your phone!');
     } catch (err) {
       console.error("Tunnel failed:", err);
     }
  }, 3000);

})();
