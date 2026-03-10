// Reddit FREE scraping — no API key needed!
// Just append .json to any Reddit URL
const fetch = require('node-fetch');

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.5',
  'Connection': 'keep-alive',
};

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function getTrending(nicheConfig) {
  const results = [];

  for (let i = 0; i < nicheConfig.subreddits.length; i++) {
    const sub = nicheConfig.subreddits[i];
    if (i > 0) await delay(1500); // Be polite between requests

    try {
      const res = await fetch(
        `https://www.reddit.com/r/${encodeURIComponent(sub)}/hot.json?limit=15`,
        { headers: HEADERS, redirect: 'follow' }
      );

      if (!res.ok) continue;
      const data = await res.json();

      if (data?.data?.children) {
        data.data.children.forEach((child) => {
          const post = child.data;
          if (post.stickied) return; // Skip pinned posts
          results.push({
            id: post.id,
            title: post.title,
            url: `https://reddit.com${post.permalink}`,
            score: post.score,
            comments: post.num_comments,
            author: post.author,
            subreddit: post.subreddit_name_prefixed,
            thumbnail:
              post.thumbnail && post.thumbnail !== 'self' && post.thumbnail !== 'default' && post.thumbnail !== 'nsfw'
                ? post.thumbnail
                : null,
            time: new Date(post.created_utc * 1000).toISOString(),
            platform: 'reddit',
            type: 'post',
          });
        });
      }
    } catch (e) {
      // Skip failed subreddit
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, 20);
}

module.exports = { getTrending };
