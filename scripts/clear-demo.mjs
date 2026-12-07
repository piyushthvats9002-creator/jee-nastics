import mongoose from 'mongoose';
import 'dotenv/config';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Set MONGODB_URI in .env.local');
  process.exit(1);
}

await mongoose.connect(uri);
for (const name of ['questions', 'tests', 'shortnotes', 'mindmaps', 'courses']) {
  const res = await mongoose.connection.collection(name).deleteMany({ isDemo: true });
  console.log(`Cleared ${res.deletedCount} demo documents from ${name}`);
}
await mongoose.disconnect();
