// pages/Pomodoro.js
import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Card, PageHeader, Badge } from '../components/ui';

const PRESETS = [
  { label: 'Classic',   work: 25, brk: 5  },
  { label: 'Long',      work: 50, brk: 10 },
  { label: 'Short',     work: 15, brk: 3  },
  { label: 'Custom',    work: 0,  brk: 0  },
];

export default function Pomodoro() {
  const { user } = useAuth();
  const toast    = useToast();

  const [work,    setWork]    = useState(25);
  const [brk,     setBrk]     = useState(5);
  const [phase,   setPhase]   = useState('work');  // 'work' | 'break'
  const [running, setRunning] = useState(false);
  const [secs,    setSecs]    = useState(25 * 60);
  const [sessions, setSessions] = useState([]);
  const [weekMins, setWeekMins] = useState(0);
  const [subject, setSubject] = useState('');
  const [preset,  setPreset]  = useState(0);
  const [custom,  setCustom]  = useState({ work: 25, brk: 5 });
  const intervalRef = useRef(null);
  const totalSecs   = phase === 'work' ? work * 60 : brk * 60;

  const loadHistory = () => {
    axios.get('/api/analytics/pomodoro').then(r => {
      setSessions(r.data.sessions || []);
      setWeekMins(r.data.weekMinutes || 0);
    });
  };
  useEffect(loadHistory, []);

  const applyPreset = (i) => {
    setPreset(i);
    if (i < 3) {
      setWork(PRESETS[i].work); setBrk(PRESETS[i].brk);
      setSecs(PRESETS[i].work * 60); setPhase('work'); setRunning(false);
    }
  };

  const applyCustom = () => {
    setWork(custom.work); setBrk(custom.brk);
    setSecs(custom.work * 60); setPhase('work'); setRunning(false);
  };

  const saveSession = useCallback(async (completed) => {
    try {
      await axios.post('/api/analytics/pomodoro', {
        work_minutes: work, break_minutes: brk, completed, subject,
      });
      loadHistory();
      if (completed) toast(`🎉 Session complete! +5 XP`, 'success');
    } catch (_) {}
  }, [work, brk, subject, toast]);

  // Timer tick
  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecs(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            if (phase === 'work') {
              saveSession(true);
              setPhase('break');
              setSecs(brk * 60);
              // Play notification
              try { new Audio('https://www.soundjay.com/buttons/sounds/button-09a.mp3').play().catch(()=>{}); } catch(_){}
              toast('Work session done! Take a break 😌', 'info');
            } else {
              setPhase('work');
              setSecs(work * 60);
              setRunning(false);
              toast('Break over! Ready for the next session?', 'success');
            }
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, phase, work, brk, saveSession, toast]);

  const reset = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setPhase('work');
    setSecs(work * 60);
  };

  const stop = () => {
    setRunning(false);
    saveSession(false);
  };

  // Ring math
  const r    = 80;
  const circ = 2 * Math.PI * r;
  const pct  = secs / totalSecs;
  const strokeColor = phase === 'work'
    ? (secs < 60 ? '#f87171' : '#6366f1')
    : '#10b981';

  const mins     = String(Math.floor(secs / 60)).padStart(2, '0');
  const seconds  = String(secs % 60).padStart(2, '0');
  const weekHours = (weekMins / 60).toFixed(1);

  return (
    <div className="animate-fade-in">
      <PageHeader title="Focus Timer" subtitle="Deep work sessions with Pomodoro technique" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timer */}
        <div className="lg:col-span-2">
          <Card className="flex flex-col items-center py-10">
            {/* Phase indicator */}
            <div className="flex gap-3 mb-8">
              <button onClick={() => { setPhase('work'); setSecs(work*60); setRunning(false); }} className={`btn btn-sm ${phase==='work' ? 'btn-primary' : 'btn-ghost'}`}>Work</button>
              <button onClick={() => { setPhase('break'); setSecs(brk*60); setRunning(false); }} className={`btn btn-sm ${phase==='break' ? 'btn-primary' : 'btn-ghost'}`} style={phase==='break'?{background:'#059669'}:{}}>Break</button>
            </div>

            {/* SVG Ring */}
            <div className="relative">
              <svg width="220" height="220" className="timer-ring">
                <circle cx="110" cy="110" r={r} stroke="rgba(255,255,255,0.06)" strokeWidth="10" fill="none" />
                <circle cx="110" cy="110" r={r}
                  stroke={strokeColor} strokeWidth="10" fill="none"
                  strokeDasharray={circ}
                  strokeDashoffset={circ * (1 - pct)}
                  strokeLinecap="round"
                  className="timer-ring-progress"
                  style={{ filter: `drop-shadow(0 0 8px ${strokeColor})` }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-6xl font-bold text-white tracking-tighter">{mins}:{seconds}</span>
                <span className={`text-sm font-semibold mt-1 ${phase==='work' ? 'text-brand-400' : 'text-emerald-400'}`}>
                  {phase === 'work' ? 'Focus Mode' : 'Break Time'}
                </span>
              </div>
            </div>

            {/* Subject */}
            <input
              value={subject} onChange={e => setSubject(e.target.value)}
              className="inp mt-6 w-64 text-center text-sm"
              placeholder="What are you studying? (optional)"
            />

            {/* Controls */}
            <div className="flex gap-3 mt-6">
              <button onClick={reset} className="btn btn-ghost btn-sm">↺ Reset</button>
              {running ? (
                <button onClick={stop} className="btn btn-sm" style={{ background: 'rgba(239,68,68,0.2)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.3)' }}>
                  ■ Stop
                </button>
              ) : (
                <button onClick={() => setRunning(true)} className="btn btn-primary" style={{ minWidth: 120, fontSize: 16, padding: '12px 32px', animation: 'pulseGlow 2s ease-in-out infinite' }}>
                  ▶ Start
                </button>
              )}
              <button onClick={() => { stop(); setPhase(p => p==='work'?'break':'work'); setSecs(p => p==='work'?brk*60:work*60); }} className="btn btn-ghost btn-sm">⇒ Skip</button>
            </div>

            {/* Presets */}
            <div className="flex gap-2 mt-8">
              {PRESETS.map((p, i) => (
                <button key={p.label} onClick={() => applyPreset(i)} className={`btn btn-sm ${preset===i ? 'btn-primary' : 'btn-ghost'}`}>
                  {p.label}{i < 3 && ` ${p.work}/${p.brk}`}
                </button>
              ))}
            </div>

            {preset === 3 && (
              <div className="flex items-center gap-3 mt-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Work min</label>
                  <input type="number" value={custom.work} onChange={e => setCustom(c => ({...c, work: parseInt(e.target.value)||25}))} className="inp w-20 text-center" min={1} max={120} />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Break min</label>
                  <input type="number" value={custom.brk} onChange={e => setCustom(c => ({...c, brk: parseInt(e.target.value)||5}))} className="inp w-20 text-center" min={1} max={60} />
                </div>
                <button onClick={applyCustom} className="btn btn-primary btn-sm mt-4">Apply</button>
              </div>
            )}
          </Card>
        </div>

        {/* Stats + History */}
        <div className="space-y-4">
          {/* Week stats */}
          <Card className="bg-gradient-to-br from-brand-500/10 to-violet-500/10 border-brand-500/20">
            <div className="text-slate-400 text-xs uppercase tracking-wider mb-1">This Week</div>
            <div className="text-4xl font-display font-bold text-white">{weekHours}h</div>
            <div className="text-slate-400 text-sm">Focus time logged</div>
            <div className="mt-3 flex gap-3 text-xs text-slate-400">
              <span>{sessions.filter(s=>s.completed).length} sessions complete</span>
            </div>
          </Card>

          {/* Session History */}
          <Card>
            <h3 className="font-semibold text-white text-sm mb-3">Session History</h3>
            {sessions.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-6">No sessions yet. Start your first!</p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {sessions.slice(0, 20).map(s => (
                  <div key={s.id} className="flex items-center gap-2 py-2 border-b border-white/[0.04] text-sm">
                    <span className="text-base">{s.completed ? '✅' : '⏸'}</span>
                    <span className="text-slate-300 flex-1 truncate">{s.subject || 'Study session'}</span>
                    <span className="text-slate-500 text-xs">{s.work_minutes}m</span>
                    <span className="text-slate-500 text-xs">{s.session_date}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
