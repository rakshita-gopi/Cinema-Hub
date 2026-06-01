import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Layout from "../components/Layout";
import { StarRating, MoviePoster, VideoPreview } from "../components/StarRating";
import MovieListActions from "../components/MovieListActions";
import { api } from "../utils/api";
import { formatReleaseDate, formatRuntime, getMovieGradient } from "../utils/formatters";
import "./MovieDetailPage.css";

const FIELD_LABELS = {
  id: "ID",
  title: "Title",
  original_title: "Original Title",
  tagline: "Tagline",
  overview: "Overview",
  release_date: "Release Date",
  runtime: "Runtime",
  status: "Status",
  vote_average: "Box Office Rating",
  vote_count: "Vote Count",
  language: "Language",
  industry: "Industry",
  genres: "Genres",
};

function MovieDetailPage() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchMovie() {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.getMovie(id);
        setMovie(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchMovie();
  }, [id]);

  function renderFieldValue(key, value) {
    if (key === "release_date") return formatReleaseDate(value);
    if (key === "runtime") return formatRuntime(value);
    if (key === "vote_average") return null;
    if (key === "genres") return (value || []).join(", ") || "—";
    if (key === "tagline" && !value) return "No tagline available";
    if (key === "overview") return value;
    return value != null ? String(value) : "—";
  }

  const heroStyle = movie?.backdrop_url
    ? { backgroundImage: `url(${movie.backdrop_url})` }
    : { background: getMovieGradient(movie?.title) };

  return (
    <Layout>
      <div className="movie-detail-page">
        <Link to="/home" className="back-link">← Back to movies</Link>

        {loading && (
          <div className="detail-loading">
            <div className="detail-skeleton-hero" />
            <div className="detail-skeleton-body" />
          </div>
        )}

        {error && <div className="detail-error">{error}</div>}

        {!loading && !error && movie && (
          <article className="detail-content animate-detail-in">
            <div className="detail-hero" style={heroStyle}>
              <div className="detail-hero-overlay" />
              <div className="detail-hero-inner">
                <div className="detail-poster-wrap">
                  <MoviePoster title={movie.title} posterUrl={movie.poster_url} className="detail-poster" />
                </div>
                <div className="detail-hero-content">
                  <span className="detail-status">{movie.status}</span>
                  <div className="detail-badges">
                    {movie.industry && <span className="meta-chip">{movie.industry}</span>}
                    {movie.language && <span className="meta-chip">{movie.language}</span>}
                  </div>
                  <h1 className="detail-title">{movie.title}</h1>
                  {movie.tagline && (
                    <p className="detail-tagline">&ldquo;{movie.tagline}&rdquo;</p>
                  )}
                  <StarRating rating={movie.box_office_rating ?? movie.vote_average} size="lg" />
                  <MovieListActions movieId={movie.id} variant="detail" />
                  <div className="detail-meta-row">
                    <span className="meta-chip">📅 {formatReleaseDate(movie.release_date)}</span>
                    <span className="meta-chip">⏱ {formatRuntime(movie.runtime)}</span>
                    {(movie.genres || []).slice(0, 3).map((g) => (
                      <span key={g} className="meta-chip genre">{g}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="detail-body">
              {movie.video_id && (
                <VideoPreview videoId={movie.video_id} title={movie.title} />
              )}

              <section className="detail-overview">
                <h2>Overview</h2>
                <p>{movie.overview}</p>
              </section>

              <section className="detail-fields">
                <h2>All Details</h2>
                <dl className="fields-grid">
                  {Object.keys(FIELD_LABELS).map((key) => (
                    <div key={key} className="field-item">
                      <dt>{FIELD_LABELS[key]}</dt>
                      <dd className={key === "overview" ? "field-long" : ""}>
                        {key === "vote_average" ? (
                          <StarRating rating={movie.box_office_rating ?? movie[key]} size="md" />
                        ) : (
                          renderFieldValue(key, movie[key])
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <Link to="/home" className="btn-back-list">← Return to movie list</Link>
            </div>
          </article>
        )}
      </div>
    </Layout>
  );
}

export default MovieDetailPage;
