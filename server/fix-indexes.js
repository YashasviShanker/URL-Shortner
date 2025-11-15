const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

async function fixIndexes() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/urlshortener');

    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('urls');

    // Get all indexes
    const indexes = await collection.indexes();
    console.log('Current indexes:', indexes.map(idx => ({ name: idx.name, key: idx.key, unique: idx.unique })));

    // Drop the problematic shortUrl index if it exists
    try {
      await collection.dropIndex('shortUrl_1');
      console.log('✅ Dropped old shortUrl_1 index');
    } catch (err) {
      if (err.code === 27 || err.message.includes('index not found')) {
        console.log('ℹ️  shortUrl_1 index does not exist (already removed)');
      } else {
        console.error('Error dropping index:', err.message);
      }
    }

    // Drop existing shortSlug index if it's not unique
    try {
      const shortSlugIndex = indexes.find(idx => idx.name === 'shortSlug_1');
      if (shortSlugIndex && !shortSlugIndex.unique) {
        await collection.dropIndex('shortSlug_1');
        console.log('✅ Dropped non-unique shortSlug_1 index');
      }
    } catch (err) {
      console.log('ℹ️  Could not drop shortSlug index:', err.message);
    }

    // Create the correct unique index on shortSlug
    try {
      await collection.createIndex({ shortSlug: 1 }, { unique: true, name: 'shortSlug_1' });
      console.log('✅ Created/verified shortSlug_1 unique index');
    } catch (err) {
      if (err.message.includes('already exists') || err.message.includes('same name')) {
        console.log('ℹ️  shortSlug_1 unique index already exists');
      } else {
        console.error('Error creating index:', err.message);
      }
    }

    // Clean up any documents with null shortSlug (if any)
    const result = await collection.deleteMany({ shortSlug: null });
    if (result.deletedCount > 0) {
      console.log(`✅ Cleaned up ${result.deletedCount} documents with null shortSlug`);
    }

    console.log('✅ Index fix completed!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixIndexes();
