const shortid = require('shortid');
const Url = require('../models/Url');

const generateSlug = async (customAlias = null) => {
  if (customAlias) {
    // Check if custom alias already exists
    const existing = await Url.findOne({ shortSlug: customAlias });
    if (existing) {
      throw new Error('Custom alias already exists');
    }
    return customAlias;
  }

  // Generate unique slug
  let slug;
  let exists = true;
  let attempts = 0;
  const maxAttempts = 10;

  while (exists && attempts < maxAttempts) {
    slug = shortid.generate().substring(0, 8);
    const existing = await Url.findOne({ shortSlug: slug });
    if (!existing) {
      exists = false;
    }
    attempts++;
  }

  if (exists) {
    throw new Error('Failed to generate unique slug');
  }

  return slug;
};

module.exports = { generateSlug };

