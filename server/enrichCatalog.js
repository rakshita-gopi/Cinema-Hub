const fs = require("fs");
const path = require("path");
const mediaDatabase = require("./mediaDatabase");
const boxOfficeRatings = require("./boxOfficeRatings");

const TMDB_BASE = "https://image.tmdb.org/t/p";
const ADDITIONAL_PATH = path.join(__dirname, "additionalMovies.json");

const DEFAULTS = {
  genres: ["Drama"],
  language: "English",
  industry: "Hollywood",
};

function applyMedia(movie) {
  const media = mediaDatabase[movie.id];
  const enriched = { ...DEFAULTS, ...movie };

  if (media) {
    enriched.genres = media.genres || enriched.genres;
    enriched.language = media.language || enriched.language;
    enriched.industry = media.industry || enriched.industry;
    if (media.poster) {
      enriched.poster_url = `${TMDB_BASE}/w500${media.poster}`;
      enriched.backdrop_url = `${TMDB_BASE}/w1280${media.backdrop || media.poster}`;
    }
    if (media.video) {
      enriched.video_id = media.video;
    }
  }

  if (!enriched.poster_url && enriched.poster_path) {
    enriched.poster_url = `${TMDB_BASE}/w500${enriched.poster_path}`;
  }
  if (!enriched.backdrop_url && enriched.backdrop_path) {
    enriched.backdrop_url = `${TMDB_BASE}/w1280${enriched.backdrop_path}`;
  }
  if (!enriched.poster_url && enriched.title) {
    enriched.poster_url = `https://placehold.co/400x600/1a1a2e/e94560?font=inter&text=${encodeURIComponent(enriched.title.slice(0, 20))}`;
  }

  const verifiedRating = boxOfficeRatings[movie.id];
  if (verifiedRating != null) {
    enriched.vote_average = verifiedRating;
  }
  const rating = verifiedRating != null ? verifiedRating : enriched.vote_average;
  enriched.box_office_rating = rating != null ? Number(Number(rating).toFixed(1)) : null;
  if (enriched.box_office_rating != null) {
    enriched.vote_average = enriched.box_office_rating;
  }

  return enriched;
}

function loadCatalog() {
  const basePath = path.join(__dirname, "movies_metadata.json");
  const base = JSON.parse(fs.readFileSync(basePath, "utf8"));
  let additional = [];
  if (fs.existsSync(ADDITIONAL_PATH)) {
    additional = JSON.parse(fs.readFileSync(ADDITIONAL_PATH, "utf8"));
  }
  const seen = new Set();
  const merged = [];

  [...base, ...additional].forEach((movie) => {
    if (seen.has(movie.id)) return;
    seen.add(movie.id);
    merged.push(applyMedia(movie));
  });

  return merged;
}

module.exports = { loadCatalog, applyMedia };
