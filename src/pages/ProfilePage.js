import React, { useState, useEffect } from "react";
import { useLocation, useHistory } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useLists } from "../context/ListsContext";
import { api } from "../utils/api";
import Layout from "../components/Layout";
import SavedMovieGrid from "../components/SavedMovieGrid";
import "./ProfilePage.css";

const TABS = [
  { id: "watchlist", label: "Watchlist", icon: "+" },
  { id: "favorites", label: "Favorites", icon: "♥" },
  { id: "settings", label: "Settings", icon: "⚙" },
];

function ProfilePage() {
  const location = useLocation();
  const history = useHistory();
  const { user, updateUser } = useAuth();
  const { watchlist, favorites } = useLists();
  const { theme, setTheme } = useTheme();
  const prefs = user?.preferences || {};

  const initialTab = new URLSearchParams(location.search).get("tab") || "watchlist";
  const [activeTab, setActiveTab] = useState(
    TABS.some((t) => t.id === initialTab) ? initialTab : "watchlist"
  );

  const [watchlistMovies, setWatchlistMovies] = useState([]);
  const [favoriteMovies, setFavoriteMovies] = useState([]);
  const [listsLoading, setListsLoading] = useState(true);

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [favoriteLanguage, setFavoriteLanguage] = useState(prefs.favoriteLanguage || "");
  const [favoriteGenres, setFavoriteGenres] = useState(prefs.favoriteGenres || []);
  const [emailNotifications, setEmailNotifications] = useState(prefs.emailNotifications || false);
  const [selectedTheme, setSelectedTheme] = useState(prefs.theme || theme);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const genreOptions = ["Action", "Comedy", "Drama", "Romance", "Thriller", "Sci-Fi", "Animation", "Horror", "Fantasy", "Crime"];
  const languageOptions = ["", "Tamil", "Hindi", "Telugu", "Malayalam", "Kannada", "English", "Japanese", "Korean"];
  const languageLabels = { "": "Any language", Tamil: "Tamil", Hindi: "Hindi", Telugu: "Telugu", Malayalam: "Malayalam", Kannada: "Kannada", English: "English", Japanese: "Japanese", Korean: "Korean" };

  useEffect(() => {
    async function loadLists() {
      setListsLoading(true);
      try {
        const { data } = await api.getLists();
        setWatchlistMovies(data.watchlist);
        setFavoriteMovies(data.favorites);
      } catch (_) {
        /* ignore */
      } finally {
        setListsLoading(false);
      }
    }
    loadLists();
  }, [watchlist, favorites]);

  function switchTab(tabId) {
    setActiveTab(tabId);
    history.replace(`/profile?tab=${tabId}`);
  }

  function toggleGenre(genre) {
    setFavoriteGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const { user: updated } = await api.updateProfile({
        name,
        email,
        preferences: {
          theme: selectedTheme,
          favoriteLanguage,
          favoriteGenres,
          emailNotifications,
          watchlist,
          favorites,
        },
      });
      updateUser(updated);
      setTheme(selectedTheme);
      setMessage("Profile saved successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Layout>
      <div className="profile-page animate-profile-in">
        <header className="profile-header">
          <div className="profile-avatar">{(name || "U").charAt(0).toUpperCase()}</div>
          <div>
            <h1>My Profile</h1>
            <p>{watchlist.length} in watchlist · {favorites.length} favorites</p>
          </div>
        </header>

        <nav className="profile-tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`profile-tab ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => switchTab(tab.id)}
            >
              <span aria-hidden="true">{tab.icon}</span>
              {tab.label}
              {tab.id === "watchlist" && watchlist.length > 0 && (
                <span className="tab-count">{watchlist.length}</span>
              )}
              {tab.id === "favorites" && favorites.length > 0 && (
                <span className="tab-count">{favorites.length}</span>
              )}
            </button>
          ))}
        </nav>

        {message && activeTab === "settings" && <div className="profile-success">{message}</div>}
        {error && activeTab === "settings" && <div className="profile-error">{error}</div>}

        {activeTab === "watchlist" && (
          <section className="profile-tab-content">
            <h2>My Watchlist</h2>
            <p className="tab-desc">Movies you plan to watch. Tap + on any movie to add or remove.</p>
            {listsLoading ? (
              <div className="lists-loading">Loading watchlist...</div>
            ) : (
              <SavedMovieGrid
                movies={watchlistMovies}
                emptyMessage="Your watchlist is empty. Browse movies and tap + to add them."
              />
            )}
          </section>
        )}

        {activeTab === "favorites" && (
          <section className="profile-tab-content">
            <h2>My Favorites</h2>
            <p className="tab-desc">Movies you love. Tap ♥ on any movie to add or remove.</p>
            {listsLoading ? (
              <div className="lists-loading">Loading favorites...</div>
            ) : (
              <SavedMovieGrid
                movies={favoriteMovies}
                emptyMessage="No favorites yet. Tap ♥ on any movie to save it here."
              />
            )}
          </section>
        )}

        {activeTab === "settings" && (
          <form onSubmit={handleSubmit} className="profile-form">
            <section className="profile-section">
              <h2>Account Details</h2>
              <div className="form-row">
                <label htmlFor="profile-name">Username</label>
                <input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="form-row">
                <label htmlFor="profile-email">Email</label>
                <input id="profile-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
            </section>

            <section className="profile-section">
              <h2>Appearance</h2>
              <div className="theme-picker">
                <button
                  type="button"
                  className={`theme-option ${selectedTheme === "dark" ? "active" : ""}`}
                  onClick={() => setSelectedTheme("dark")}
                >
                  <span className="theme-icon" aria-hidden="true">🌙</span>
                  Dark Mode
                </button>
                <button
                  type="button"
                  className={`theme-option ${selectedTheme === "light" ? "active" : ""}`}
                  onClick={() => setSelectedTheme("light")}
                >
                  <span className="theme-icon" aria-hidden="true">☀️</span>
                  Light Mode
                </button>
              </div>
            </section>

            <section className="profile-section">
              <h2>Preferences</h2>
              <div className="form-row">
                <span className="label-text">Favorite Language</span>
                <div className="language-picks">
                  {languageOptions.map((lang) => (
                    <button
                      key={lang || "any"}
                      type="button"
                      className={`language-pick ${favoriteLanguage === lang ? "active" : ""}`}
                      onClick={() => setFavoriteLanguage(lang)}
                    >
                      {languageLabels[lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-row">
                <span className="label-text">Favorite Genres</span>
                <div className="genre-picks">
                  {genreOptions.map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`genre-pick ${favoriteGenres.includes(g) ? "active" : ""}`}
                      onClick={() => toggleGenre(g)}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                />
                Email me about new movie additions
              </label>
            </section>

            <button type="submit" className="btn-primary btn-save" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}
      </div>
    </Layout>
  );
}

export default ProfilePage;
