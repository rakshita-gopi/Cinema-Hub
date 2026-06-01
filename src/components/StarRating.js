import React from "react";
import { getMovieCoverStyle } from "../utils/formatters";
import "./StarRating.css";

export function StarRating({ rating, size = "md", showValue = true, label = "" }) {
  const score = Math.max(0, Math.min(10, Number(rating) || 0));
  const stars = 5;
  const filled = score / 2;

  return (
    <div className={`star-rating star-rating--${size}`} aria-label={`${label} rating ${score} out of 10`}>
      {label && size !== "sm" && <span className="star-label">{label}</span>}
      <div className="stars" aria-hidden="true">
        {[...Array(stars)].map((_, i) => {
          const fill = Math.max(0, Math.min(1, filled - i));
          return (
            <span key={i} className="star-wrap">
              <span className="star star-empty">★</span>
              <span className="star star-filled" style={{ width: `${fill * 100}%` }}>
                ★
              </span>
            </span>
          );
        })}
      </div>
      {showValue && <span className="star-value">{score.toFixed(1)}/10</span>}
    </div>
  );
}

export function MoviePoster({ title, className = "" }) {
  const coverStyle = getMovieCoverStyle(title);
  const letter = (title || "?").charAt(0).toUpperCase();

  return (
    <div
      className={`movie-poster-fallback ${className}`}
      style={coverStyle}
      aria-label={`${title} cover`}
    >
      <span className="poster-letter" aria-hidden="true">
        {letter}
      </span>
    </div>
  );
}

export function VideoPreview({ videoId, title }) {
  const [playing, setPlaying] = React.useState(false);

  if (!videoId) return null;

  return (
    <div className="video-preview">
      <h3 className="video-preview-title">Trailer Preview</h3>
      {!playing ? (
        <button
          type="button"
          className="video-preview-trigger"
          onClick={() => setPlaying(true)}
          aria-label={`Play ${title} trailer`}
        >
          <img
            src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
            alt=""
            className="video-thumb"
            onError={(e) => {
              e.target.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
            }}
          />
          <span className="play-btn">
            <span className="play-icon" aria-hidden="true">▶</span>
          </span>
        </button>
      ) : (
        <div className="video-embed-wrap">
          <iframe
            title={`${title} trailer`}
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
    </div>
  );
}
