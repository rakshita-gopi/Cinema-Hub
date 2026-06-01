import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import MovieFilters from "../components/MovieFilters";
import { StarRating, MoviePoster } from "../components/StarRating";
import MovieListActions from "../components/MovieListActions";
import { api } from "../utils/api";
import "./MovieListPage.css";

function MovieListPage() {
  const [movies, setMovies] = useState([]);
  const [filters, setFilters] = useState({ genres: [], languages: [], industries: [] });
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeFilters, setActiveFilters] = useState({ genre: "", language: "", industry: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    api.getFilters().then(({ data }) => setFilters(data)).catch(() => {});
  }, []);

  const fetchMovies = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.getMovies({
        q: debouncedSearch,
        ...activeFilters,
      });
      setMovies(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, activeFilters]);

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  function handleFilterChange(name, value) {
    setActiveFilters((prev) => ({ ...prev, [name]: value }));
  }

  function clearFilters() {
    setActiveFilters({ genre: "", language: "", industry: "" });
    setSearch("");
  }

  return (
    <Layout>
      <div className="movie-list-page">
        <header className="list-header">
          <div>
            <h1 className="list-title">Discover Movies</h1>
            <p className="list-subtitle">
              {loading ? "Searching..." : `${movies.length} films found`}
            </p>
          </div>
          <div className="search-wrap">
            <span className="search-icon" aria-hidden="true">🔍</span>
            <input
              type="search"
              className="search-input"
              placeholder='Try "tamil movies", "bollywood action"...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </header>

        <div className="list-layout">
          <MovieFilters
            filters={filters}
            active={activeFilters}
            onChange={handleFilterChange}
            onClear={clearFilters}
          />

          <div className="list-results">
            {loading && (
              <div className="movies-loading">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="skeleton-card" style={{ animationDelay: `${i * 0.08}s` }} />
                ))}
              </div>
            )}

            {error && <div className="list-error">{error}</div>}

            {!loading && !error && movies.length === 0 && (
              <div className="empty-state">
                <span aria-hidden="true">🎭</span>
                <p>No movies found. Try adjusting your search or filters.</p>
              </div>
            )}

            {!loading && !error && movies.length > 0 && (
              <div className="movies-grid">
                {movies.map((movie, index) => (
                  <Link
                    key={movie.id}
                    to={`/movies/${movie.id}`}
                    className="movie-card"
                    style={{ animationDelay: `${Math.min(index * 0.04, 0.6)}s` }}
                  >
                    <div className="movie-card-poster">
                      <MovieListActions movieId={movie.id} compact />
                      <MoviePoster title={movie.title} posterUrl={movie.poster_url} />
                      <div className="movie-rating-badge">
                        <StarRating rating={movie.box_office_rating ?? movie.vote_average} size="sm" showValue={false} label="" />
                      </div>
                      {movie.video_id && (
                        <span className="movie-video-badge" aria-label="Has trailer">▶</span>
                      )}
                    </div>
                    <div className="movie-card-body">
                      <div className="movie-card-meta">
                        {movie.industry && <span className="meta-tag">{movie.industry}</span>}
                        {movie.language && <span className="meta-tag lang">{movie.language}</span>}
                      </div>
                      <h2 className="movie-card-title">{movie.title}</h2>
                      <p className="movie-card-tagline">
                        {movie.tagline || "No tagline available"}
                      </p>
                      <StarRating rating={movie.box_office_rating ?? movie.vote_average} size="sm" label="" />
                      <div className="movie-card-footer">
                        <span className="view-details">View details →</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default MovieListPage;
