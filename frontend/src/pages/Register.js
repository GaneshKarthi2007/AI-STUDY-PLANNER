// pages/Register.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const { register } = useAuth();
  const toast        = useToast();
  const navigate     = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirm: '',
    exam_name: '', exam_date: '', daily_study_hours: 4,
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast('Passwords do not match.', 'error'); return; }
    if (form.password.length < 6)       { toast('Password must be at least 6 characters.', 'error'); return; }
    setLoading(true);
    try {
      await register({
        name: form.name, email: form.email, password: form.password,
        exam_name: form.exam_name, exam_date: form.exam_date || undefined,
        daily_study_hours: form.daily_study_hours,
      });
      toast('Account created! Welcome to ExamMaster AI 🎓', 'success');
      navigate('/dashboard');
    } catch (err) {
      toast(err.response?.data?.message || 'Registration failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-app flex items-center justify-center p-6">
      <div className="w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white font-black shadow-glow">E</div>
          <span className="font-display text-lg font-bold text-white">ExamMaster AI</span>
        </div>

        <h1 className="font-display text-3xl font-bold text-white mb-2">Create account</h1>
        <p className="text-slate-400 text-sm mb-8">
          Already registered?{' '}
          <Link to="/login" className="text-brand-400 hover:text-brand-300 font-semibold">Sign in</Link>
        </p>

        {/* Step indicators */}
        <div className="flex gap-2 mb-8">
          {[1, 2].map(s => (
            <div key={s} className={`flex-1 h-1 rounded-full transition-all duration-300 ${step >= s ? 'bg-brand-500' : 'bg-white/10'}`} />
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {step === 1 ? (
            <>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Full Name *</label>
                <input value={form.name} onChange={e => set('name', e.target.value)} className="inp w-full" placeholder="Your name" required />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Email *</label>
                <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className="inp w-full" placeholder="you@example.com" required />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Password *</label>
                <input type="password" value={form.password} onChange={e => set('password', e.target.value)} className="inp w-full" placeholder="Min 6 characters" required minLength={6} />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Confirm Password *</label>
                <input type="password" value={form.confirm} onChange={e => set('confirm', e.target.value)} className="inp w-full" placeholder="Repeat password" required />
              </div>
              <button type="button" onClick={() => { if (!form.name||!form.email||!form.password) { toast('Fill in all required fields.','error'); return; } setStep(2); }} className="btn btn-primary w-full py-3 mt-2">
                Continue →
              </button>
            </>
          ) : (
            <>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Exam Name</label>
                <input value={form.exam_name} onChange={e => set('exam_name', e.target.value)} className="inp w-full" placeholder="e.g., UPSC, JEE, IELTS, SAT…" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Exam Date</label>
                <input type="date" value={form.exam_date} onChange={e => set('exam_date', e.target.value)} className="inp w-full" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Daily Study Hours</label>
                <div className="flex items-center gap-4">
                  <input type="range" min="1" max="14" step="0.5" value={form.daily_study_hours} onChange={e => set('daily_study_hours', e.target.value)} className="flex-1 accent-brand-500" />
                  <span className="text-brand-300 font-bold text-lg w-16 text-right">{form.daily_study_hours}h</span>
                </div>
              </div>
              <div className="flex gap-3 mt-2">
                <button type="button" onClick={() => setStep(1)} className="btn btn-ghost flex-1 py-3">← Back</button>
                <button type="submit" disabled={loading} className="btn btn-primary flex-1 py-3">
                  {loading ? (
                    <span className="flex items-center gap-2 justify-center">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Creating…
                    </span>
                  ) : 'Create Account 🚀'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
