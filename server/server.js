const express = require("express");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { loadCatalog } = require("./enrichCatalog");
const { filterMovies, getFilterOptions } = require("./searchUtils");

const app = express();
app.use(express.json());

const USERS_PATH = path.join(__dirname, "data", "users.json");

let movies = [];
const sessions = new Map();

const DEFAULT_PREFERENCES = {
  theme: "dark",
  favoriteGenres: [],
  favoriteLanguage: "",
  emailNotifications: false,
  watchlist: [],
  favorites: [],
};

function loadUsers() {
  try {
    if (fs.existsSync(USERS_PATH)) {
      return JSON.parse(fs.readFileSync(USERS_PATH, "utf8"));
    }
  } catch (_) {
    /* ignore */
  }
  return [];
}

function saveUsers(users) {
  const dir = path.dirname(USERS_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(USERS_PATH, JSON.stringify(users, null, 2));
}

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function createToken() {
  return crypto.randomBytes(32).toString("hex");
}

function sanitizeUser(user) {
  const prefs = {
    ...DEFAULT_PREFERENCES,
    ...(user.preferences || {}),
  };
  prefs.watchlist = Array.isArray(prefs.watchlist) ? prefs.watchlist : [];
  prefs.favorites = Array.isArray(prefs.favorites) ? prefs.favorites : [];
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    preferences: prefs,
  };
}

function authMiddleware(request, response, next) {
  const header = request.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token || !sessions.has(token)) {
    return response.status(401).json({ error: "Unauthorized" });
  }
  request.user = sessions.get(token);
  request.token = token;
  next();
}

function toListItem(movie) {
  return {
    id: movie.id,
    title: movie.title,
    tagline: movie.tagline || "No tagline available",
    vote_average: movie.box_office_rating ?? movie.vote_average,
    box_office_rating: movie.box_office_rating ?? movie.vote_average,
    genres: movie.genres || [],
    language: movie.language,
    industry: movie.industry,
    poster_url: movie.poster_url,
    video_id: movie.video_id,
  };
}

movies = loadCatalog();

app.get("/api/ping", (_request, response) => {
  response.send("pong!");
});

app.get("/api/movies/filters", (_request, response) => {
  response.json({ data: getFilterOptions(movies) });
});

app.get("/api/ratings/average", (_request, response) => {
  const ratings = movies.map((m) => m.box_office_rating ?? m.vote_average).filter(Boolean);
  const avg = ratings.length
    ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)
    : "0.0";
  response.json({ data: { average: parseFloat(avg), count: ratings.length } });
});

app.get("/api/movies", (request, response) => {
  const { q, genre, language, industry } = request.query;
  const filtered = filterMovies(movies, { q, genre, language, industry });
  response.json({ data: filtered.map(toListItem), total: filtered.length });
});

app.get("/api/movies/:id", (request, response) => {
  const id = parseInt(request.params.id, 10);
  const movie = movies.find((m) => m.id === id);
  if (!movie) {
    return response.status(404).json({ error: "Movie not found" });
  }
  response.json({ data: movie });
});

app.post("/api/auth/signup", (request, response) => {
  const { name, email, password } = request.body || {};
  if (!name || !email || !password) {
    return response.status(400).json({ error: "Name, email, and password are required" });
  }
  if (password.length < 6) {
    return response.status(400).json({ error: "Password must be at least 6 characters" });
  }

  const users = loadUsers();
  const normalizedEmail = email.trim().toLowerCase();
  if (users.some((u) => u.email === normalizedEmail)) {
    return response.status(409).json({ error: "An account with this email already exists" });
  }

  const user = {
    id: Date.now(),
    name: name.trim(),
    email: normalizedEmail,
    password: hashPassword(password),
    preferences: { ...DEFAULT_PREFERENCES },
  };
  users.push(user);
  saveUsers(users);

  const token = createToken();
  const sessionUser = sanitizeUser(user);
  sessions.set(token, sessionUser);

  response.status(201).json({ token, user: sessionUser });
});

app.post("/api/auth/login", (request, response) => {
  const { email, password } = request.body || {};
  if (!email || !password) {
    return response.status(400).json({ error: "Email and password are required" });
  }

  const users = loadUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const user = users.find(
    (u) => u.email === normalizedEmail && u.password === hashPassword(password)
  );

  if (!user) {
    return response.status(401).json({ error: "Invalid email or password" });
  }

  const token = createToken();
  const sessionUser = sanitizeUser(user);
  sessions.set(token, sessionUser);

  response.json({ token, user: sessionUser });
});

app.get("/api/auth/me", authMiddleware, (request, response) => {
  const users = loadUsers();
  const stored = users.find((u) => u.id === request.user.id);
  if (stored) {
    const sessionUser = sanitizeUser(stored);
    sessions.set(request.token, sessionUser);
    return response.json({ user: sessionUser });
  }
  response.json({ user: request.user });
});

app.put("/api/auth/profile", authMiddleware, (request, response) => {
  const { name, email, preferences } = request.body || {};
  const users = loadUsers();
  const index = users.findIndex((u) => u.id === request.user.id);
  if (index === -1) {
    return response.status(404).json({ error: "User not found" });
  }

  const user = users[index];

  if (name && name.trim()) {
    user.name = name.trim();
  }

  if (email && email.trim()) {
    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email === normalizedEmail && u.id !== user.id)) {
      return response.status(409).json({ error: "Email already in use" });
    }
    user.email = normalizedEmail;
  }

  if (preferences) {
    user.preferences = {
      ...DEFAULT_PREFERENCES,
      ...(user.preferences || {}),
      ...preferences,
    };
  }

  users[index] = user;
  saveUsers(users);

  const sessionUser = sanitizeUser(user);
  sessions.set(request.token, sessionUser);
  response.json({ user: sessionUser });
});

app.post("/api/auth/lists/toggle", authMiddleware, (request, response) => {
  const { list, movieId } = request.body || {};
  if (!list || !["watchlist", "favorites"].includes(list)) {
    return response.status(400).json({ error: "Invalid list type" });
  }
  const id = parseInt(movieId, 10);
  if (!movies.some((m) => m.id === id)) {
    return response.status(404).json({ error: "Movie not found" });
  }

  const users = loadUsers();
  const index = users.findIndex((u) => u.id === request.user.id);
  if (index === -1) {
    return response.status(404).json({ error: "User not found" });
  }

  const user = users[index];
  user.preferences = {
    ...DEFAULT_PREFERENCES,
    ...(user.preferences || {}),
  };
  const current = user.preferences[list] || [];
  const exists = current.includes(id);
  user.preferences[list] = exists
    ? current.filter((mid) => mid !== id)
    : [...current, id];

  users[index] = user;
  saveUsers(users);

  const sessionUser = sanitizeUser(user);
  sessions.set(request.token, sessionUser);
  response.json({ user: sessionUser, added: !exists });
});

app.get("/api/auth/lists", authMiddleware, (request, response) => {
  const users = loadUsers();
  const stored = users.find((u) => u.id === request.user.id);
  if (!stored) {
    return response.status(404).json({ error: "User not found" });
  }

  const prefs = sanitizeUser(stored).preferences;
  const watchlistIds = prefs.watchlist || [];
  const favoriteIds = prefs.favorites || [];

  const watchlist = watchlistIds
    .map((mid) => movies.find((m) => m.id === mid))
    .filter(Boolean)
    .map(toListItem);
  const favorites = favoriteIds
    .map((mid) => movies.find((m) => m.id === mid))
    .filter(Boolean)
    .map(toListItem);

  response.json({ data: { watchlist, favorites } });
});

app.post("/api/auth/logout", authMiddleware, (request, response) => {
  if (request.token) sessions.delete(request.token);
  response.json({ success: true });
});

let port;
if (process.env.NODE_ENV === "production") {
  port = process.env.PORT || 3000;
  app.use(express.static(path.join(__dirname, "../build")));
  app.get("*", (_request, response) => {
    response.sendFile(path.join(__dirname, "../build", "index.html"));
  });
} else {
  port = 3001;
}

const listener = app.listen(port, () => {
  console.log("Express server is running on port", listener.address().port);
  console.log(`Loaded ${movies.length} movies`);
});
