import React, { createContext, useContext, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { api } from "../utils/api";

const ListsContext = createContext(null);

export function ListsProvider({ children }) {
  const { user, updateUser } = useAuth();

  const watchlist = user?.preferences?.watchlist || [];
  const favorites = user?.preferences?.favorites || [];

  const isInWatchlist = useCallback(
    (movieId) => watchlist.includes(Number(movieId)),
    [watchlist]
  );

  const isInFavorites = useCallback(
    (movieId) => favorites.includes(Number(movieId)),
    [favorites]
  );

  const toggleWatchlist = useCallback(async (movieId) => {
    const { user: updated } = await api.toggleList("watchlist", movieId);
    updateUser(updated);
    return updated.preferences.watchlist.includes(Number(movieId));
  }, [updateUser]);

  const toggleFavorite = useCallback(async (movieId) => {
    const { user: updated } = await api.toggleList("favorites", movieId);
    updateUser(updated);
    return updated.preferences.favorites.includes(Number(movieId));
  }, [updateUser]);

  return (
    <ListsContext.Provider
      value={{
        watchlist,
        favorites,
        isInWatchlist,
        isInFavorites,
        toggleWatchlist,
        toggleFavorite,
      }}
    >
      {children}
    </ListsContext.Provider>
  );
}

export function useLists() {
  const ctx = useContext(ListsContext);
  if (!ctx) throw new Error("useLists must be used within ListsProvider");
  return ctx;
}
