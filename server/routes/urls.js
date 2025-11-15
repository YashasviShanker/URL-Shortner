const express = require('express');
const validator = require('validator');
const Url = require('../models/Url');
const { generateSlug } = require('../utils/slugGenerator');
const auth = require('../middleware/auth');
const router = express.Router();

// Create short URL
router.post('/', async (req, res) => {
  try {
    const { originalUrl, customAlias, expiresAt, clickLimit } = req.body;
    const userId = req.user?.id || null;

    if (!originalUrl) {
      return res.status(400).json({ error: 'Original URL is required' });
    }

    // Validate URL
    if (!validator.isURL(originalUrl, { require_protocol: true })) {
      // Try adding https:// if protocol is missing
      const urlWithProtocol = originalUrl.startsWith('http') ? originalUrl : `https://${originalUrl}`;
      if (!validator.isURL(urlWithProtocol)) {
        return res.status(400).json({ error: 'Invalid URL format' });
      }
      var validUrl = urlWithProtocol;
    } else {
      var validUrl = originalUrl;
    }

    // Prevent open redirects
    if (validUrl.startsWith('javascript:') || validUrl.startsWith('data:')) {
      return res.status(400).json({ error: 'Invalid URL scheme' });
    }

    // Generate slug
    let slug;
    try {
      slug = await generateSlug(customAlias);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }

    // Create URL document
    const url = new Url({
      originalUrl: validUrl,
      shortSlug: slug,
      customAlias: customAlias || null,
      userId: userId,
      isGuest: !userId,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      clickLimit: clickLimit || null
    });

    await url.save();

    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
    res.status(201).json({
      shortUrl: `${baseUrl}/${slug}`,
      originalUrl: url.originalUrl,
      slug: url.shortSlug,
      expiresAt: url.expiresAt,
      clickLimit: url.clickLimit
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's URLs (authenticated only)
router.get('/my-urls', auth, async (req, res) => {
  try {
    const urls = await Url.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .select('-__v');

    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
    const urlsWithShortUrl = urls.map(url => ({
      ...url.toObject(),
      shortUrl: `${baseUrl}/${url.shortSlug}`
    }));

    res.json(urlsWithShortUrl);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single URL details
router.get('/:slug', async (req, res) => {
  try {
    const url = await Url.findOne({ shortSlug: req.params.slug });
    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }

    // Check if expired
    if (url.expiresAt && new Date() > url.expiresAt) {
      return res.status(410).json({ error: 'This link has expired' });
    }

    // Check if click limit reached
    if (url.clickLimit && url.totalClicks >= url.clickLimit) {
      return res.status(410).json({ error: 'This link has reached its click limit' });
    }

    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
    res.json({
      ...url.toObject(),
      shortUrl: `${baseUrl}/${url.shortSlug}`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete URL (authenticated only, owner only)
router.delete('/:slug', auth, async (req, res) => {
  try {
    const url = await Url.findOne({ shortSlug: req.params.slug });
    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }

    if (url.userId && url.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await Url.findByIdAndDelete(url._id);
    res.json({ message: 'URL deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

