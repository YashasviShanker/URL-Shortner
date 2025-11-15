const express = require('express');
const Click = require('../models/Click');
const Url = require('../models/Url');
const auth = require('../middleware/auth');
const router = express.Router();

// Get analytics for a specific URL
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const { period = '7d' } = req.query;

    const url = await Url.findOne({ shortSlug: slug });
    if (!url) {
      return res.status(404).json({ error: 'URL not found' });
    }

    // Check if user is authorized (owner or guest with limited access)
    const isOwner = req.user && url.userId && url.userId.toString() === req.user.id.toString();
    const isGuest = !url.userId;

    // Guests get limited analytics (last 24 hours)
    let startDate;
    if (isGuest && !isOwner) {
      startDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
    } else {
      // Parse period
      const periodMap = {
        '1d': 1,
        '7d': 7,
        '30d': 30,
        '90d': 90,
        'all': null
      };
      const days = periodMap[period] || 7;
      startDate = days ? new Date(Date.now() - days * 24 * 60 * 60 * 1000) : null;
    }

    const query = { urlId: url._id };
    if (startDate) {
      query.timestamp = { $gte: startDate };
    }

    const clicks = await Click.find(query).sort({ timestamp: -1 });

    // Aggregate data
    const totalClicks = clicks.length;
    const uniqueClicks = clicks.filter(c => c.isUnique).length;

    // Clicks over time
    const clicksOverTime = {};
    clicks.forEach(click => {
      const date = new Date(click.timestamp).toISOString().split('T')[0];
      clicksOverTime[date] = (clicksOverTime[date] || 0) + 1;
    });

    // Top locations
    const locations = {};
    clicks.forEach(click => {
      const key = `${click.city}, ${click.country}`;
      locations[key] = (locations[key] || 0) + 1;
    });
    const topLocations = Object.entries(locations)
      .map(([location, count]) => ({ location, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Device breakdown
    const devices = {};
    clicks.forEach(click => {
      devices[click.deviceType] = (devices[click.deviceType] || 0) + 1;
    });

    // Browser breakdown
    const browsers = {};
    clicks.forEach(click => {
      browsers[click.browser] = (browsers[click.browser] || 0) + 1;
    });

    // OS breakdown
    const os = {};
    clicks.forEach(click => {
      os[click.os] = (os[click.os] || 0) + 1;
    });

    // Referral sources
    const referrers = {};
    clicks.forEach(click => {
      referrers[click.referrer] = (referrers[click.referrer] || 0) + 1;
    });
    const topReferrers = Object.entries(referrers)
      .map(([referrer, count]) => ({ referrer, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    res.json({
      url: {
        originalUrl: url.originalUrl,
        shortSlug: url.shortSlug,
        totalClicks: url.totalClicks,
        uniqueClicks: url.uniqueClicks,
        createdAt: url.createdAt
      },
      analytics: {
        totalClicks,
        uniqueClicks,
        clicksOverTime,
        topLocations,
        devices,
        browsers,
        os,
        topReferrers,
        recentClicks: clicks.slice(0, 50).map(click => ({
          timestamp: click.timestamp,
          deviceType: click.deviceType,
          browser: click.browser,
          os: click.os,
          location: `${click.city}, ${click.country}`,
          referrer: click.referrer
        }))
      },
      isLimited: isGuest && !isOwner
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all analytics for authenticated user
router.get('/user/all', auth, async (req, res) => {
  try {
    const urls = await Url.find({ userId: req.user.id }).select('_id shortSlug originalUrl totalClicks uniqueClicks createdAt');
    
    const analytics = await Promise.all(
      urls.map(async (url) => {
        const clicks = await Click.find({ urlId: url._id });
        return {
          ...url.toObject(),
          recentClicks: clicks.length
        };
      })
    );

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

