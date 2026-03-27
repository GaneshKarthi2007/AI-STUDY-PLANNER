// components/layout/Layout.js
import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/dashboard', icon: '⬡', label: 'Dashboard' },
  { to: '/planner',   icon: '✦', label: 'AI Planner' },
  { to: '/tasks',     icon: '◈', label: 'Tasks' },
  { to: '/pomodoro',  icon: '⏱', label: 'Focus Timer' },
  { to: '/analytics', icon: '◎', label: 'Analytics' },
  { to: '/chat',      icon: '◉', label: 'AI Chat' },
  { to: '/settings',  icon: '⚙', label: 'Settings' },
];

function XPLevel({ xp }) {
  const level = Math.floor(xp / 100) + 1;
  const pct   = (xp % 100);
  return (
    <div className="px-4 py-3 border-t border-white/5">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-slate-400 font-medium">Level {level}</span>
        <span className="xp-badge">{xp} XP</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const [open, setOpen]  = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const examDate  = user?.exam_date ? new Date(user.exam_date) : null;
  const daysLeft  = examDate ? Math.max(0, Math.ceil((examDate - new Date()) / 86400000)) : null;
  const initial   = user?.name?.charAt(0).toUpperCase() || '?';

  return (
    <div className="flex h-screen overflow-hidden bg-app">
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-[240px] flex flex-col
        glass border-r border-white/[0.06]
        transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/[0.06]">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-black text-sm shadow-glow">E</div>
          <div>
            <div className="font-display text-sm font-bold text-white leading-none">ExamMaster</div>
            <div className="text-[10px] text-brand-400 font-mono">AI</div>
          </div>
        </div>

        {/* Exam countdown */}
        {daysLeft !== null && (
          <div className="mx-3 mt-3 px-3 py-2.5 rounded-xl bg-brand-500/10 border border-brand-500/20">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">Exam Countdown</div>
            <div className="text-brand-300 font-bold text-lg leading-none">{daysLeft} <span className="text-xs font-medium text-slate-400">days left</span></div>
            <div className="text-[11px] text-slate-400 mt-0.5 truncate">{user?.exam_name || 'Final Exam'}</div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest px-3 pb-1">Menu</p>
          {NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `
                relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                transition-all duration-200 border
                ${isActive
                  ? 'nav-active border-brand-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border-transparent'}
              `}
            >
              <span className="text-base w-5 text-center">{item.icon}</span>
              {item.label}
              {item.to === '/chat' && (
                <span className="ml-auto text-[10px] bg-brand-500/20 text-brand-400 px-1.5 py-0.5 rounded-full font-bold">AI</span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Streak */}
        {user?.streak_days > 0 && (
          <div className="mx-3 mb-2 flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <span>🔥</span>
            <span className="text-amber-400 text-xs font-bold">{user.streak_days} day streak!</span>
          </div>
        )}

        {/* XP */}
        <XPLevel xp={user?.xp_points || 0} />

        {/* User */}
        <div className="flex items-center gap-3 px-4 py-4 border-t border-white/[0.06]">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
            style={{ background: user?.avatar_color || '#6366f1' }}
          >{initial}</div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-slate-200 truncate">{user?.name}</div>
            <div className="text-[11px] text-slate-500 truncate">{user?.email}</div>
          </div>
          <button onClick={handleLogout} className="btn btn-icon btn-ghost text-xs" title="Logout">⇥</button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile topbar */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 glass border-b border-white/[0.06]">
          <button onClick={() => setOpen(true)} className="btn btn-icon btn-ghost text-base">☰</button>
          <span className="font-display font-bold text-white">ExamMaster AI</span>
          <div className="ml-auto flex items-center gap-2">
            <span className="xp-badge">{user?.xp_points || 0} XP</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
