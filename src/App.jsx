import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

/* ══════════════════════════════════════
   STAR RATING — converts /10 → 5 stars
══════════════════════════════════════ */
function StarRating({ rating = 0 }) {
  const outOf5 = rating / 2;
  const stars = [1, 2, 3, 4, 5].map(i =>
    i <= Math.floor(outOf5) ? '★' :
      i - 0.5 <= outOf5 ? '✭' : '☆'
  );
  return <span className="rating-stars">{stars.join('')}</span>;
}

/* ══════════════════════════════════════
   SKELETON CARD — shown while loading
══════════════════════════════════════ */
function SkeletonCard({ delay = 0 }) {
  return (
    <div className="skeleton-card">
      <div
        className="skeleton-line"
        style={{ aspectRatio: '2/3', animationDelay: `${delay}s` }}
      />
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[88, 60, 75, 48, 90, 55].map((w, i) => (
          <div
            key={i}
            className="skeleton-line"
            style={{
              height: 11,
              width: `${w}%`,
              animationDelay: `${delay + i * 0.08}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   MOVIE CARD
══════════════════════════════════════ */
function MovieCard({ movie, index }) {
  const genres = Array.isArray(movie.genre)
    ? movie.genre
    : [movie.genre].filter(Boolean);

  return (
    <div
      className="movie-card"
      style={{ animationDelay: `${Math.min(index * 0.05, 0.5)}s` }}
    >
      {/* Poster */}
      <div className="poster-wrap">
        {movie.poster ? (
          <img
            src={movie.poster}
            alt={movie.title}
            className="poster-img"
            loading="lazy"
            onError={e => {
              e.currentTarget.style.display = 'none';
              // show emoji fallback
              const fb = document.createElement('div');
              fb.className = 'poster-no-img';
              fb.textContent = '🎬';
              e.currentTarget.parentElement.prepend(fb);
            }}
          />
        ) : (
          <div className="poster-no-img">🎬</div>
        )}

        <div className="poster-gradient" />

        {/* Rating badge */}
        {movie.rating != null && (
          <span className="badge-rating">
            <span style={{ color: '#f5c518' }}>★</span>
            {movie.rating}
          </span>
        )}

        {/* Year badge */}
        {movie.year && (
          <span className="badge-year">{movie.year}</span>
        )}
      </div>

      {/* Body */}
      <div className="card-body">
        <h3 className="card-title">{movie.title}</h3>

        {genres.length > 0 && (
          <div className="card-genres">
            {genres.slice(0, 3).map(g => (
              <span key={g} className="genre-tag">{g}</span>
            ))}
          </div>
        )}

        {movie.director && (
          <p className="card-director">
            Dir: <strong>{movie.director}</strong>
          </p>
        )}

        {movie.plot && (
          <p className="card-plot">{movie.plot}</p>
        )}

        <div className="card-footer">
          <div className="rating-row">
            <StarRating rating={movie.rating ?? 0} />
            <span className="rating-num">{movie.rating ?? '—'}/10</span>
          </div>

          {movie.imdbId ? (
            <a
              id={`imdb-${movie.id ?? index}`}
              href={`https://www.imdb.com/title/${movie.imdbId}/`}
              target="_blank"
              rel="noreferrer"
              className="imdb-btn"
            >
              IMDb ↗
            </a>
          ) : (
            <span className="imdb-btn imdb-btn-disabled">IMDb</span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   MAIN APP
══════════════════════════════════════ */
export default function App() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('All');
  const [fetchKey, setFetchKey] = useState(0); // bump to refresh

  /* ── Fetch using useEffect + Axios ── */
  const fetchMovies = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetching from GitHub raw content — works locally AND on GitHub Pages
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

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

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

  /* ══════════════════════════════════════
     RENDER
  ══════════════════════════════════════ */
  return (
    <>
      {/* ── Top bar ── */}
      <header className="topbar">
        <div className="topbar-brand">
          <div className="topbar-icon">🎬</div>
          <div>
            <div className="topbar-title">CineFind</div>
            <div className="topbar-sub">Movie Recommender</div>
          </div>
        </div>

        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'right' }}>
          <span style={{ color: 'var(--gold)', fontWeight: 700 }}>
            {movies.length}
          </span>{' '}
          movies loaded
        </div>
      </header>

      <div className="app-wrapper">
        {/* ── Hero Banner ── */}
        <div className="hero">
          <div className="hero-inner">
            <div className="hero-live-pill">
              <div className="live-dot" />
              LIVE · FreeTestAPI
            </div>
            <h1>Discover Great Films 🍿</h1>
            <p>
              Real movie data fetched live. Filter by genre, search by
              title, director, or actor — and refresh any time.
            </p>
          </div>
        </div>

        {/* ── Search + Refresh ── */}
        <div className="controls">
          <div className="search-wrap">
            <svg
              className="search-icon"
              width="16" height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              id="movie-search"
              className="search-input"
              type="text"
              placeholder="Search title, director, or actor…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* ── Refresh Button (Bonus Task) ── */}
          <button
            id="refresh-btn"
            className="refresh-btn"
            onClick={() => setFetchKey(k => k + 1)}
            disabled={loading}
            title="Fetch latest data"
          >
            <svg
              width="14" height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
            {loading ? 'Fetching…' : 'Refresh'}
          </button>
        </div>

        {/* ── Genre Pills (shown after load) ── */}
        {!loading && !error && (
          <div className="genre-pills">
            {allGenres.map(g => (
              <button
                key={g}
                className={`genre-pill${genre === g ? ' active' : ''}`}
                onClick={() => setGenre(g)}
              >
                {g}
              </button>
            ))}
          </div>
        )}

        {/* ══ Loading State (Bonus Task) ══ */}
        {loading && (
          <>
            <div className="loading-state">
              <div className="spinner" />
              <span>Fetching movies from the database…</span>
            </div>
            <div className="movie-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} delay={i * 0.08} />
              ))}
            </div>
          </>
        )}

        {/* ══ Error State (Bonus Task — try...catch) ══ */}
        {!loading && error && (
          <div className="error-box">
            <svg
              width="48" height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--danger)"
              strokeWidth="1.5"
              strokeLinecap="round"
              style={{ marginBottom: 16 }}
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <circle cx="12" cy="16" r=".6" fill="var(--danger)" />
            </svg>
            <h3>Failed to Load Movies</h3>
            <p>{error}</p>
            <button
              className="retry-btn"
              onClick={() => setFetchKey(k => k + 1)}
            >
              Try Again
            </button>
          </div>
        )}

        {/* ══ Movie Grid ══ */}
        {!loading && !error && (
          <>
            <p className="results-meta">
              Showing{' '}
              <strong>{filtered.length}</strong> of{' '}
              <strong>{movies.length}</strong> movies
              {genre !== 'All' && (
                <> · Genre: <em>"{genre}"</em></>
              )}
              {search && (
                <> · Search: <em>"{search}"</em></>
              )}
            </p>

            {filtered.length > 0 ? (
              <div className="movie-grid">
                {filtered.map((movie, i) => (
                  <MovieCard key={movie.id ?? i} movie={movie} index={i} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div style={{ fontSize: '3.5rem', marginBottom: 14 }}>🎬</div>
                <h3>No movies found</h3>
                <p>Try a different search or select another genre.</p>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
