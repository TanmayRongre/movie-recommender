import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

/* ══════════════════════════════════════
   MOVIE CONTEXT
   – Shares movies, loading, error, search,
     genre, filtered list — without prop drilling
   – Any component can consume with useMovies()
══════════════════════════════════════ */

// 1️⃣  Create the Context
export const MovieContext = createContext(null);

// 2️⃣  Provider component
export function MovieProvider({ children }) {
  const [movies, setMovies]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [search, setSearch]     = useState('');
  const [genre, setGenre]       = useState('All');
  const [fetchKey, setFetchKey] = useState(0); // bump to refresh

  /* ── Fetch movies via Axios ── */
  const fetchMovies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(
        'https://raw.githubusercontent.com/TanmayRongre/movie-recommender/main/public/movies.json'
      );
      setMovies(data);
    } catch (err) {
      setError(
        err.response
          ? `Server error ${err.response.status}: ${err.response.statusText}`
          : err.message === 'Network Error'
            ? 'Network error — check your internet connection.'
            : `Something went wrong: ${err.message}`
      );
    } finally {
      setLoading(false);
    }
  }, [fetchKey]);

  useEffect(() => { fetchMovies(); }, [fetchMovies]);

  /* ── Derived state ── */
  const allGenres = [
    'All',
    ...new Set(
      movies.flatMap(m =>
        (Array.isArray(m.genre) ? m.genre : [m.genre]).filter(Boolean)
      )
    ),
  ];

  const filtered = movies.filter(m => {
    const q = search.toLowerCase();
    const matchQ =
      m.title?.toLowerCase().includes(q) ||
      m.director?.toLowerCase().includes(q) ||
      m.actors?.toLowerCase().includes(q);
    const genres = Array.isArray(m.genre) ? m.genre : [m.genre];
    const matchG = genre === 'All' || genres.includes(genre);
    return matchQ && matchG;
  });

  const value = {
    movies,
    loading,
    error,
    search, setSearch,
    genre,  setGenre,
    fetchKey, setFetchKey,
    allGenres,
    filtered,
  };

  return (
    <MovieContext.Provider value={value}>
      {children}
    </MovieContext.Provider>
  );
}

// 3️⃣  Custom hook for convenient consumption
export function useMovies() {
  const ctx = useContext(MovieContext);
  if (!ctx) throw new Error('useMovies must be used inside <MovieProvider>');
  return ctx;
}
