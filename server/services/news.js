// NewsAPI — trending news articles by niche
const fetch = require('node-fetch');

const NEWS_BASE = 'https://newsapi.org/v2';

async function getTrending(nicheConfig) {
  const apiKey = process.env.NEWS_API_KEY;
  if (!apiKey) return [];

  const query = encodeURIComponent(nicheConfig.keywords.slice(0, 3).join(' OR '));
  const url = `${NEWS_BASE}/everything?q=${query}&sortBy=publishedAt&pageSize=15&language=en&apiKey=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`NewsAPI failed: ${res.status}`);
  const data = await res.json();

  return (data.articles || []).map((a, i) => ({
    id: `news-${i}-${Date.now()}`,
    title: a.title,
    description: (a.description || '').slice(0, 200),
    url: a.url,
    thumbnail: a.urlToImage || null,
    author: a.author,
    source: a.source?.name,
    time: a.publishedAt,
    platform: 'news',
    type: 'article',
  }));
}

module.exports = { getTrending };
