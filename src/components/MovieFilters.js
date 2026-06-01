import React from "react";
import "./MovieFilters.css";

function MovieFilters({ filters, active, onChange, onClear, embedded = false }) {
  const hasActive = active.genre || active.language || active.industry;

  return (
    <aside className={`movie-filters ${embedded ? "movie-filters--embedded" : ""}`}>
      {!embedded && (
      <div className="filters-header">
        <h2>Filters</h2>
        {hasActive && (
          <button type="button" className="filters-clear" onClick={onClear}>
            Clear all
          </button>
        )}
      </div>
      )}

      {embedded && hasActive && (
        <button type="button" className="filters-clear filters-clear--embedded" onClick={onClear}>
          Clear all filters
        </button>
      )}

      <FilterGroup
        label="Industry"
        name="industry"
        options={filters.industries}
        value={active.industry}
        onChange={onChange}
        icons={{ Kollywood: "🎭", Bollywood: "🎬", Tollywood: "🎪", Hollywood: "🌟", Mollywood: "🎞️", Sandalwood: "🏆" }}
      />

      <FilterGroup
        label="Language"
        name="language"
        options={filters.languages}
        value={active.language}
        onChange={onChange}
      />

      <FilterGroup
        label="Genre"
        name="genre"
        options={filters.genres}
        value={active.genre}
        onChange={onChange}
      />

      <div className="filter-hints">
        <p>Smart search tips:</p>
        <ul>
          <li><code>tamil movies</code></li>
          <li><code>bollywood action</code></li>
          <li><code>kollywood thriller</code></li>
        </ul>
      </div>
    </aside>
  );
}

function FilterGroup({ label, name, options, value, onChange, icons = {} }) {
  if (!options || options.length === 0) return null;

  return (
    <div className="filter-group">
      <h3>{label}</h3>
      <div className="filter-chips">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            className={`filter-chip ${value === opt ? "active" : ""}`}
            onClick={() => onChange(name, value === opt ? "" : opt)}
          >
            {icons[opt] && <span aria-hidden="true">{icons[opt]} </span>}
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

export default MovieFilters;
