const TOKEN_KEY = "cinemahub_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(url, options = {}) {
  const headers = { "Content-Type": "application/json", ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(url, { ...options, headers });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.error || "Something went wrong");
  }
  return payload;
}

function buildQuery(params) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val) qs.set(key, val);
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const api = {
  login: (email, password) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  signup: (name, email, password) =>
    request("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  me: () => request("/api/auth/me"),

  logout: () => request("/api/auth/logout", { method: "POST" }),

  updateProfile: (data) =>
    request("/api/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  toggleList: (list, movieId) =>
    request("/api/auth/lists/toggle", {
      method: "POST",
      body: JSON.stringify({ list, movieId }),
    }),

  getLists: () => request("/api/auth/lists"),

  getAverageRating: () => request("/api/ratings/average"),

  getFilters: () => request("/api/movies/filters"),

  getMovies: (params = {}) => request(`/api/movies${buildQuery(params)}`),

  getMovie: (id) => request(`/api/movies/${id}`),
};
