const fetch = require('node-fetch');

const YT_BASE = 'https://www.googleapis.com/youtube/v3';

async function getTrending(nicheConfig) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) throw new Error('YouTube API key not configured');

  const query = encodeURIComponent(nicheConfig.youtubeQuery);
  const url = `${YT_BASE}/search?part=snippet&q=${query}&type=video&order=viewCount&maxResults=10&publishedAfter=${getDateWeekAgo()}&key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url);
  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`YouTube API failed: ${res.status}`);
  }
  const data = await res.json();

  const items = (data.items || []).map((item) => ({
    id: item.id.videoId,
    title: item.snippet.title,
    description: (item.snippet.description || '').slice(0, 200),
    url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
    thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url,
    channel: item.snippet.channelTitle,
    time: item.snippet.publishedAt,
    platform: 'youtube',
    type: 'video',
  }));

  return items;
}

function getDateWeekAgo() {
  const d = new Date();
  d.setDate(d.getDate() - 7);
  return d.toISOString();
}

module.exports = { getTrending };
