import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import AnimatedLogo from "../components/AnimatedLogo";
import { api } from "../utils/api";
import "./LandingPage.css";

function LandingPage() {
  const [avgRating, setAvgRating] = useState("—");

  useEffect(() => {
    api.getAverageRating().then(({ data }) => setAvgRating(data.average)).catch(() => {});
  }, []);

  return (
    <div className="landing">
      <div className="landing-video-wrap">
        <video
          className="landing-video"
          autoPlay
          muted
          loop
          playsInline
          poster="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920&q=80"
        >
          <source
            src="https://assets.mixkit.co/videos/preview/mixkit-set-of-plateaus-rotating-in-space-23900-large.mp4"
            type="video/mp4"
          />
        </video>
        <div className="landing-overlay" />
      </div>

      <nav className="landing-nav">
        <AnimatedLogo size="sm" />
        <div className="landing-nav-links">
          <Link to="/login" className="nav-link">Log in</Link>
          <Link to="/signup" className="btn-primary">Sign up free</Link>
        </div>
      </nav>

      <section className="landing-hero">
        <div className="landing-hero-logo animate-fade-up">
          <AnimatedLogo size="hero" />
        </div>
        <div className="hero-badge animate-fade-up delay-1">Discover cinematic classics</div>
        <h1 className="hero-title animate-fade-up delay-2">
          Your personal<br />
          <span className="gradient-text">movie universe</span>
        </h1>
        <p className="hero-subtitle animate-fade-up delay-3">
          Browse hundreds of films with real box office ratings, rich details, and stories —
          all in a beautifully crafted experience.
        </p>
        <div className="hero-cta animate-fade-up delay-4">
          <Link to="/signup" className="btn-primary btn-lg">
            Get started
            <span className="btn-arrow">→</span>
          </Link>
          <Link to="/login" className="btn-secondary btn-lg">I have an account</Link>
        </div>

        <div className="hero-stats animate-fade-up delay-5">
          <div className="stat">
            <strong>130+</strong>
            <span>Movies</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <strong>{avgRating}</strong>
            <span>Box office avg</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <strong>Free</strong>
            <span>Forever</span>
          </div>
        </div>
      </section>

      <section className="landing-features">
        <h2 className="features-title">Why CinemaHub?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🎞️</div>
            <h3>Curated Collection</h3>
            <p>Explore a hand-picked library of classic and modern films with rich metadata.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📱</div>
            <h3>Responsive Design</h3>
            <p>Beautiful on every screen — from mobile to ultra-wide desktop displays.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Live Box Office Ratings</h3>
            <p>Real audience scores from cinema databases, updated across the catalog.</p>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <p>Built with React + Express · Take Home Assignment</p>
      </footer>
    </div>
  );
}

export default LandingPage;
