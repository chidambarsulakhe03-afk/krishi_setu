import dns from 'dns';
import fs from 'fs';
import mongoose from 'mongoose';
import path from 'path';
import { ENV } from './env';

// Configure public DNS resolvers to prevent Windows Node.js `querySrv ECONNREFUSED` errors with Atlas SRV records
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (dnsErr) {
  // Graceful fallback if restricted
}

let mongodInstance: any = null;

export const connectDB = async (): Promise<string> => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection.host;
  }

  const isVercelRuntime = process.env.VERCEL === '1';
  if (isVercelRuntime && (ENV.USE_LOCAL_DB || ENV.USE_IN_MEMORY_DB || !ENV.MONGODB_URI || ENV.NODE_ENV === 'test')) {
    throw new Error('Vercel requires MONGODB_URI for persistent database access; local and in-memory MongoDB modes are not supported.');
  }

  const usePersistentLocalDB = ENV.USE_LOCAL_DB && !['production', 'test'].includes(ENV.NODE_ENV);
  const useInMemoryDB = ENV.NODE_ENV === 'test' || ENV.USE_IN_MEMORY_DB || (!ENV.MONGODB_URI && !usePersistentLocalDB);

  try {
    let mongoUri = usePersistentLocalDB || useInMemoryDB ? '' : ENV.MONGODB_URI;

    if (!mongoUri) {
      if (!mongodInstance) {
        console.log(usePersistentLocalDB
          ? '💾 Starting persistent local MongoDB database...'
          : '🌱 Starting temporary in-memory MongoDB engine...');
        process.env.MONGOMS_MD5_CHECK = '0';
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        const dbPath = path.resolve(__dirname, '../../../../.data/mongodb');
        if (usePersistentLocalDB) {
          await fs.promises.mkdir(dbPath, { recursive: true });
        }
        mongodInstance = await MongoMemoryServer.create(usePersistentLocalDB
          ? { instance: { dbPath } }
          : undefined);
      }
      mongoUri = mongodInstance.getUri();
      console.log(`📦 Embedded MongoDB active at: ${mongoUri}`);
    }

    await mongoose.connect(mongoUri, {
      autoIndex: true,
      serverSelectionTimeoutMS: 15000
    });

    console.log(`✅ MongoDB connected successfully to [${mongoose.connection.host}/${mongoose.connection.name}]`);
    return mongoUri;
  } catch (error: any) {
    if (!usePersistentLocalDB && ENV.NODE_ENV !== 'production' && (ENV.NODE_ENV === 'test' || !ENV.MONGODB_URI || ENV.USE_IN_MEMORY_DB)) {
      try {
        console.log(`⚠️ Configured MongoDB unavailable (${error.message}). Starting embedded MongoDB fallback...`);
        if (!mongodInstance) {
          process.env.MONGOMS_MD5_CHECK = '0';
          const { MongoMemoryServer } = await import('mongodb-memory-server');
          mongodInstance = await MongoMemoryServer.create();
        }
        const fallbackUri = mongodInstance.getUri();
        await mongoose.connect(fallbackUri, {
          autoIndex: true,
          serverSelectionTimeoutMS: 15000
        });
        console.log(`📦 Embedded MongoDB fallback active at: ${fallbackUri}`);
        return fallbackUri;
      } catch (fallbackError: any) {
        console.error(`❌ MongoDB fallback error: ${fallbackError.message}`);
      }
    }
    console.error(`❌ MongoDB connection error: ${error.message}`);
    throw error;
  }
};

export const disconnectDB = async (): Promise<void> => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    if (mongodInstance) {
      await mongodInstance.stop();
      mongodInstance = null;
    }
    console.log('MongoDB connection closed.');
  } catch (error: any) {
    console.error('Error during MongoDB disconnect:', error);
  }
};
