const fetch = require('node-fetch');

const TMDB_BASE = 'https://api.themoviedb.org/3';

async function getTrending(nicheConfig) {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) throw new Error('TMDB API key not configured');

  const results = [];

  // Fetch trending movies/TV
  try {
    const res = await fetch(`${TMDB_BASE}/trending/all/week?api_key=${encodeURIComponent(apiKey)}`);
    if (!res.ok) throw new Error('TMDB API failed');
    const data = await res.json();

    let items = data.results || [];

    // Filter by genres if niche has genre preferences
    if (nicheConfig.tmdbGenres && nicheConfig.tmdbGenres.length > 0) {
      items = items.filter((item) =>
        item.genre_ids?.some((g) => nicheConfig.tmdbGenres.includes(g))
      );
    }

    // Also filter by keyword relevance in title/overview
    const lowerKeywords = nicheConfig.keywords.map((k) => k.toLowerCase());
    if (nicheConfig.tmdbGenres.length === 0) {
      items = items.filter((item) => {
        const text = `${item.title || item.name || ''} ${item.overview || ''}`.toLowerCase();
        return lowerKeywords.some((kw) => text.includes(kw));
      });
    }

    items.slice(0, 10).forEach((item) => {
      results.push({
        id: item.id,
        title: item.title || item.name,
        overview: (item.overview || '').slice(0, 200),
        url: `https://www.themoviedb.org/${item.media_type}/${item.id}`,
        score: item.vote_average,
        popularity: item.popularity,
        poster: item.poster_path ? `https://image.tmdb.org/t/p/w300${item.poster_path}` : null,
        backdrop: item.backdrop_path ? `https://image.tmdb.org/t/p/w780${item.backdrop_path}` : null,
        releaseDate: item.release_date || item.first_air_date,
        mediaType: item.media_type,
        platform: 'tmdb',
        type: item.media_type === 'tv' ? 'tv_show' : 'movie',
      });
    });
  } catch (e) {
    throw new Error(`TMDB fetch failed: ${e.message}`);
  }

  return results;
}

module.exports = { getTrending };
