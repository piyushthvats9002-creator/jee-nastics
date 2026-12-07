'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { SessionProvider } from 'next-auth/react';

const AppContext = createContext(null);

export function useApp() {
  return useContext(AppContext);
}

function InnerProvider({ children }) {
  const [theme, setTheme] = useState('dark');
  const [actor, setActor] = useState(null);
  const [loadingActor, setLoadingActor] = useState(true);

  const refreshActor = useCallback(async () => {
    try {
      const res = await fetch('/api/guest', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setActor(data);
      }
    } catch {
      // ignore offline
    } finally {
      setLoadingActor(false);
    }
  }, []);

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('jeenastics_theme') : null;
    const initial = saved || 'dark';
    setTheme(initial);
    document.documentElement.classList.toggle('dark', initial === 'dark');
    refreshActor();
  }, [refreshActor]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('jeenastics_theme', next);
    document.documentElement.classList.toggle('dark', next === 'dark');
  };

  return (
    <AppContext.Provider value={{ theme, toggleTheme, actor, loadingActor, refreshActor }}>
      {children}
    </AppContext.Provider>
  );
}

export default function Providers({ children }) {
  return (
    <SessionProvider>
      <InnerProvider>{children}</InnerProvider>
    </SessionProvider>
  );
}
