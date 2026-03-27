// pages/Dashboard.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { useAuth } from '../context/AuthContext';
import { Card, PageHeader, StatCard, Spinner, Badge } from '../components/ui';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "An investment in knowledge pays the best interest.", author: "Benjamin Franklin" },
  { text: "Success is not final, failure is not fatal.", author: "Winston Churchill" },
  { text: "The expert in anything was once a beginner.", author: "Helen Hayes" },
  { text: "Hard work beats talent when talent doesn't work hard.", author: "Tim Notke" },
];

function CountdownRing({ daysLeft, examDate, examName }) {
  if (daysLeft === null) return null;
  const total    = 365;
  const pct      = Math.max(0, Math.min(100, (1 - daysLeft / total) * 100));
  const r        = 52, circ = 2 * Math.PI * r;
  const urgency  = daysLeft <= 7 ? 'text-red-400' : daysLeft <= 30 ? 'text-amber-400' : 'text-brand-400';
  const stroke   = daysLeft <= 7 ? '#f87171' : daysLeft <= 30 ? '#fbbf24' : '#6366f1';

  return (
    <Card className="flex flex-col items-center justify-center py-8">
      <div className="relative w-36 h-36">
        <svg width="144" height="144" className="timer-ring">
          <circle cx="72" cy="72" r={r} stroke="rgba(255,255,255,0.06)" strokeWidth="8" fill="none" />
          <circle cx="72" cy="72" r={r} stroke={stroke} strokeWidth="8" fill="none"
            strokeDasharray={circ} strokeDashoffset={circ * (1 - pct / 100)}
            strokeLinecap="round" className="transition-all duration-700" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-display text-4xl font-bold ${urgency}`}>{daysLeft}</span>
          <span className="text-slate-400 text-xs">days left</span>
        </div>
      </div>
      <div className="mt-4 text-center">
        <div className="text-white font-semibold">{examName || 'Exam'}</div>
        <div className="text-slate-400 text-xs mt-0.5">{examDate ? new Date(examDate + 'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}) : ''}</div>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const { user }  = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const quote = QUOTES[new Date().getDay() % QUOTES.length];

  useEffect(() => {
    axios.get('/api/analytics/dashboard')
      .then(r => setData(r.data))
      .catch(err => console.error('Failed to load dashboard data:', err))
      .finally(() => setLoading(false));
  }, []);

  const chartData = {
    labels: (data?.weekData || []).map(d => {
      const dt = new Date(d.date + 'T00:00');
      return dt.toLocaleDateString('en-GB', { weekday: 'short' });
    }),
    datasets: [{
      label: 'Study Hours',
      data: (data?.weekData || []).map(d => d.hours),
      backgroundColor: 'rgba(99,102,241,0.7)',
      borderColor: '#6366f1',
      borderWidth: 1.5,
      borderRadius: 8,
      borderSkipped: false,
    }],
  };

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false }, ticks: { color: '#64748b', font: { size: 12 } } },
      y: { grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false }, ticks: { color: '#64748b', font: { size: 12 } }, beginAtZero: true },
    },
  };

  const daysLeft = user?.exam_date
    ? Math.max(0, Math.ceil((new Date(user.exam_date) - new Date()) / 86400000))
    : null;

  const compRate = data?.taskStats?.total
    ? Math.round(data.taskStats.completed / data.taskStats.total * 100)
    : 0;

  const firstName = user?.name?.split(' ')[0] || 'Student';
  const hour      = new Date().getHours();
  const greeting  = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={`${greeting}, ${firstName}! 👋`}
        subtitle="Here's your study overview for today."
        action={
          <Link to="/planner" className="btn btn-primary btn-sm">
            ✦ Generate Study Plan
          </Link>
        }
      />

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : (
        <>
          {/* Stat row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard icon="⚡" label="XP Points"    value={user?.xp_points || 0} color="brand" />
            <StatCard icon="🔥" label="Day Streak"   value={`${user?.streak_days || 0}d`} color="amber" />
            <StatCard icon="✅" label="Tasks Done"   value={data?.taskStats?.completed || 0} color="emerald" />
            <StatCard icon="📋" label="Pending"      value={data?.taskStats?.pending || 0} color="rose" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Weekly Chart */}
            <div className="lg:col-span-2">
              <Card>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-white">Weekly Study Hours</h3>
                  <span className="text-xs text-slate-500">Last 7 days</span>
                </div>
                <div className="h-52">
                  <Bar data={chartData} options={chartOptions} />
                </div>
              </Card>
            </div>

            {/* Countdown */}
            <CountdownRing daysLeft={daysLeft} examDate={user?.exam_date} examName={user?.exam_name} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Today's tasks */}
            <div className="lg:col-span-2">
              <Card>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-white">Today's Tasks</h3>
                  <Link to="/tasks" className="text-brand-400 text-xs hover:text-brand-300">View all →</Link>
                </div>
                {data?.todayTasks?.length ? (
                  <div className="space-y-2">
                    {data.todayTasks.slice(0, 5).map(t => (
                      <div key={t.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.04] hover:border-white/[0.08] transition-colors">
                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${t.status === 'completed' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                        <span className={`flex-1 text-sm ${t.status === 'completed' ? 'line-through text-slate-500' : 'text-slate-200'}`}>{t.topic}</span>
                        {t.subject && <Badge color="indigo">{t.subject}</Badge>}
                        <Badge color={t.priority}>{t.priority}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <div className="text-4xl mb-3">📋</div>
                    <p className="text-slate-400 text-sm">No tasks for today.</p>
                    <Link to="/tasks" className="btn btn-primary btn-sm mt-3">Add Tasks</Link>
                  </div>
                )}

                {/* Progress bar */}
                {data?.taskStats?.total > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/[0.06]">
                    <div className="flex justify-between text-xs text-slate-400 mb-2">
                      <span>Overall Completion</span>
                      <span>{compRate}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${compRate}%` }} />
                    </div>
                  </div>
                )}
              </Card>
            </div>

            {/* Quote + Recent Tests */}
            <div className="space-y-4">
              <Card className="bg-gradient-to-br from-brand-500/10 to-violet-500/10 border-brand-500/20">
                <div className="text-3xl text-brand-400 font-display leading-none mb-3">"</div>
                <p className="text-slate-200 text-sm italic leading-relaxed mb-3 font-display">{quote.text}</p>
                <div className="flex items-center gap-2">
                  <div className="h-px flex-1 bg-brand-500/30" />
                  <span className="text-slate-400 text-xs">{quote.author}</span>
                </div>
              </Card>

              {data?.recentTests?.length > 0 && (
                <Card>
                  <h3 className="font-semibold text-white text-sm mb-3">Recent Test Scores</h3>
                  <div className="space-y-2">
                    {data.recentTests.slice(0,3).map(t => {
                      const pct = Math.round(t.score / t.total_marks * 100);
                      return (
                        <div key={t.id} className="flex items-center gap-2">
                          <span className="text-xs text-slate-400 flex-1 truncate">{t.subject}</span>
                          <span className={`text-xs font-bold ${pct >= 75 ? 'text-emerald-400' : pct >= 50 ? 'text-amber-400' : 'text-red-400'}`}>{pct}%</span>
                        </div>
                      );
                    })}
                  </div>
                  <Link to="/analytics" className="text-brand-400 text-xs mt-3 block hover:text-brand-300">Full analytics →</Link>
                </Card>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
