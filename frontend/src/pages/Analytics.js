// pages/Analytics.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Radar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, CategoryScale, LinearScale } from 'chart.js';
import { useToast } from '../context/ToastContext';
import { Card, PageHeader, Modal, FormField, Input, Textarea, Badge, Spinner, Empty } from '../components/ui';
import ReactMarkdown from 'react-markdown';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend, CategoryScale, LinearScale);

function ScoreRing({ pct }) {
  const color = pct >= 75 ? '#10b981' : pct >= 50 ? '#fbbf24' : '#f87171';
  return (
    <div className="relative w-12 h-12">
      <svg width="48" height="48" className="timer-ring">
        <circle cx="24" cy="24" r="20" stroke="rgba(255,255,255,0.08)" strokeWidth="4" fill="none" />
        <circle cx="24" cy="24" r="20" stroke={color} strokeWidth="4" fill="none"
          strokeDasharray={2 * Math.PI * 20}
          strokeDashoffset={2 * Math.PI * 20 * (1 - pct / 100)}
          strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-bold" style={{ color }}>{Math.round(pct)}</span>
      </div>
    </div>
  );
}

export default function Analytics() {
  const toast = useToast();
  const [tests,  setTests]  = useState([]);
  const [stats,  setStats]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,  setModal]  = useState(false);
  const [suggestions, setSuggestions] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const [form, setForm] = useState({ subject: '', score: '', total_marks: 100, notes: '', test_date: '' });
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const load = () => {
    setLoading(true);
    Promise.all([
      axios.get('/api/analytics/tests'),
      axios.get('/api/analytics/tests/analytics'),
    ]).then(([t, a]) => {
      setTests(t.data.tests);
      setStats(a.data.subjectStats);
    }).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSave = async e => {
    e.preventDefault();
    if (!form.subject || !form.score) { toast('Subject and score required.', 'error'); return; }
    setSaving(true);
    try {
      await axios.post('/api/analytics/tests', { ...form, score: parseFloat(form.score), total_marks: parseFloat(form.total_marks) });
      toast('Test recorded!', 'success'); setModal(false); load();
    } catch { toast('Error saving test.', 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this test?')) return;
    await axios.delete(`/api/analytics/tests/${id}`);
    toast('Deleted.', 'info'); load();
  };

  const fetchAI = async () => {
    setLoadingAI(true);
    try {
      const { data } = await axios.get('/api/analytics/tests/ai-suggestions');
      setSuggestions(data.suggestions);
    } catch { toast('AI suggestions unavailable.', 'error'); }
    finally { setLoadingAI(false); }
  };

  // Radar chart for subject performance
  const radarData = {
    labels: stats.map(s => s.subject),
    datasets: [{
      label: 'Avg Score %',
      data:  stats.map(s => parseFloat(s.avg)),
      backgroundColor: 'rgba(99,102,241,0.15)',
      borderColor: '#6366f1',
      borderWidth: 2,
      pointBackgroundColor: '#6366f1',
    }],
  };

  // Score trend (last 10 tests)
  const trendData = {
    labels: tests.slice(-10).map(t => `${t.subject} ${t.test_date || ''}`),
    datasets: [{
      label: 'Score %',
      data:  tests.slice(-10).map(t => Math.round(t.score / t.total_marks * 100)),
      borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.08)',
      fill: true, tension: 0.4, pointBackgroundColor: '#6366f1', borderWidth: 2,
    }],
  };

  const chartOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 10 } } },
      y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b' }, min: 0, max: 100 },
    },
  };

  const radarOpts = {
    responsive: true, maintainAspectRatio: false,
    scales: {
      r: {
        grid:       { color: 'rgba(255,255,255,0.06)' },
        ticks:      { color: '#64748b', backdropColor: 'transparent', stepSize: 25 },
        pointLabels:{ color: '#94a3b8', font: { size: 11 } },
        min: 0, max: 100,
      }
    },
    plugins: { legend: { display: false } },
  };

  const avgScore = tests.length
    ? Math.round(tests.reduce((s,t) => s + t.score/t.total_marks*100, 0) / tests.length)
    : 0;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Performance Analytics"
        subtitle="Track mock test scores and get AI-powered improvement suggestions"
        action={<button onClick={() => { setForm({ subject:'',score:'',total_marks:100,notes:'',test_date:'' }); setModal(true); }} className="btn btn-primary btn-sm">+ Add Test Score</button>}
      />

      {/* Top stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Tests Taken', value: tests.length, icon: '📝' },
          { label: 'Avg Score', value: `${avgScore}%`, icon: '📊' },
          { label: 'Subjects', value: stats.length, icon: '📚' },
          { label: 'Best Score', value: tests.length ? `${Math.round(Math.max(...tests.map(t=>t.score/t.total_marks*100)))}%` : '—', icon: '🏆' },
        ].map(s => (
          <div key={s.label} className="glass rounded-2xl p-4 border border-white/[0.06]">
            <div className="text-2xl mb-2">{s.icon}</div>
            <div className="text-2xl font-display font-bold text-white">{s.value}</div>
            <div className="text-xs text-slate-400 uppercase tracking-wider">{s.label}</div>
          </div>
        ))}
      </div>

      {loading ? <div className="flex justify-center py-20"><Spinner size="lg" /></div> : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Charts */}
          <div className="space-y-4">
            {stats.length >= 3 && (
              <Card>
                <h3 className="font-semibold text-white mb-3 text-sm">Subject Performance Radar</h3>
                <div className="h-56"><Radar data={radarData} options={radarOpts} /></div>
              </Card>
            )}
            <Card>
              <h3 className="font-semibold text-white mb-3 text-sm">Score Trend</h3>
              <div className="h-40">{tests.length > 0 ? <Line data={trendData} options={chartOpts} /> : <p className="text-slate-500 text-sm text-center py-8">No data yet</p>}</div>
            </Card>
          </div>

          {/* Subject breakdown */}
          <Card>
            <h3 className="font-semibold text-white mb-4 text-sm">Subject Breakdown</h3>
            {stats.length === 0 ? (
              <Empty icon="📊" title="No data" desc="Add mock test scores to see analysis." />
            ) : (
              <div className="space-y-3">
                {stats.map(s => {
                  const avg = parseFloat(s.avg);
                  const trendColor = s.trend > 0 ? 'text-emerald-400' : s.trend < 0 ? 'text-red-400' : 'text-slate-400';
                  return (
                    <div key={s.subject}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-slate-200">{s.subject}</span>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold ${trendColor}`}>
                            {s.trend > 0 ? '↑' : s.trend < 0 ? '↓' : '–'}{Math.abs(s.trend)}%
                          </span>
                          <span className="text-xs text-slate-400">{s.attempts} tests</span>
                          <span className={`text-sm font-bold ${avg >= 75 ? 'text-emerald-400' : avg >= 50 ? 'text-amber-400' : 'text-red-400'}`}>{avg}%</span>
                        </div>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${avg}%`, background: avg >= 75 ? '#10b981' : avg >= 50 ? '#f59e0b' : '#ef4444' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Test list + AI */}
          <div className="space-y-4">
            {/* AI Suggestions */}
            <Card className="bg-gradient-to-br from-brand-500/10 to-violet-500/5 border-brand-500/20">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-white text-sm">AI Suggestions</h3>
                <button onClick={fetchAI} disabled={loadingAI} className="btn btn-primary btn-sm">
                  {loadingAI ? <span className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" /> : '✦ Analyze'}
                </button>
              </div>
              {suggestions ? (
                <div className="text-xs text-slate-400 leading-relaxed max-h-48 overflow-y-auto plan-content">
                  <ReactMarkdown>{suggestions}</ReactMarkdown>
                </div>
              ) : (
                <p className="text-slate-500 text-xs">Click "Analyze" to get AI-powered improvement strategies based on your test scores.</p>
              )}
            </Card>

            {/* Recent Tests */}
            <Card>
              <h3 className="font-semibold text-white text-sm mb-3">Recent Tests</h3>
              {tests.length === 0 ? (
                <Empty icon="📝" title="No tests" desc="Record your first mock test." />
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {tests.slice(0,15).map(t => {
                    const pct = Math.round(t.score / t.total_marks * 100);
                    return (
                      <div key={t.id} className="flex items-center gap-3 py-2 border-b border-white/[0.04]">
                        <ScoreRing pct={pct} />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-slate-200">{t.subject}</div>
                          <div className="text-xs text-slate-500">{t.score}/{t.total_marks} · {t.test_date || new Date(t.created_at).toLocaleDateString()}</div>
                        </div>
                        <button onClick={() => handleDelete(t.id)} className="text-slate-600 hover:text-red-400 text-xs transition-colors">✕</button>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Record Mock Test">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Subject" required>
              <Input value={form.subject} onChange={e => set('subject', e.target.value)} placeholder="e.g., Physics" required />
            </FormField>
            <FormField label="Test Date">
              <Input type="date" value={form.test_date} onChange={e => set('test_date', e.target.value)} />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Score" required>
              <Input type="number" value={form.score} onChange={e => set('score', e.target.value)} placeholder="75" min={0} required />
            </FormField>
            <FormField label="Total Marks">
              <Input type="number" value={form.total_marks} onChange={e => set('total_marks', e.target.value)} min={1} />
            </FormField>
          </div>
          <FormField label="Notes">
            <Textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Topics to review…" />
          </FormField>
          <div className="flex gap-3">
            <button type="button" onClick={() => setModal(false)} className="btn btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn btn-primary flex-1">
              {saving ? 'Saving…' : 'Save Score'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
