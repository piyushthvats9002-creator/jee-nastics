'use client';

import { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck, X, Megaphone, Clock } from 'lucide-react';

const STORAGE_KEY = 'jeenastics_read_announcements';

function formatDate(isoString) {
  if (!isoString) return 'Recent';
  try {
    return new Date(isoString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recent';
  }
}

export default function NotificationBell() {
  const [announcements, setAnnouncements] = useState([]);
  const [readIds, setReadIds] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const dropdownRef = useRef(null);

  // Load saved read IDs from localStorage on mount
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) setReadIds(saved);
    } catch {
      setReadIds([]);
    }
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const res = await fetch('/api/announcements', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data.announcements)) {
        setAnnouncements(data.announcements);
      }
    } catch {
      // Keep existing list if offline
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Close popup modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedNotice(null);
        setOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const persistReadIds = (nextIds) => {
    const unique = Array.from(new Set(nextIds));
    setReadIds(unique);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(unique));
    } catch {
      // Ignore storage quota errors
    }
  };

  const markSingleAsRead = (id) => {
    if (!id || readIds.includes(id)) return;
    persistReadIds([...readIds, id]);
  };

  const markAllAsRead = () => {
    const allIds = announcements.map((a) => a._id);
    persistReadIds([...readIds, ...allIds]);
  };

  const handleToggleDropdown = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      fetchAnnouncements();
    }
  };

  const handleOpenMessage = (item) => {
    markSingleAsRead(item._id);
    setSelectedNotice(item);
    setOpen(false);
  };

  const unreadCount = announcements.filter((a) => !readIds.includes(a._id)).length;

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        {/* Bell Trigger Button */}
        <button
          type="button"
          onClick={handleToggleDropdown}
          aria-label="Notifications"
          title="Notifications"
          className="relative p-2 rounded-xl bg-navy-900/90 border border-white/15 hover:border-cyan-400/50 text-slate-200 hover:text-cyan-300 transition"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-cyan-500 text-slate-950 text-[10px] font-extrabold flex items-center justify-center shadow">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {/* Notifications Dropdown Panel */}
        {open && (
          <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#0b1120] border border-white/15 shadow-2xl z-50 overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 bg-white/[0.03] border-b border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">Notifications</span>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">
                    {unreadCount} new
                  </span>
                )}
              </div>

              {announcements.length > 0 && unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 transition"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all as read
                </button>
              )}
            </div>

            {/* Notification List */}
            <div className="max-h-80 overflow-y-auto divide-y divide-white/10">
              {loading ? (
                <p className="p-4 text-xs text-slate-400 text-center">Loading announcements...</p>
              ) : announcements.length === 0 ? (
                <p className="p-6 text-xs text-slate-400 text-center">
                  No announcements posted yet.
                </p>
              ) : (
                announcements.map((item) => {
                  const isUnread = !readIds.includes(item._id);
                  return (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => handleOpenMessage(item)}
                      className={`w-full text-left p-3.5 transition flex items-start gap-3 hover:bg-white/[0.06] ${
                        isUnread ? 'bg-cyan-500/[0.07]' : 'bg-transparent'
                      }`}
                    >
                      <span
                        className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                          isUnread ? 'bg-cyan-400' : 'bg-slate-600'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`text-xs truncate ${
                              isUnread ? 'font-bold text-white' : 'font-medium text-slate-300'
                            }`}
                          >
                            {item.title}
                          </p>
                          {item.priority === 'HIGH' && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-bold shrink-0">
                              IMPORTANT
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">
                          {item.body}
                        </p>
                        <p className="text-[10px] text-slate-500 mt-1">
                          {formatDate(item.createdAt)}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Full Message Popup Modal */}
      {selectedNotice && (
        <div
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedNotice(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0b1120] border border-cyan-500/35 shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                    JEEnastics Announcement
                  </span>
                  <h3 className="text-lg font-extrabold text-white leading-snug">
                    {selectedNotice.title}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedNotice(null)}
                aria-label="Close popup"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>{formatDate(selectedNotice.createdAt)}</span>
              {selectedNotice.priority === 'HIGH' && (
                <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                  HIGH PRIORITY
                </span>
              )}
            </div>

            <div className="p-4 rounded-xl bg-navy-900/90 border border-white/10 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">
              {selectedNotice.body}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedNotice(null)}
                className="btn-primary text-xs px-4 py-2"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}