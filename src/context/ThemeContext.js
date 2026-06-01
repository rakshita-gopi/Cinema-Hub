import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const ThemeContext = createContext(null);
const THEME_KEY = "cinemahub_theme";

export function ThemeProvider({ children, userTheme }) {
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem(THEME_KEY) || userTheme || "dark";
  });

  useEffect(() => {
    if (userTheme) {
      setThemeState(userTheme);
      localStorage.setItem(THEME_KEY, userTheme);
    }
  }, [userTheme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const setTheme = useCallback((next) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, isDark: theme === "dark" }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
