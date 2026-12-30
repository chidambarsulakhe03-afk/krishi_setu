import { createApp } from './application';
import { connectDB } from './config/db';
import { ENV } from './config/env';
import { User } from './models/User';

export const app = createApp();
let initialization: Promise<void> | null = null;

const initializeServices = async (): Promise<void> => {
  const isVercelRuntime = process.env.VERCEL === '1';
  const isProductionRuntime = ENV.NODE_ENV === 'production' || isVercelRuntime;

  if (isProductionRuntime && !ENV.JWT_SECRET) {
    throw new Error('JWT_SECRET must be configured in production.');
  }
  if (isVercelRuntime && !ENV.MONGODB_URI) {
    throw new Error('MONGODB_URI must be configured for the Vercel API service.');
  }
  if (!isVercelRuntime && isProductionRuntime && (ENV.USE_LOCAL_DB || ENV.USE_IN_MEMORY_DB || !ENV.MONGODB_URI || ENV.NODE_ENV === 'test')) {
    throw new Error('A persistent MONGODB_URI must be configured in production. In-memory storage loses accounts when the service restarts.');
  }

  console.log('Initializing KrushiSetu Backend Services...');
  await connectDB();

  if (!isVercelRuntime && (ENV.USE_LOCAL_DB || ENV.USE_IN_MEMORY_DB || !ENV.MONGODB_URI)) {
    if (await User.estimatedDocumentCount() === 0) {
      const { seedDatabase } = await import('./seeds/seed');
      await seedDatabase();
    } else {
      console.log('Existing local database found; skipping demo seed.');
    }
  }
};

export const ensureInitialized = (): Promise<void> => {
  if (!initialization) {
    initialization = initializeServices().catch((error) => {
      initialization = null;
      throw error;
    });
  }
  return initialization;
};
