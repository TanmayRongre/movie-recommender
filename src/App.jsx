import React, { useContext } from 'react';
import { Routes, Route, useNavigate, useParams } from 'react-router-dom';

// 🔑 Importing our custom hooks that use useContext() internally
import { useTheme } from './context/ThemeContext.jsx';
import { useMovies } from './context/MovieContext.jsx';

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
   THEME TOGGLE BUTTON
   3️⃣ Consuming ThemeContext in a component
══════════════════════════════════════ */
function ThemeToggle() {
  // useContext consumed via custom hook useTheme()
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      id="theme-toggle"
      className="theme-toggle-btn"
      onClick={toggleTheme}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      aria-label="Toggle theme"
    >
      <span className="theme-toggle-icon">
        {isDark ? '☀️' : '🌙'}
      </span>
      <span className="theme-toggle-label">
        {isDark ? 'Light' : 'Dark'}
      </span>
    </button>
  );
}

/* ══════════════════════════════════════
   MOVIE CARD
   3️⃣ Consuming MovieContext for navigation
══════════════════════════════════════ */
function MovieCard({ movie, index }) {
  const navigate = useNavigate();
  const genres = Array.isArray(movie.genre)
    ? movie.genre
    : [movie.genre].filter(Boolean);

  const handleCardClick = () => {
    const id = movie.id ?? index;
    navigate(`/movie/${id}`);
  };

  return (
    <div
      className="movie-card"
      style={{ animationDelay: `${Math.min(index * 0.05, 0.5)}s`, cursor: 'pointer' }}
      onClick={handleCardClick}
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

        {movie.rating != null && (
          <span className="badge-rating">
            <span style={{ color: '#f5c518' }}>★</span>
            {movie.rating}
          </span>
        )}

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
              onClick={e => e.stopPropagation()}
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
   MOVIE DETAILS PAGE
   3️⃣ Consuming MovieContext — no props needed!
══════════════════════════════════════ */
function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  // ✅ Reading from MovieContext instead of props
  const { movies } = useMovies();

  // ✅ Reading from ThemeContext for themed back button
  const { theme } = useTheme();

  const movie = movies.find(m => String(m.id) === id) || movies[parseInt(id, 10)];

  if (!movie) {
    return (
      <div className="app-wrapper" style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Movie not found or still loading...</h2>
        <button onClick={() => navigate(-1)} className="retry-btn" style={{ marginTop: '20px' }}>Go Back</button>
      </div>
    );
  }

  const genres = Array.isArray(movie.genre)
    ? movie.genre
    : [movie.genre].filter(Boolean);

  return (
    <div className="app-wrapper" style={{ padding: '40px' }}>
      <button
        className="retry-btn"
        onClick={() => navigate(-1)}
        style={{ marginBottom: '30px' }}
      >
        ← Back
      </button>

      <div className="movie-details" style={{ display: 'flex', gap: '40px', flexWrap: 'wrap', backgroundColor: 'var(--card-bg)', padding: '30px', borderRadius: '16px', border: '1px solid var(--border)' }}>
        {movie.poster ? (
          <img
            src={movie.poster}
            alt={movie.title}
            style={{ maxWidth: '300px', width: '100%', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', objectFit: 'cover' }}
            onError={e => {
              e.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <div className="poster-no-img" style={{ width: '300px', height: '450px', borderRadius: '12px', fontSize: '4rem', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#2a2a2a' }}>🎬</div>
        )}

        <div style={{ flex: 1, minWidth: '300px' }}>
          <h1 style={{ fontSize: '3rem', marginBottom: '15px', color: 'var(--text-main)' }}>{movie.title}</h1>

          <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', flexWrap: 'wrap', alignItems: 'center' }}>
            {movie.year && <span className="badge-year" style={{ position: 'static', padding: '6px 12px', fontSize: '1rem' }}>{movie.year}</span>}
            {movie.rating != null && (
              <span className="badge-rating" style={{ position: 'static', backgroundColor: 'var(--bg)', border: '1px solid var(--border)', padding: '6px 12px', fontSize: '1rem' }}>
                <span style={{ color: '#f5c518' }}>★</span> {movie.rating} / 10
              </span>
            )}
            {genres.map(g => (
              <span key={g} className="genre-tag" style={{ fontSize: '1rem', padding: '6px 12px' }}>{g}</span>
            ))}
          </div>

          {movie.director && (
            <p style={{ fontSize: '1.2rem', marginBottom: '10px', color: 'var(--text-muted)' }}>
              Director: <strong style={{ color: 'var(--text-main)' }}>{movie.director}</strong>
            </p>
          )}

          {movie.actors && (
            <p style={{ fontSize: '1.2rem', marginBottom: '25px', color: 'var(--text-muted)' }}>
              Actors: <strong style={{ color: 'var(--text-main)' }}>{movie.actors}</strong>
            </p>
          )}

          <div style={{ marginBottom: '30px' }}>
            <h3 style={{ marginBottom: '10px', color: 'var(--gold)', fontSize: '1.4rem' }}>Plot</h3>
            <p style={{ lineHeight: '1.8', fontSize: '1.1rem', color: 'var(--text-main)' }}>{movie.plot || 'No plot available.'}</p>
          </div>

          {/* Theme indicator — shows current theme from context */}
          <div className="theme-badge">
            <span>🎨 Viewing in </span>
            <strong style={{ textTransform: 'capitalize' }}>{theme} mode</strong>
            <span> · Toggle from the top bar</span>
          </div>

          {movie.imdbId && (
            <a
              href={`https://www.imdb.com/title/${movie.imdbId}/`}
              target="_blank"
              rel="noreferrer"
              className="imdb-btn"
              style={{ display: 'inline-block', fontSize: '1.1rem', padding: '12px 24px', marginTop: '16px' }}
            >
              View on IMDb ↗
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   HOME PAGE
   3️⃣ Consuming MovieContext — no props needed!
══════════════════════════════════════ */
function Home() {
  // ✅ All data from MovieContext via useMovies()
  const {
    movies,
    loading,
    error,
    search, setSearch,
    genre,  setGenre,
    setFetchKey,
    allGenres,
    filtered,
  } = useMovies();

  return (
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

      {/* ── Genre Pills ── */}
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

      {/* ── Loading State ── */}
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

      {/* ── Error State ── */}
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

      {/* ── Movie Grid ── */}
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
  );
}

/* ══════════════════════════════════════
   MAIN APP
   – Topbar consumes both contexts
   – Routes use context-aware components
══════════════════════════════════════ */
export default function App() {
  const navigate = useNavigate();

  // ✅ Consuming MovieContext for movie count in topbar
  const { movies } = useMovies();

  return (
    <>
      {/* ── Top bar ── */}
      <header className="topbar">
        <div className="topbar-brand" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
          <div className="topbar-icon">🎬</div>
          <div>
            <div className="topbar-title">CineFind</div>
            <div className="topbar-sub">Movie Recommender</div>
          </div>
        </div>

        <div className="topbar-right">
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'right' }}>
            <span style={{ color: 'var(--gold)', fontWeight: 700 }}>
              {movies.length}
            </span>{' '}
            movies loaded
          </div>

          {/* 🎨 BONUS TASK — Theme toggle, reads from ThemeContext */}
          <ThemeToggle />
        </div>
      </header>

      <Routes>
        {/* Home consumes MovieContext directly — no props! */}
        <Route path="/" element={<Home />} />

        {/* MovieDetails consumes both MovieContext & ThemeContext */}
        <Route path="/movie/:id" element={<MovieDetails />} />
      </Routes>
    </>
  );
}
