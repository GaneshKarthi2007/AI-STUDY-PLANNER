// components/ui/index.js — Reusable UI components

import React from 'react';

/* ── Card ──────────────────────────────────────────── */
export function Card({ children, className = '', hover = true, ...props }) {
  return (
    <div
      className={`glass rounded-2xl p-5 transition-all duration-200 ${hover ? 'hover:border-white/[0.12]' : ''} ${className}`}
      {...props}
    >{children}</div>
  );
}

/* ── PageHeader ────────────────────────────────────── */
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-white mb-1">{title}</h1>
        {subtitle && <p className="text-slate-400 text-sm">{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-2 flex-shrink-0">{action}</div>}
    </div>
  );
}

/* ── Spinner ───────────────────────────────────────── */
export function Spinner({ size = 'md', className = '' }) {
  const sz = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' }[size];
  return (
    <div className={`${sz} border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin ${className}`} />
  );
}

/* ── Empty State ───────────────────────────────────── */
export function Empty({ icon = '📭', title, desc, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4 opacity-40">{icon}</div>
      <h3 className="text-slate-300 font-semibold text-lg mb-1">{title}</h3>
      {desc && <p className="text-slate-500 text-sm mb-5 max-w-xs">{desc}</p>}
      {action}
    </div>
  );
}

/* ── Modal ─────────────────────────────────────────── */
export function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null;
  const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full ${sizes[size]} glass rounded-2xl border border-white/10 shadow-glass animate-slide-up max-h-[90vh] overflow-y-auto`}>
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
            <h2 className="font-display font-bold text-white text-lg">{title}</h2>
            <button onClick={onClose} className="btn btn-icon btn-ghost text-lg">✕</button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

/* ── FormField ─────────────────────────────────────── */
export function FormField({ label, error, children, required }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          {label}{required && <span className="text-red-400 ml-1">*</span>}
        </label>
      )}
      {children}
      {error && <p className="text-red-400 text-xs">{error}</p>}
    </div>
  );
}

/* ── Input ─────────────────────────────────────────── */
export function Input({ className = '', ...props }) {
  return <input className={`inp ${className}`} {...props} />;
}

/* ── Select ────────────────────────────────────────── */
export function Select({ children, className = '', ...props }) {
  return (
    <select className={`inp ${className}`} {...props}>{children}</select>
  );
}

/* ── Textarea ──────────────────────────────────────── */
export function Textarea({ className = '', rows = 3, ...props }) {
  return (
    <textarea className={`inp resize-none ${className}`} rows={rows} {...props} />
  );
}

/* ── Badge ─────────────────────────────────────────── */
export function Badge({ children, color = 'default' }) {
  const colors = {
    default:  'bg-white/10 text-slate-300',
    indigo:   'bg-brand-500/20 text-brand-300',
    green:    'bg-emerald-500/20 text-emerald-400',
    red:      'bg-red-500/20 text-red-400',
    amber:    'bg-amber-500/20 text-amber-400',
    blue:     'bg-sky-500/20 text-sky-400',
    high:     'bg-red-500/20 text-red-400',
    medium:   'bg-amber-500/20 text-amber-400',
    low:      'bg-emerald-500/20 text-emerald-400',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${colors[color] || colors.default}`}>
      {children}
    </span>
  );
}

/* ── StatCard ──────────────────────────────────────── */
export function StatCard({ label, value, icon, color = 'brand', trend }) {
  const colors = {
    brand:   'from-brand-500/20 to-brand-600/10 border-brand-500/20',
    emerald: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/20',
    amber:   'from-amber-500/20 to-amber-600/10 border-amber-500/20',
    rose:    'from-rose-500/20 to-rose-600/10 border-rose-500/20',
    sky:     'from-sky-500/20 to-sky-600/10 border-sky-500/20',
  };
  return (
    <div className={`rounded-2xl bg-gradient-to-br p-5 border ${colors[color]} transition-all duration-200 hover:scale-[1.01]`}>
      <div className="flex items-start justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        {trend !== undefined && (
          <span className={`text-xs font-semibold ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {trend >= 0 ? '↑' : '↓'}{Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="text-3xl font-display font-bold text-white mb-1">{value}</div>
      <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">{label}</div>
    </div>
  );
}
