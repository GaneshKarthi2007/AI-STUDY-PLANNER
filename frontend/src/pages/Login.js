// pages/Login.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const QUOTES = [
  "The expert in anything was once a beginner.",
  "Study hard, for the well is deep, and our brains are shallow.",
  "The more that you read, the more things you will know.",
  "Success is the sum of small efforts repeated day in and day out.",
];

export default function Login() {
  const { login }    = useAuth();
  const toast        = useToast();
  const navigate     = useNavigate();
  const [form, setForm]     = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast('Welcome back! 🎓', 'success');
      navigate('/dashboard');
    } catch (err) {
      toast(err.response?.data?.message || 'Login failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const quote = QUOTES[Math.floor(Date.now() / 10000) % QUOTES.length];

  return (
    <div className="min-h-screen bg-app flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:flex-1 flex-col justify-between p-12 relative overflow-hidden border-r border-white/[0.06]">
        {/* Decorative orbs */}
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-brand-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />

        <div className="relative">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white font-black shadow-glow">E</div>
            <span className="font-display text-xl font-bold text-white">ExamMaster AI</span>
          </div>

          <h2 className="font-display text-5xl font-bold text-white leading-tight mb-6">
            Master your<br /><span className="gradient-text italic">exams</span><br />with AI.
          </h2>
          <p className="text-slate-400 text-lg max-w-md leading-relaxed">
            AI-powered study plans, smart task management, and real-time analytics to help you achieve your academic goals.
          </p>
        </div>

        <blockquote className="relative">
          <p className="text-slate-300 text-lg italic font-display leading-relaxed mb-3">"{quote}"</p>
          <div className="flex items-center gap-3">
            <div className="h-px w-12 bg-brand-500" />
            <span className="text-slate-500 text-sm">Daily Wisdom</span>
          </div>
        </blockquote>

        {/* Feature pills */}
        <div className="flex flex-wrap gap-2">
          {['🤖 AI Study Plans','📊 Analytics','⏱ Pomodoro Timer','🏆 Gamification'].map(f => (
            <span key={f} className="text-xs text-slate-400 bg-white/5 border border-white/10 rounded-full px-3 py-1.5">{f}</span>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 lg:max-w-md flex items-center justify-center p-8">
        <div className="w-full max-w-sm animate-fade-in">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white font-black">E</div>
            <span className="font-display text-lg font-bold text-white">ExamMaster AI</span>
          </div>

          <h1 className="font-display text-3xl font-bold text-white mb-2">Sign in</h1>
          <p className="text-slate-400 text-sm mb-8">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-400 hover:text-brand-300 font-semibold">Create one free</Link>
          </p>

          {/* Demo hint */}
          <div className="mb-6 px-4 py-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-sm text-brand-300">
            <span className="font-semibold">Demo:</span> any email + password to register first
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Email</label>
              <input
                type="email" required value={form.email}
                onChange={e => set('email', e.target.value)}
                className="inp w-full" placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Password</label>
              <input
                type="password" required value={form.password}
                onChange={e => set('password', e.target.value)}
                className="inp w-full" placeholder="••••••••"
              />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary w-full py-3 text-base mt-2">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </span>
              ) : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
