import React from "react";
import { Link } from "react-router-dom";
import { MoviePoster } from "./StarRating";
import { StarRating } from "./StarRating";
import MovieListActions from "./MovieListActions";
import "./SavedMovieGrid.css";

function SavedMovieGrid({ movies, emptyMessage }) {
  if (!movies || movies.length === 0) {
    return (
      <div className="saved-empty">
        <span aria-hidden="true">🎬</span>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="saved-movies-grid">
      {movies.map((movie) => (
        <div key={movie.id} className="saved-movie-card">
          <Link to={`/movies/${movie.id}`} className="saved-movie-link">
            <div className="saved-movie-poster">
              <MoviePoster title={movie.title} posterUrl={movie.poster_url} />
            </div>
            <div className="saved-movie-info">
              <h3>{movie.title}</h3>
              <StarRating rating={movie.vote_average} size="sm" />
            </div>
          </Link>
          <MovieListActions movieId={movie.id} />
        </div>
      ))}
    </div>
  );
}

export default SavedMovieGrid;
