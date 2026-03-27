// context/ToastContext.js
import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((msg, type = 'success', duration = 3500) => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), duration);
  }, []);

  const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
  const colors = {
    success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400',
    error:   'border-red-500/40 bg-red-500/10 text-red-400',
    info:    'border-brand-500/40 bg-brand-500/10 text-brand-400',
    warning: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className={`toast-enter flex items-center gap-3 px-4 py-3 rounded-xl border glass max-w-xs shadow-lg ${colors[t.type]}`}>
            <span className="font-bold text-sm">{icons[t.type]}</span>
            <span className="text-sm font-medium text-slate-200">{t.msg}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
