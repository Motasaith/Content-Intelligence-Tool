// GitHub Trending — FREE, no API key, scrape the page
const fetch = require('node-fetch');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

async function getTrending(nicheConfig) {
  const { githubLanguage, keywords } = nicheConfig;

  // Skip niches that aren't tech-related
  if (!githubLanguage && !nicheConfig.githubQuery) return [];

  const lang = githubLanguage ? `/${encodeURIComponent(githubLanguage)}` : '';
  const url = `https://github.com/trending${lang}?since=daily`;

  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (!res.ok) throw new Error('GitHub Trending fetch failed');
    const html = await res.text();

    const repos = [];
    // Parse article.Box-row elements
    const articles = html.match(/<article class="Box-row"[\s\S]*?<\/article>/g) || [];

    for (const article of articles) {
      // Repo name: <h2><a href="/owner/repo">
      const nameMatch = article.match(/<h2[^>]*>[\s\S]*?<a[^>]*href="\/([^"]+)"[\s\S]*?<\/a>/);
      const fullName = nameMatch ? nameMatch[1].trim() : null;
      if (!fullName) continue;

      // Description
      const descMatch = article.match(/<p class="[^"]*col-9[^"]*"[^>]*>([\s\S]*?)<\/p>/);
      const description = descMatch ? descMatch[1].replace(/<[^>]*>/g, '').trim() : '';

      // Language
      const langMatch = article.match(/<span itemprop="programmingLanguage">(.*?)<\/span>/);
      const language = langMatch ? langMatch[1].trim() : '';

      // Stars today
      const starsMatch = article.match(/(\d[\d,]*)\s+stars\s+today/);
      const starsToday = starsMatch ? parseInt(starsMatch[1].replace(/,/g, ''), 10) : 0;

      // Total stars
      const totalStarsMatch = article.match(/\/stargazers[\s\S]*?>([\s\S]*?)<\/a>/);
      const totalStars = totalStarsMatch
        ? parseInt(totalStarsMatch[1].replace(/[^0-9]/g, ''), 10)
        : 0;

      // Forks
      const forksMatch = article.match(/\/forks[\s\S]*?>([\s\S]*?)<\/a>/);
      const forks = forksMatch
        ? parseInt(forksMatch[1].replace(/[^0-9]/g, ''), 10)
        : 0;

      repos.push({
        id: `gh-${fullName.replace('/', '-')}`,
        title: fullName,
        description: description.slice(0, 200),
        url: `https://github.com/${fullName}`,
        score: starsToday,
        totalStars,
        forks,
        language,
        platform: 'github',
        type: 'repository',
      });
    }

    // Filter by niche keywords if not a language-specific search
    if (!githubLanguage && keywords) {
      const lowerKeywords = keywords.map((k) => k.toLowerCase());
      return repos.filter((r) => {
        const text = `${r.title} ${r.description}`.toLowerCase();
        return lowerKeywords.some((kw) => text.includes(kw));
      }).slice(0, 15);
    }

    return repos.slice(0, 15);
  } catch (e) {
    throw new Error(`GitHub Trending failed: ${e.message}`);
  }
}

module.exports = { getTrending };
