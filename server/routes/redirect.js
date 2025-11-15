const express = require('express');
const Url = require('../models/Url');
const { trackClick } = require('../utils/clickTracker');
const router = express.Router();

// Redirect route (must be last to catch all slugs)
router.get('/:slug', async (req, res) => {
  try {
    const url = await Url.findOne({ shortSlug: req.params.slug });
    
    if (!url) {
      return res.status(404).send('URL not found');
    }

    // Check if expired
    if (url.expiresAt && new Date() > url.expiresAt) {
      return res.status(410).send('This link has expired');
    }

    // Check if click limit reached
    if (url.clickLimit && url.totalClicks >= url.clickLimit) {
      return res.status(410).send('This link has reached its click limit');
    }

    // Track click asynchronously (don't wait for it)
    trackClick(url._id, req).catch(err => console.error('Click tracking error:', err));

    // Redirect with 302 (temporary redirect)
    res.redirect(302, url.originalUrl);
  } catch (error) {
    console.error('Redirect error:', error);
    res.status(500).send('Internal server error');
  }
});

module.exports = router;

