import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  indexMigration: Promise<void> | null;
};
declare global { var mongooseCache: MongooseCache | undefined; }
const cached: MongooseCache = global.mongooseCache ?? { conn: null, promise: null, indexMigration: null };
global.mongooseCache = cached;

async function migrateDailyReportIndexes(): Promise<void> {
  if (!mongoose.connection.db) throw new Error("MongoDB connection is not ready.");
  const collection = mongoose.connection.db.collection("dailyreports");

  // Create the owner-scoped index before removing the old global constraint.
  await collection.createIndex(
    { ownerId: 1, reportDate: 1, serialNumber: 1 },
    { unique: true, name: "ownerId_1_reportDate_1_serialNumber_1" },
  );

  const indexes = await collection.indexes();
  if (indexes.some((index) => index.name === "reportDate_1_serialNumber_1")) {
    await collection.dropIndex("reportDate_1_serialNumber_1");
  }
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (!MONGODB_URI) throw new Error("Missing MONGODB_URI. Add it to your .env.local file.");
  if (!cached.conn) {
    if (!cached.promise) cached.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false });
    try { cached.conn = await cached.promise; }
    catch (error) { cached.promise = null; throw error; }
  }

  if (!cached.indexMigration) cached.indexMigration = migrateDailyReportIndexes();
  try { await cached.indexMigration; }
  catch (error) { cached.indexMigration = null; throw error; }

  return cached.conn;
}
