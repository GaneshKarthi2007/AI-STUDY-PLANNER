// pages/Settings.js
import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Card, PageHeader, FormField, Input } from '../components/ui';

const AVATAR_COLORS = [
  '#6366f1','#8b5cf6','#ec4899','#ef4444','#f97316',
  '#eab308','#22c55e','#06b6d4','#0ea5e9','#64748b',
];

const TIPS = [
  { icon: '🧠', title: 'Active Recall', desc: 'Test yourself without looking at notes — the most effective study technique.' },
  { icon: '🔁', title: 'Spaced Repetition', desc: 'Review material at increasing intervals to maximize long-term retention.' },
  { icon: '🍅', title: 'Pomodoro Technique', desc: '25 minutes of focused work, 5-minute break. Repeat to maintain peak focus.' },
  { icon: '✍️', title: 'Feynman Technique', desc: 'Explain concepts in simple language to truly understand them.' },
  { icon: '😴', title: 'Sleep', desc: 'Memory consolidates during sleep. 7-8 hours is non-negotiable for learning.' },
  { icon: '🏃', title: 'Exercise', desc: 'Even 20 minutes of exercise improves memory and cognitive function.' },
];

export default function Settings() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    name:               user?.name || '',
    exam_name:          user?.exam_name || '',
    exam_date:          user?.exam_date || '',
    daily_study_hours:  user?.daily_study_hours || 4,
    theme:              user?.theme || 'dark',
    avatar_color:       user?.avatar_color || '#6366f1',
  });
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await axios.patch('/api/auth/profile', form);
      updateUser(data.user);
      // Apply theme
      if (form.theme === 'light') document.body.classList.add('light');
      else document.body.classList.remove('light');
      toast('Settings saved! ✓', 'success');
    } catch (err) {
      toast(err.response?.data?.message || 'Save failed.', 'error');
    } finally { setSaving(false); }
  };

  const level   = Math.floor((user?.xp_points || 0) / 100) + 1;
  const xpInLevel = (user?.xp_points || 0) % 100;
  const xpToNext  = 100 - xpInLevel;

  return (
    <div className="animate-fade-in">
      <PageHeader title="Settings" subtitle="Manage your profile and study preferences" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile form */}
        <div className="lg:col-span-2 space-y-5">
          <Card>
            <h3 className="font-semibold text-white mb-5">Profile & Exam Details</h3>
            <form onSubmit={handleSave} className="space-y-4">
              {/* Avatar color */}
              <FormField label="Avatar Color">
                <div className="flex gap-2 flex-wrap">
                  {AVATAR_COLORS.map(c => (
                    <button
                      key={c} type="button"
                      onClick={() => set('avatar_color', c)}
                      className={`w-8 h-8 rounded-full transition-all border-2 ${form.avatar_color === c ? 'border-white scale-110' : 'border-transparent'}`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </FormField>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Full Name" required>
                  <Input value={form.name} onChange={e => set('name', e.target.value)} required />
                </FormField>
                <FormField label="Exam Name">
                  <Input value={form.exam_name} onChange={e => set('exam_name', e.target.value)} placeholder="e.g., JEE, UPSC…" />
                </FormField>
              </div>

              <FormField label="Exam Date">
                <Input type="date" value={form.exam_date} onChange={e => set('exam_date', e.target.value)} />
              </FormField>

              <FormField label={`Daily Study Goal: ${form.daily_study_hours}h`}>
                <input
                  type="range" min="1" max="14" step="0.5"
                  value={form.daily_study_hours}
                  onChange={e => set('daily_study_hours', parseFloat(e.target.value))}
                  className="w-full accent-brand-500"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>1h</span><span>7h</span><span>14h</span>
                </div>
              </FormField>

              {/* Theme toggle */}
              <FormField label="Theme">
                <div className="flex gap-3">
                  {['dark','light'].map(t => (
                    <button
                      key={t} type="button"
                      onClick={() => set('theme', t)}
                      className={`flex-1 py-2.5 rounded-xl border text-sm font-semibold transition-all
                        ${form.theme === t ? 'bg-brand-500 border-brand-500 text-white' : 'btn-ghost'}`}
                    >
                      {t === 'dark' ? '🌙 Dark' : '☀️ Light'}
                    </button>
                  ))}
                </div>
              </FormField>

              <button type="submit" disabled={saving} className="btn btn-primary w-full py-3 mt-2">
                {saving ? 'Saving…' : 'Save Settings'}
              </button>
            </form>
          </Card>

          {/* Study Tips */}
          <Card>
            <h3 className="font-semibold text-white mb-4">📖 Productivity Tips</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TIPS.map(tip => (
                <div key={tip.title} className="flex gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.04]">
                  <span className="text-xl flex-shrink-0">{tip.icon}</span>
                  <div>
                    <div className="text-sm font-semibold text-slate-200">{tip.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">{tip.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Stats sidebar */}
        <div className="space-y-4">
          {/* XP Card */}
          <Card className="bg-gradient-to-br from-brand-500/15 to-violet-500/10 border-brand-500/20">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-glow"
                style={{ background: form.avatar_color }}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="text-white font-bold text-lg">{user?.name}</div>
              <div className="text-slate-400 text-sm mb-4">{user?.email}</div>

              <div className="glass rounded-xl p-4 mb-3">
                <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Level</div>
                <div className="font-display text-4xl font-bold text-white">{level}</div>
                <div className="text-xs text-brand-400 mt-0.5">{user?.xp_points || 0} total XP</div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                  <span>Progress to Level {level + 1}</span>
                  <span>{xpInLevel}/100 XP</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${xpInLevel}%` }} />
                </div>
                <div className="text-xs text-slate-500 mt-1">{xpToNext} XP to next level</div>
              </div>
            </div>
          </Card>

          {/* Stats */}
          <Card>
            <h3 className="font-semibold text-white text-sm mb-3">Account Stats</h3>
            <div className="space-y-2">
              {[
                ['🔥', 'Study Streak', `${user?.streak_days || 0} days`],
                ['🏆', 'Level', level],
                ['📅', 'Exam', user?.exam_name || 'Not set'],
                ['⏱', 'Daily Goal', `${user?.daily_study_hours || 4}h`],
                ['📆', 'Member Since', new Date(user?.created_at || Date.now()).toLocaleDateString('en-GB',{month:'short',year:'numeric'})],
              ].map(([icon,label,val]) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
                  <span className="text-slate-400 text-sm">{icon} {label}</span>
                  <span className="text-slate-200 text-sm font-medium">{val}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* XP Earning Guide */}
          <Card>
            <h3 className="font-semibold text-white text-sm mb-3">🏅 Earn XP</h3>
            <div className="space-y-1.5 text-xs text-slate-400">
              {[['Complete a task','10+ XP'],['Finish a Pomodoro','5 XP'],['Daily login streak','Bonus XP'],['Add mock test','5 XP']].map(([action,reward]) => (
                <div key={action} className="flex justify-between">
                  <span>{action}</span>
                  <span className="text-amber-400 font-semibold">{reward}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
