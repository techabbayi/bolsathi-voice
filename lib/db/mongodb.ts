import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  isAvailable: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache || {
  conn: null,
  promise: null,
  isAvailable: false,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectToDatabase(): Promise<{ isConnected: boolean; isDemoFallback: boolean }> {
  if (!MONGODB_URI) {
    return { isConnected: false, isDemoFallback: true };
  }

  if (cached.conn) {
    return { isConnected: true, isDemoFallback: false };
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 2000, // Quick 2s timeout so the app never hangs on startup
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongooseInstance) => {
      cached.isAvailable = true;
      return mongooseInstance;
    }).catch((err) => {
      console.warn('MongoDB connection failed, falling back to Demo Mode:', err.message);
      cached.isAvailable = false;
      cached.promise = null;
      return null as unknown as typeof mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
    if (cached.conn && cached.isAvailable) {
      return { isConnected: true, isDemoFallback: false };
    }
  } catch (err) {
    console.warn('MongoDB connection exception, falling back to Demo Mode:', err);
  }

  return { isConnected: false, isDemoFallback: true };
}
