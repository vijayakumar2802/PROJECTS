require('dotenv').config();
const app = require('./app');
const { testConnection } = require('./config/db');

const PORT = Number(process.env.PORT) || 5000;

const server = app.listen(PORT, () => {
  console.log(`RouteVibe API ready in <1s on http://localhost:${PORT}`);
});

testConnection()
  .then(() => console.log('MySQL connected successfully.'))
  .catch((err) => {
    console.warn('Warning: MySQL connection not yet ready ->', err.message);
    console.warn('Check backend/.env DB_PASSWORD and ensure MySQL80 is running.');
  });

// Clean shutdown so port 5000 is released immediately on Ctrl+C / restart
['SIGINT', 'SIGTERM'].forEach((sig) => {
  process.on(sig, () => {
    server.close(() => process.exit(0));
  });
});
