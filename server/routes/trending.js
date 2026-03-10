const express = require('express');
const NICHES = require('../config/niches');
const redditService = require('../services/reddit');
const hackerNewsService = require('../services/hackernews');
const mastodonService = require('../services/mastodon');
const tmdbService = require('../services/tmdb');
const youtubeService = require('../services/youtube');
const googleTrendsService = require('../services/googletrends');
const githubService = require('../services/github');
const newsService = require('../services/news');

const router = express.Router();

const SERVICES = {
  reddit: redditService,
  hackernews: hackerNewsService,
  mastodon: mastodonService,
  tmdb: tmdbService,
  youtube: youtubeService,
  googletrends: googleTrendsService,
  github: githubService,
  news: newsService,
};

// GET /api/trending/:niche - Get all trending data for a niche
router.get('/:niche', async (req, res) => {
  const { niche } = req.params;
  const nicheConfig = NICHES[niche];

  if (!nicheConfig) {
    return res.status(400).json({ error: `Unknown niche: ${niche}` });
  }

  const results = {};
  const errors = {};

  const entries = Object.entries(SERVICES);
  const settled = await Promise.allSettled(
    entries.map(([, service]) => service.getTrending(nicheConfig))
  );

  entries.forEach(([name], i) => {
    if (settled[i].status === 'fulfilled') {
      const data = settled[i].value;
      if (Array.isArray(data) && data.length > 0) {
        results[name] = data;
      }
    } else {
      errors[name] = settled[i].reason?.message || 'Failed';
    }
  });

  res.json({
    niche: nicheConfig.label,
    timestamp: new Date().toISOString(),
    results,
    errors: Object.keys(errors).length > 0 ? errors : undefined,
  });
});

// GET /api/trending/:niche/:platform - Get trending for specific platform
router.get('/:niche/:platform', async (req, res) => {
  const { niche, platform } = req.params;
  const nicheConfig = NICHES[niche];

  if (!nicheConfig) {
    return res.status(400).json({ error: `Unknown niche: ${niche}` });
  }

  const service = SERVICES[platform];
  if (!service) {
    return res.status(400).json({ error: `Unknown platform: ${platform}` });
  }

  try {
    const data = await service.getTrending(nicheConfig);
    res.json({ platform, niche: nicheConfig.label, data });
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

module.exports = router;
