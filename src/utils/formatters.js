export function parseReleaseDate(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split("/");
  if (parts.length !== 3) return null;
  const [day, month, year] = parts;
  const fullYear = parseInt(year, 10) > 50 ? `19${year}` : `20${year}`;
  return new Date(`${fullYear}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`);
}

export function formatReleaseDate(dateStr) {
  const date = parseReleaseDate(dateStr);
  if (!date || Number.isNaN(date.getTime())) return dateStr || "Unknown";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatRuntime(minutes) {
  if (!minutes && minutes !== 0) return "Unknown";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}

export function formatRating(voteAverage) {
  if (voteAverage == null) return "N/A";
  return `${Number(voteAverage).toFixed(1)}/10`;
}

/** Subtle per-title hue for classy letter covers (theme handles colors in CSS). */
export function getMovieCoverStyle(title) {
  let hash = 0;
  for (let i = 0; i < (title || "").length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return { "--cover-hue": String(hue) };
}

export function getMovieGradient(title) {
  return getMovieCoverStyle(title);
}
