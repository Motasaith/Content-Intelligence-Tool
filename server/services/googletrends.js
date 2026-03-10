// Google Trends — FREE, no API key needed
// Uses the public RSS feed for daily trending searches
const fetch = require('node-fetch');

const TRENDS_RSS = 'https://trends.google.com/trending/rss?geo=US';

async function getTrending(nicheConfig) {
  const { keywords } = nicheConfig;
  const results = [];

  try {
    const res = await fetch(TRENDS_RSS, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!res.ok) throw new Error('Google Trends RSS failed');
    const xml = await res.text();

    // Simple XML parsing for RSS items
    const items = xml.match(/<item>([\s\S]*?)<\/item>/g) || [];
    const lowerKeywords = keywords.map((k) => k.toLowerCase());

    for (const item of items) {
      const title = extractTag(item, 'title');
      const link = extractTag(item, 'link');
      const traffic = extractTag(item, 'ht:approx_traffic');
      const description = extractTag(item, 'description');
      const pubDate = extractTag(item, 'pubDate');
      const newsItems = extractNewsItems(item);

      // Check relevance to niche
      const text = `${title} ${description}`.toLowerCase();
      const isRelevant = lowerKeywords.some((kw) => text.includes(kw));

      results.push({
        id: `gt-${title.replace(/\s+/g, '-').toLowerCase()}`,
        title,
        url: link || `https://trends.google.com/trending?q=${encodeURIComponent(title)}`,
        score: parseTraffic(traffic),
        traffic: traffic || 'N/A',
        description: cleanHtml(description).slice(0, 200),
        time: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
        relatedNews: newsItems.slice(0, 2),
        isNicheRelevant: isRelevant,
        platform: 'googletrends',
        type: 'trend',
      });
    }
  } catch (e) {
    throw new Error(`Google Trends failed: ${e.message}`);
  }

  // Sort: niche-relevant first, then by traffic
  results.sort((a, b) => {
    if (a.isNicheRelevant !== b.isNicheRelevant) return b.isNicheRelevant ? 1 : -1;
    return b.score - a.score;
  });

  return results.slice(0, 20);
}

function extractTag(xml, tag) {
  const match = xml.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?(.*?)(?:\\]\\]>)?<\\/${tag}>`, 's'));
  return match ? match[1].trim() : '';
}

function cleanHtml(html) {
  return html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').trim();
}

function parseTraffic(traffic) {
  if (!traffic) return 0;
  const cleaned = traffic.replace(/[^0-9KMkm+]/g, '');
  if (cleaned.includes('M') || cleaned.includes('m')) return parseFloat(cleaned) * 1000000;
  if (cleaned.includes('K') || cleaned.includes('k')) return parseFloat(cleaned) * 1000;
  return parseInt(cleaned, 10) || 0;
}

function extractNewsItems(item) {
  const newsItems = [];
  const newsMatches = item.match(/<ht:news_item>([\s\S]*?)<\/ht:news_item>/g) || [];
  for (const news of newsMatches) {
    const title = extractTag(news, 'ht:news_item_title');
    const url = extractTag(news, 'ht:news_item_url');
    const source = extractTag(news, 'ht:news_item_source');
    if (title) newsItems.push({ title: cleanHtml(title), url, source });
  }
  return newsItems;
}

module.exports = { getTrending };
