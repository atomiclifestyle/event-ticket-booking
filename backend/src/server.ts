import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { openDatabase } from './db/database.js';

const config = loadConfig();
if (config.jwtSecret === 'dev-only-secret-change-me') {
  console.warn('JWT_SECRET is not set - using an insecure development secret.');
}

const app = createApp({ db: openDatabase(config.databaseFile), jwtSecret: config.jwtSecret });
app.listen(config.port, () => {
  console.log(`Event Ticket Booking API listening on http://localhost:${config.port}`);
});
