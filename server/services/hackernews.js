const fetch = require('node-fetch');

const HN_API = 'https://hacker-news.firebaseio.com/v0';

async function getItem(id) {
  const res = await fetch(`${HN_API}/item/${id}.json`);
  if (!res.ok) return null;
  return res.json();
}

async function getTrending(nicheConfig) {
  const { keywords } = nicheConfig;

  // Fetch top stories
  const res = await fetch(`${HN_API}/topstories.json`);
  if (!res.ok) throw new Error('HackerNews API failed');

  const storyIds = await res.json();
  // Fetch first 80 stories to filter through
  const top80 = storyIds.slice(0, 80);
  const stories = await Promise.all(top80.map(getItem));

  // Filter by niche keywords
  const lowerKeywords = keywords.map((k) => k.toLowerCase());
  const filtered = stories
    .filter((s) => {
      if (!s || !s.title) return false;
      const title = s.title.toLowerCase();
      return lowerKeywords.some((kw) => title.includes(kw));
    })
    .slice(0, 15);

  return filtered.map((s) => ({
    id: s.id,
    title: s.title,
    url: s.url || `https://news.ycombinator.com/item?id=${s.id}`,
    score: s.score,
    comments: s.descendants || 0,
    author: s.by,
    time: new Date(s.time * 1000).toISOString(),
    platform: 'hackernews',
    type: 'article',
  }));
}

module.exports = { getTrending };
