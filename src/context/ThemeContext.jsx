import React, { createContext, useContext, useState, useEffect } from 'react';

/* ══════════════════════════════════════
   THEME CONTEXT  (Bonus Task)
   – Creates a Context for light / dark mode
   – Provides toggle() to any component
   – Persists preference in localStorage
══════════════════════════════════════ */

// 1️⃣  Create the Context with a sensible default shape
export const ThemeContext = createContext({
  theme: 'dark',
  toggleTheme: () => {},
});

// 2️⃣  Provider component — wraps the entire app
export function ThemeProvider({ children }) {
  // Read stored preference; fall back to 'dark'
  const [theme, setTheme] = useState(
    () => localStorage.getItem('cineFind-theme') || 'dark'
  );

  // Apply / remove the `light` class on <html> whenever theme changes
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cineFind-theme', theme);
  }, [theme]);

  const toggleTheme = () =>
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// 3️⃣  Custom hook for convenient consumption
export function useTheme() {
  return useContext(ThemeContext);
}
