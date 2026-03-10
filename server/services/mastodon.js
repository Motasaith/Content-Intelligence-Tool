const fetch = require('node-fetch');

const INSTANCE = process.env.MASTODON_INSTANCE || 'https://mastodon.social';

async function getTrending(nicheConfig) {
  const { mastodonTags, keywords } = nicheConfig;
  const results = [];

  // 1. Fetch trending tags
  try {
    const tagsRes = await fetch(`${INSTANCE}/api/v1/trends/tags`);
    if (tagsRes.ok) {
      const tags = await tagsRes.json();
      const lowerKeywords = keywords.map((k) => k.toLowerCase());

      const relevantTags = tags.filter((tag) => {
        const tagName = tag.name.toLowerCase();
        return (
          mastodonTags.some((mt) => tagName.includes(mt.toLowerCase())) ||
          lowerKeywords.some((kw) => tagName.includes(kw))
        );
      });

      relevantTags.forEach((tag) => {
        const todayHistory = tag.history?.[0];
        results.push({
          id: `tag-${tag.name}`,
          title: `#${tag.name}`,
          url: `${INSTANCE}/tags/${tag.name}`,
          score: todayHistory ? parseInt(todayHistory.accounts, 10) : 0,
          uses: todayHistory ? parseInt(todayHistory.uses, 10) : 0,
          platform: 'mastodon',
          type: 'hashtag',
        });
      });
    }
  } catch (e) {
    // Tag fetch failed, continue with statuses
  }

  // 2. Fetch trending statuses
  try {
    const statusRes = await fetch(`${INSTANCE}/api/v1/trends/statuses`);
    if (statusRes.ok) {
      const statuses = await statusRes.json();
      const lowerKeywords = keywords.map((k) => k.toLowerCase());

      const relevant = statuses
        .filter((s) => {
          const text = (s.content || '').replace(/<[^>]*>/g, '').toLowerCase();
          return lowerKeywords.some((kw) => text.includes(kw));
        })
        .slice(0, 10);

      relevant.forEach((s) => {
        results.push({
          id: s.id,
          title: (s.content || '').replace(/<[^>]*>/g, '').slice(0, 200),
          url: s.url,
          score: s.favourites_count || 0,
          reblogs: s.reblogs_count || 0,
          author: s.account?.display_name || s.account?.username,
          time: s.created_at,
          platform: 'mastodon',
          type: 'status',
        });
      });
    }
  } catch (e) {
    // Status fetch failed
  }

  return results;
}

module.exports = { getTrending };
