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
    reddit: !!(process.env.REDDIT_CLIENT_ID && process.env.REDDIT_CLIENT_SECRET),
    youtube: !!process.env.YOUTUBE_API_KEY,
    tmdb: !!process.env.TMDB_API_KEY,
    hackernews: true,
    mastodon: true,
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
