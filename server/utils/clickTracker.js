const UAParser = require('ua-parser-js');
const geoip = require('geoip-lite');
const Click = require('../models/Click');
const Url = require('../models/Url');

const trackClick = async (urlId, req) => {
  try {
    // Parse user agent
    const parser = new UAParser(req.headers['user-agent'] || '');
    const ua = parser.getResult();

    // Get device type
    let deviceType = 'unknown';
    if (ua.device.type) {
      deviceType = ua.device.type;
    } else if (ua.device.vendor) {
      deviceType = 'mobile';
    } else {
      deviceType = 'desktop';
    }

    // Get location from IP
    const ip = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for']?.split(',')[0] || '127.0.0.1';
    const geo = geoip.lite(ip);
    const country = geo?.country || 'unknown';
    const city = geo?.city || 'unknown';

    // Get referrer
    const referrer = req.headers.referer || req.headers.referrer || 'direct';

    // Check if this is a unique click (simple check: same IP + same user agent in last 24h)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const existingClick = await Click.findOne({
      urlId,
      ipAddress: ip,
      userAgent: req.headers['user-agent'],
      timestamp: { $gte: oneDayAgo }
    });

    const isUnique = !existingClick;

    // Create click record
    const click = new Click({
      urlId,
      deviceType,
      browser: ua.browser.name || 'unknown',
      os: ua.os.name || 'unknown',
      country,
      city,
      referrer: referrer === 'direct' ? 'direct' : new URL(referrer).hostname,
      ipAddress: ip,
      userAgent: req.headers['user-agent'],
      isUnique
    });

    await click.save();

    // Update URL click counts
    const updateData = { $inc: { totalClicks: 1 } };
    if (isUnique) {
      updateData.$inc.uniqueClicks = 1;
    }
    await Url.findByIdAndUpdate(urlId, updateData);

    return click;
  } catch (error) {
    console.error('Error tracking click:', error);
    throw error;
  }
};

module.exports = { trackClick };

