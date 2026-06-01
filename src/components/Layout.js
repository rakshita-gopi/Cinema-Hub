import React from "react";
import { NavLink, useHistory } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import "./Layout.css";

function Layout({ children }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const history = useHistory();

  async function handleLogout() {
    await logout();
    history.push("/");
  }

  return (
    <div className="layout">
      <nav className="navbar">
        <NavLink to="/home" className="navbar-brand" activeClassName="">
          <span className="brand-icon" aria-hidden="true">🎬</span>
          <span className="brand-text">CinemaHub</span>
        </NavLink>

        <div className="navbar-center">
          <NavLink
            to="/home"
            className="nav-icon-btn"
            activeClassName="active"
            aria-label="Home"
            title="Home"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1V9.5z" />
            </svg>
            <span className="nav-icon-label">Home</span>
          </NavLink>
          <NavLink
            to="/profile"
            className="nav-icon-btn"
            activeClassName="active"
            aria-label="Profile"
            title="Profile"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
            <span className="nav-icon-label">Profile</span>
          </NavLink>
        </div>

        <div className="navbar-actions">
          {user && (
            <span className="navbar-user">Hi, {user.name.split(" ")[0]}</span>
          )}
          <button
            type="button"
            className="btn-theme"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          <button type="button" className="btn-ghost" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </nav>
      <main className="layout-main">{children}</main>
    </div>
  );
}

export default Layout;
