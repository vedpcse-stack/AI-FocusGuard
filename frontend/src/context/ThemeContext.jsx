import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from './AuthContext';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('theme');
      if (saved) return saved;
    } catch (e) {
      console.warn("localStorage is not accessible:", e);
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Load user settings on mount if logged in
  useEffect(() => {
    const syncThemeFromBackend = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await api.get('/settings');
          if (res.data && res.data.theme) {
            setTheme(res.data.theme);
          }
        } catch (e) {
          console.warn("Failed to load theme settings from backend:", e);
        }
      }
    };
    syncThemeFromBackend();
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    const body = window.document.body;
    if (theme === 'dark') {
      root.classList.add('dark');
      if (body) body.classList.add('dark');
      root.style.backgroundColor = '#121212';
    } else {
      root.classList.remove('dark');
      if (body) body.classList.remove('dark');
      root.style.backgroundColor = '#FCFBF9';
    }
    try {
      localStorage.setItem('theme', theme);
    } catch (e) {
      console.warn("Failed to set theme in localStorage:", e);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('theme', next);
        const token = localStorage.getItem('token');
        if (token) {
          api.put('/settings', { theme: next }).catch((e) => {
            console.warn("Failed to sync theme settings with backend:", e);
          });
        }
      } catch (e) {
        console.warn("Failed to set theme in localStorage:", e);
      }
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

