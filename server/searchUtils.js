const GENRE_KEYWORDS = {
  action: "Action",
  comedy: "Comedy",
  drama: "Drama",
  horror: "Horror",
  romance: "Romance",
  thriller: "Thriller",
  scifi: "Sci-Fi",
  "sci-fi": "Sci-Fi",
  fantasy: "Fantasy",
  animation: "Animation",
  family: "Family",
  crime: "Crime",
  adventure: "Adventure",
  musical: "Musical",
};

const SEARCH_ALIASES = {
  tamil: { language: "Tamil", industry: "Kollywood" },
  kollywood: { industry: "Kollywood", language: "Tamil" },
  hindi: { language: "Hindi", industry: "Bollywood" },
  bollywood: { industry: "Bollywood", language: "Hindi" },
  telugu: { language: "Telugu", industry: "Tollywood" },
  tollywood: { industry: "Tollywood", language: "Telugu" },
  malayalam: { language: "Malayalam", industry: "Mollywood" },
  mollywood: { industry: "Mollywood", language: "Malayalam" },
  kannada: { language: "Kannada", industry: "Sandalwood" },
  sandalwood: { industry: "Sandalwood", language: "Kannada" },
  english: { language: "English" },
  hollywood: { industry: "Hollywood" },
  french: { language: "French" },
  japanese: { language: "Japanese" },
  korean: { language: "Korean" },
  movies: {},
  movie: {},
  film: {},
  films: {},
};

function normalize(str) {
  return (str || "").toLowerCase().trim();
}

function parseSearchQuery(rawQuery) {
  const tokens = normalize(rawQuery).split(/\s+/).filter(Boolean);
  const constraints = { language: null, industry: null, genre: null };
  const textTokens = [];

  tokens.forEach((token) => {
    if (SEARCH_ALIASES[token]) {
      Object.assign(constraints, SEARCH_ALIASES[token]);
    } else if (GENRE_KEYWORDS[token]) {
      constraints.genre = GENRE_KEYWORDS[token];
    } else {
      textTokens.push(token);
    }
  });

  return { text: textTokens.join(" "), constraints };
}

function movieMatchesText(movie, text) {
  if (!text) return true;
  const haystack = [
    movie.title,
    movie.original_title,
    movie.tagline,
    movie.overview,
    ...(movie.genres || []),
    movie.language,
    movie.industry,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return text.split(/\s+/).every((word) => haystack.includes(word));
}

function filterMovies(movies, { q, genre, language, industry }) {
  const parsed = parseSearchQuery(q || "");
  const activeGenre = genre || parsed.constraints.genre;
  const activeLanguage = language || parsed.constraints.language;
  const activeIndustry = industry || parsed.constraints.industry;

  return movies.filter((movie) => {
    if (activeGenre && !(movie.genres || []).includes(activeGenre)) return false;
    if (activeLanguage && normalize(movie.language) !== normalize(activeLanguage)) return false;
    if (activeIndustry && normalize(movie.industry) !== normalize(activeIndustry)) return false;
    if (!movieMatchesText(movie, parsed.text)) return false;
    return true;
  });
}

function getFilterOptions(movies) {
  const genres = new Set();
  const languages = new Set();
  const industries = new Set();

  movies.forEach((m) => {
    (m.genres || []).forEach((g) => genres.add(g));
    if (m.language) languages.add(m.language);
    if (m.industry) industries.add(m.industry);
  });

  return {
    genres: [...genres].sort(),
    languages: [...languages].sort(),
    industries: [...industries].sort(),
  };
}

module.exports = { parseSearchQuery, filterMovies, getFilterOptions, movieMatchesText };
