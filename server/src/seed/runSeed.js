import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedDatabase } from './seedData.js';

dotenv.config();

async function run() {
  try {
    await connectDatabase();
    const summary = await seedDatabase({ clearExisting: true });
    console.log('[Motobond Seed] Completed successfully:', summary);
  } catch (err) {
    console.error('[Motobond Seed] Error:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

run();
