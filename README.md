# 📊 Content Intelligence Tool

**Trending content tracker for social media agencies.** Know what's trending in any niche — cricket, tech, fashion, gaming, movies, and more — across Reddit, HackerNews, YouTube, Mastodon & TMDB in real-time.

![Dashboard](https://img.shields.io/badge/Status-Ready-brightgreen) ![Node](https://img.shields.io/badge/Node-18+-blue) ![React](https://img.shields.io/badge/React-18-61dafb)

---

## 🔌 API Setup — What You Need

| Platform | Key Required? | Cost | Where to Get |
|----------|:---:|------|-------------|
| **HackerNews** | ❌ No | Free | Fully public API — no setup needed |
| **Mastodon** | ❌ No | Free | Public trending endpoints — no setup needed |
| **Reddit** | ✅ Yes | Free | [reddit.com/prefs/apps](https://www.reddit.com/prefs/apps) → Create "script" app |
| **TMDB** | ✅ Yes | Free | [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api) → Request API key |
| **YouTube** | ✅ Yes | Free (10K quota/day) | [Google Cloud Console](https://console.cloud.google.com) → Enable YouTube Data API v3 → Create API Key |

> **HackerNews and Mastodon work immediately with zero configuration.** The other 3 need free API keys.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure API Keys
Edit the `.env` file in the root folder:
```env
REDDIT_CLIENT_ID=your_reddit_client_id
REDDIT_CLIENT_SECRET=your_reddit_client_secret
YOUTUBE_API_KEY=your_youtube_api_key
TMDB_API_KEY=your_tmdb_api_key
```

### 3. Start the App
```bash
npm run dev
```
This starts both the backend (port 5000) and frontend (port 3000).

- **Dashboard:** http://localhost:3000
- **API:** http://localhost:5000/api/health

---

## 📁 Project Structure

```
Content Intelligence Tool/
├── server/
│   ├── index.js              # Express API server
│   ├── config/
│   │   └── niches.js         # Niche definitions & keywords
│   ├── routes/
│   │   ├── trending.js       # /api/trending/:niche endpoints
│   │   └── niches.js         # /api/niches endpoint
│   └── services/
│       ├── reddit.js         # Reddit OAuth + hot posts
│       ├── hackernews.js     # HN top stories (public API)
│       ├── mastodon.js       # Mastodon trending tags/statuses
│       ├── tmdb.js           # TMDB trending movies/TV
│       └── youtube.js        # YouTube search trending
├── client/
│   ├── public/index.html
│   └── src/
│       ├── App.js            # Main dashboard app
│       ├── index.css          # Full responsive styling
│       └── components/
│           ├── Header.js      # Logo, API status, refresh
│           ├── NicheSelector.js  # Niche pill buttons
│           ├── StatsBar.js    # Summary statistics cards
│           ├── PlatformTabs.js   # Platform filter tabs
│           ├── ContentGrid.js    # Card grid layout
│           └── ContentCard.js    # Individual content card
├── .env                       # Your API keys (edit this)
├── .env.example               # Template
└── package.json
```

---

## 🎯 Available Niches

| Niche | Platforms Searched |
|-------|-------------------|
| 🏏 Cricket | Reddit (r/Cricket, r/ipl), HackerNews, YouTube, Mastodon |
| 💻 Technology | Reddit (r/technology, r/programming), HN, YouTube, Mastodon, TMDB |
| 👗 Fashion | Reddit (r/fashion, r/streetwear), YouTube, Mastodon |
| 🎮 Gaming | Reddit (r/gaming, r/pcgaming), HN, YouTube, Mastodon |
| 🎬 Movies & TV | Reddit (r/movies, r/television), YouTube, Mastodon, TMDB |
| 💪 Fitness | Reddit (r/fitness, r/nutrition), YouTube, Mastodon |
| 📈 Finance | Reddit (r/finance, r/stocks), HN, YouTube, Mastodon |
| 🍕 Food & Cooking | Reddit (r/food, r/cooking), YouTube, Mastodon |

---

## 📡 API Endpoints

```
GET /api/health                    → API status & connected services
GET /api/niches                    → List all available niches
GET /api/trending/:niche           → All platforms for a niche
GET /api/trending/:niche/:platform → Single platform for a niche
```

**Example:**
```bash
curl http://localhost:5000/api/trending/tech
curl http://localhost:5000/api/trending/cricket/reddit
```

---

## 🔒 How to Get Each API Key

### Reddit (2 minutes)
1. Go to https://www.reddit.com/prefs/apps
2. Click **"create another app..."**
3. Select **"script"** type
4. Set redirect URI to `http://localhost`
5. Copy the **Client ID** (under app name) and **Secret**

### YouTube Data API (3 minutes)
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project (or select existing)
3. Go to **APIs & Services → Library**
4. Search for **"YouTube Data API v3"** → Enable it
5. Go to **Credentials → Create Credentials → API Key**
6. Copy the API key

### TMDB (2 minutes)
1. Register at https://www.themoviedb.org/signup
2. Go to **Settings → API**
3. Request an API key (select "Developer")
4. Copy the **API Key (v3 auth)**

---

## 💰 Business Model (for Agencies)

- **Per Report:** Generate on-demand trending reports for clients
- **Monthly Subscription:** Real-time dashboard access per niche
- **White Label:** Rebrand with your agency's logo and colors
- **Custom Niches:** Add industry-specific niches for clients

---

## 🛠️ Production Deployment

```bash
# Build the React frontend
npm run build

# Start in production mode
NODE_ENV=production npm run server
```

The server will serve the React build at port 5000.
