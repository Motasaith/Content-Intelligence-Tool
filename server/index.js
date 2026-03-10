require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const trendingRoutes = require('./routes/trending');
const nichesRoutes = require('./routes/niches');

const app = express();
const PORT = process.env.PORT || 5000;

// Security & middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// API routes
app.use('/api/trending', trendingRoutes);
app.use('/api/niches', nichesRoutes);

// Health check
app.get('/api/health', (req, res) => {
  const configured = {
    reddit: true,       // Free .json scraping — no key needed
    hackernews: true,   // Free public API
    mastodon: true,     // Free public API
    googletrends: true, // Free RSS feed
    github: true,       // Free page scraping
    news: !!process.env.NEWS_API_KEY,
    youtube: !!process.env.YOUTUBE_API_KEY,
    tmdb: !!process.env.TMDB_API_KEY,
  };
  res.json({ status: 'ok', apis: configured });
});

// Serve React build in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Content Intelligence API running on port ${PORT}`);
});
