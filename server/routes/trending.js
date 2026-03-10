const express = require('express');
const NICHES = require('../config/niches');
const redditService = require('../services/reddit');
const hackerNewsService = require('../services/hackernews');
const mastodonService = require('../services/mastodon');
const tmdbService = require('../services/tmdb');
const youtubeService = require('../services/youtube');

const router = express.Router();

// GET /api/trending/:niche - Get all trending data for a niche
router.get('/:niche', async (req, res) => {
  const { niche } = req.params;
  const nicheConfig = NICHES[niche];

  if (!nicheConfig) {
    return res.status(400).json({ error: `Unknown niche: ${niche}` });
  }

  const results = {};
  const errors = {};

  // Run all API calls in parallel
  const [reddit, hackernews, mastodon, tmdb, youtube] = await Promise.allSettled([
    redditService.getTrending(nicheConfig),
    hackerNewsService.getTrending(nicheConfig),
    mastodonService.getTrending(nicheConfig),
    tmdbService.getTrending(nicheConfig),
    youtubeService.getTrending(nicheConfig),
  ]);

  if (reddit.status === 'fulfilled') results.reddit = reddit.value;
  else errors.reddit = reddit.reason?.message || 'Failed';

  if (hackernews.status === 'fulfilled') results.hackernews = hackernews.value;
  else errors.hackernews = hackernews.reason?.message || 'Failed';

  if (mastodon.status === 'fulfilled') results.mastodon = mastodon.value;
  else errors.mastodon = mastodon.reason?.message || 'Failed';

  if (tmdb.status === 'fulfilled') results.tmdb = tmdb.value;
  else errors.tmdb = tmdb.reason?.message || 'Failed';

  if (youtube.status === 'fulfilled') results.youtube = youtube.value;
  else errors.youtube = youtube.reason?.message || 'Failed';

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

  const services = {
    reddit: redditService,
    hackernews: hackerNewsService,
    mastodon: mastodonService,
    tmdb: tmdbService,
    youtube: youtubeService,
  };

  const service = services[platform];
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
