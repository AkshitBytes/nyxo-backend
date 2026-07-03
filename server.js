import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';

import validateEnv from './src/config/env.js';
import connectDB from './src/config/db.js';
import app from './app.js';
// import registerLogStreamSocket from './src/sockets/logStream.socket.js';

validateEnv();

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();

  const server = http.createServer(app);

  const io = new Server(server, {
    cors: { origin: '*' } // tighten this to your dashboard's origin in production
  });

  // registerLogStreamSocket(io); // wires up the log/stats streaming logic from sockets/logStream.socket.js

  // make io accessible in controllers/services if needed (e.g. to emit a log line)
  app.set('io', io);

  server.listen(PORT, () => {
    console.log(`Nyxo backend running on port ${PORT}`);
  });
}

startServer();