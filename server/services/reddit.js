const fetch = require('node-fetch');

let accessToken = null;
let tokenExpiry = 0;

async function getAccessToken() {
  const clientId = process.env.REDDIT_CLIENT_ID;
  const clientSecret = process.env.REDDIT_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Reddit API credentials not configured');
  }

  // Reuse token if still valid
  if (accessToken && Date.now() < tokenExpiry) {
    return accessToken;
  }

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const res = await fetch('https://www.reddit.com/api/v1/access_token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': process.env.REDDIT_USER_AGENT || 'ContentIntelligenceTool/1.0',
    },
    body: 'grant_type=client_credentials',
  });

  if (!res.ok) throw new Error('Reddit auth failed');
  const data = await res.json();
  accessToken = data.access_token;
  tokenExpiry = Date.now() + (data.expires_in - 60) * 1000;
  return accessToken;
}

async function getTrending(nicheConfig) {
  const token = await getAccessToken();
  const userAgent = process.env.REDDIT_USER_AGENT || 'ContentIntelligenceTool/1.0';
  const results = [];

  for (const sub of nicheConfig.subreddits) {
    try {
      const res = await fetch(`https://oauth.reddit.com/r/${encodeURIComponent(sub)}/hot?limit=10`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'User-Agent': userAgent,
        },
      });

      if (!res.ok) continue;
      const data = await res.json();

      if (data?.data?.children) {
        data.data.children.forEach((child) => {
          const post = child.data;
          results.push({
            id: post.id,
            title: post.title,
            url: `https://reddit.com${post.permalink}`,
            score: post.score,
            comments: post.num_comments,
            author: post.author,
            subreddit: post.subreddit_name_prefixed,
            thumbnail: post.thumbnail !== 'self' && post.thumbnail !== 'default' ? post.thumbnail : null,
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

  // Sort by score descending, return top 15
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, 15);
}

module.exports = { getTrending };
