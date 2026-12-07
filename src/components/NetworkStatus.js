'use client';

import { useState, useEffect } from 'react';
import { WifiOff, Wifi, RefreshCw } from 'lucide-react';

export default function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    setIsOnline(navigator.onLine);

    const handleOffline = () => {
      setIsOnline(false);
      setShowReconnected(false);
    };

    const handleOnline = () => {
      setIsOnline(true);
      setShowReconnected(true);
      setTimeout(() => setShowReconnected(false), 3500);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (isOnline && !showReconnected) return null;

  return (
    <div
      role="status"
      aria-live="assertive"
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-md flex items-center justify-between gap-3 text-sm transition-all ${
        !isOnline
          ? 'bg-rose-950/90 border-rose-500/40 text-rose-100'
          : 'bg-emerald-950/90 border-emerald-500/40 text-emerald-100'
      }`}
    >
      <div className="flex items-center gap-2.5">
        {!isOnline ? (
          <WifiOff className="w-5 h-5 text-rose-400 shrink-0" />
        ) : (
          <Wifi className="w-5 h-5 text-emerald-400 shrink-0" />
        )}
        <div>
          <p className="font-bold leading-tight">
            {!isOnline ? 'You are currently offline' : 'Back online!'}
          </p>
          <p className="text-xs opacity-80">
            {!isOnline
              ? 'Check your internet connection. AI & cloud sync are paused.'
              : 'Your connection has been restored.'}
          </p>
        </div>
      </div>

      {!isOnline && (
        <button
          onClick={() => window.location.reload()}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-xs font-semibold shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Retry
        </button>
      )}
    </div>
  );
}