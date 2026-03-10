// Google Trends — FREE, no API key needed
// Uses public RSS feeds for daily trending searches across multiple regions
const fetch = require('node-fetch');

// Multiple regions to get more trending topics
const TRENDS_FEEDS = [
  'https://trends.google.com/trending/rss?geo=US',
  'https://trends.google.com/trending/rss?geo=GB',
  'https://trends.google.com/trending/rss?geo=IN',
];

async function getTrending(nicheConfig) {
  const { keywords } = nicheConfig;
  const results = [];
  const seenTitles = new Set();

  // Build regex patterns with word boundaries to avoid false positives
  const keywordPatterns = keywords.map((k) => new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'));

  const feedPromises = TRENDS_FEEDS.map(async (feedUrl) => {
    try {
      const res = await fetch(feedUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });

      if (!res.ok) return [];
      const xml = await res.text();

      const items = xml.match(/<item>([\s\S]*?)<\/item>/g) || [];
      const matched = [];

      for (const item of items) {
        const title = extractTag(item, 'title');
        if (seenTitles.has(title.toLowerCase())) continue;

        const link = extractTag(item, 'link');
        const traffic = extractTag(item, 'ht:approx_traffic');
        const description = extractTag(item, 'description');
        const pubDate = extractTag(item, 'pubDate');
        const newsItems = extractNewsItems(item);

        // Only include items relevant to the niche (word-boundary matching)
        const fullText = `${title} ${cleanHtml(description)}`;
        const isRelevant = keywordPatterns.some((re) => re.test(fullText));

        if (!isRelevant) continue;

        seenTitles.add(title.toLowerCase());
        matched.push({
          id: `gt-${title.replace(/\s+/g, '-').toLowerCase()}`,
          title,
          url: link || `https://trends.google.com/trending?q=${encodeURIComponent(title)}`,
          score: parseTraffic(traffic),
          traffic: traffic || 'N/A',
          description: cleanHtml(description).slice(0, 200),
          time: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
          relatedNews: newsItems.slice(0, 2),
          isNicheRelevant: true,
          platform: 'googletrends',
          type: 'trend',
        });
      }
      return matched;
    } catch (e) {
      return [];
    }
  });

  try {
    const feedResults = await Promise.all(feedPromises);
    for (const items of feedResults) {
      results.push(...items);
    }
  } catch (e) {
    throw new Error(`Google Trends failed: ${e.message}`);
  }

  // Sort by traffic
  results.sort((a, b) => b.score - a.score);

  return results.slice(0, 15);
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
