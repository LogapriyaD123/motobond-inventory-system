import mongoose from 'mongoose';

let memoryServer = null;

export async function connectDatabase() {
  const envUri = process.env.MONGODB_URI;
  const hasRealUri =
    envUri &&
    !envUri.includes('<username>') &&
    !envUri.includes('<password>') &&
    !envUri.includes('<cluster>');

  if (hasRealUri) {
    await mongoose.connect(envUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`[Motobond DB] Connected to MongoDB: ${mongoose.connection.host}`);
    return;
  }

  // Fallback for local zero-config evaluation when MONGODB_URI is not provided
  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'motobond_inventory',
      },
    });
    const uri = memoryServer.getUri();
    await mongoose.connect(uri);
    console.log(`[Motobond DB] Connected to local in-memory MongoDB instance (${uri})`);
  } catch (err) {
    // Try default localhost mongod if mongodb-memory-server isn't installed (e.g., production without env)
    const fallbackUri = 'mongodb://127.0.0.1:27017/motobond_inventory';
    console.warn(`[Motobond DB] Falling back to ${fallbackUri}:`, err.message);
    await mongoose.connect(fallbackUri);
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
