import http from 'http';
import app from './app.js';
import dotenv from 'dotenv';
import startCronJobs from './services/cron.service.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`Backend server listening on port ${PORT}`);
});

// Start cron jobs
startCronJobs();

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});
