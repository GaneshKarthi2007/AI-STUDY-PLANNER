// pages/Planner.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Card, PageHeader, Spinner, Empty } from '../components/ui';

export default function Planner() {
  const { user }     = useAuth();
  const toast        = useToast();
  const [plans, setPlans]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    subjects: '',
    weak_subjects: '',
    strong_subjects: '',
    exam_date: user?.exam_date || '',
    daily_hours: user?.daily_study_hours || 4,
    exam_name: user?.exam_name || '',
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const loadPlans = () => {
    axios.get('/api/ai/plans').then(r => { setPlans(r.data.plans); setLoading(false); });
  };
  useEffect(loadPlans, []);

  const handleGenerate = async e => {
    e.preventDefault();
    if (!form.subjects.trim()) { toast('Please enter subjects.', 'error'); return; }
    if (!form.exam_date)       { toast('Please enter exam date.', 'error'); return; }
    setGenerating(true);
    try {
      const { data } = await axios.post('/api/ai/generate-plan', form);
      toast('Study plan generated! 🎉', 'success');
      setSelected(data.plan);
      loadPlans();
    } catch (err) {
      toast(err.response?.data?.message || 'Generation failed. Check your OpenAI key.', 'error');
    } finally { setGenerating(false); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this plan?')) return;
    await axios.delete(`/api/ai/plans/${id}`);
    toast('Plan deleted.', 'info');
    if (selected?.id === id) setSelected(null);
    loadPlans();
  };

  const handleExportPDF = () => {
    if (!selected) return;
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>${selected.title}</title>
      <style>body{font-family:Georgia,serif;max-width:800px;margin:40px auto;padding:0 20px;color:#1a1a2e;}
      h1{color:#4338ca}h2{color:#5b21b6;border-bottom:2px solid #ddd;padding-bottom:8px}
      h3{color:#374151}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:8px}
      th{background:#f3f4f6}pre{background:#f3f4f6;padding:12px;border-radius:4px}
      </style></head><body>
      <h1>${selected.title}</h1>
      <p><em>Generated on ${new Date(selected.created_at).toLocaleDateString()}</em></p>
      <hr/>
      <div>${selected.plan_content.replace(/\n/g,'<br/>').replace(/#{3}\s/g,'<h3>').replace(/#{2}\s/g,'<h2>').replace(/#\s/g,'<h1>').replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')}</div>
    </body></html>`);
    w.document.close();
    setTimeout(() => { w.focus(); w.print(); }, 500);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader title="AI Study Planner" subtitle="Generate personalized study plans powered by GPT-4" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-brand-400">✦</span> Generate Plan
            </h3>
            <form onSubmit={handleGenerate} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Exam Name</label>
                <input value={form.exam_name} onChange={e => set('exam_name', e.target.value)} className="inp w-full" placeholder="e.g., UPSC, JEE…" />
              </div>
              <div>
                <label className="text-xs text-slate-400 uppercase tracking-wider block mb-1">All Subjects *</label>
                <textarea value={form.subjects} onChange={e => set('subjects', e.target.value)} className="inp w-full resize-none" rows={3} placeholder="Maths, Physics, Chemistry, Biology…" required />
              </div>
              <div>
                <label className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Weak Subjects</label>
                <input value={form.weak_subjects} onChange={e => set('weak_subjects', e.target.value)} className="inp w-full" placeholder="Subjects needing extra time" />
              </div>
              <div>
                <label className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Strong Subjects</label>
                <input value={form.strong_subjects} onChange={e => set('strong_subjects', e.target.value)} className="inp w-full" placeholder="Subjects you're confident in" />
              </div>
              <div>
                <label className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Exam Date *</label>
                <input type="date" value={form.exam_date} onChange={e => set('exam_date', e.target.value)} className="inp w-full" required />
              </div>
              <div>
                <label className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Daily Study Hours</label>
                <div className="flex items-center gap-3">
                  <input type="range" min="1" max="14" step="0.5" value={form.daily_hours} onChange={e => set('daily_hours', e.target.value)} className="flex-1 accent-brand-500" />
                  <span className="text-brand-300 font-bold">{form.daily_hours}h</span>
                </div>
              </div>
              <button type="submit" disabled={generating} className="btn btn-primary w-full py-3 mt-1">
                {generating ? (
                  <span className="flex items-center gap-2 justify-center">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    AI Generating…
                  </span>
                ) : '✦ Generate AI Plan'}
              </button>
            </form>
          </Card>

          {/* Plan History */}
          {plans.length > 0 && (
            <Card>
              <h3 className="font-semibold text-white mb-3 text-sm">Saved Plans</h3>
              <div className="space-y-2">
                {plans.map(p => (
                  <div
                    key={p.id}
                    onClick={() => setSelected(p)}
                    className={`flex items-center gap-2 p-3 rounded-xl cursor-pointer transition-all border text-sm ${selected?.id === p.id ? 'border-brand-500/40 bg-brand-500/10' : 'border-white/[0.04] bg-white/[0.02] hover:border-white/[0.08]'}`}
                  >
                    <span className="flex-1 truncate text-slate-300">{p.title || 'Study Plan'}</span>
                    <span className="text-slate-500 text-xs flex-shrink-0">{new Date(p.created_at).toLocaleDateString()}</span>
                    <button onClick={e => handleDelete(p.id, e)} className="text-slate-500 hover:text-red-400 text-xs flex-shrink-0">✕</button>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Plan Output */}
        <div className="lg:col-span-2">
          {loading ? (
            <div className="flex justify-center py-20"><Spinner size="lg" /></div>
          ) : selected ? (
            <Card>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-display font-bold text-white text-xl">{selected.title}</h2>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Generated {new Date(selected.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}
                  </p>
                </div>
                <button onClick={handleExportPDF} className="btn btn-ghost btn-sm">
                  ↓ Export PDF
                </button>
              </div>
              <div className="plan-content">
                <ReactMarkdown>{selected.plan_content}</ReactMarkdown>
              </div>
            </Card>
          ) : (
            <Card>
              <Empty
                icon="🤖"
                title="No plan selected"
                desc="Fill in the form and generate your personalized AI study plan, or select a saved plan from history."
              />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
