import React, { useState } from "react";
import { useLists } from "../context/ListsContext";
import "./MovieListActions.css";

function MovieListActions({ movieId, compact = false, variant = "compact" }) {
  const { isInWatchlist, isInFavorites, toggleWatchlist, toggleFavorite } = useLists();
  const [loading, setLoading] = useState(null);

  async function handleToggle(type, e) {
    e.preventDefault();
    e.stopPropagation();
    if (loading) return;
    setLoading(type);
    try {
      if (type === "watchlist") await toggleWatchlist(movieId);
      else await toggleFavorite(movieId);
    } catch (_) {
      /* ignore */
    } finally {
      setLoading(null);
    }
  }

  const inWatchlist = isInWatchlist(movieId);
  const inFavorites = isInFavorites(movieId);

  return (
    <div
      className={`movie-list-actions ${compact ? "compact" : ""} ${variant === "detail" ? "movie-detail-actions" : ""}`}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className={`list-action-btn watchlist ${inWatchlist ? "active" : ""}`}
        onClick={(e) => handleToggle("watchlist", e)}
        disabled={loading === "watchlist"}
        aria-label={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
        title={inWatchlist ? "In watchlist" : "Add to watchlist"}
      >
        {inWatchlist ? "✓" : "+"}
      </button>
      <button
        type="button"
        className={`list-action-btn favorite ${inFavorites ? "active" : ""}`}
        onClick={(e) => handleToggle("favorites", e)}
        disabled={loading === "favorites"}
        aria-label={inFavorites ? "Remove from favorites" : "Add to favorites"}
        title={inFavorites ? "In favorites" : "Add to favorites"}
      >
        ♥
      </button>
    </div>
  );
}

export default MovieListActions;
