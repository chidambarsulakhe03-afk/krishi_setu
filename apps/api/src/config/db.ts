import mongoose from 'mongoose';
import { ENV } from './env';

let mongodInstance: any = null;

export const connectDB = async (): Promise<string> => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection.host;
  }

  try {
    let mongoUri = ENV.MONGODB_URI;

    if (!mongoUri) {
      if (!mongodInstance) {
        console.log('🌱 No MONGODB_URI provided. Starting embedded in-memory MongoDB engine...');
        process.env.MONGOMS_MD5_CHECK = '0';
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        mongodInstance = await MongoMemoryServer.create();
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
