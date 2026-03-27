// pages/Tasks.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useToast } from '../context/ToastContext';
import { Card, PageHeader, Modal, FormField, Input, Select, Textarea, Badge, Empty, Spinner } from '../components/ui';

const PRIORITIES  = ['low','medium','high'];
const STATUSES    = ['pending','in_progress','completed'];
const STATUS_LABELS = { pending: 'Pending', in_progress: 'In Progress', completed: 'Completed' };

const BADGE_COLOR = { low: 'low', medium: 'medium', high: 'high', pending: 'indigo', in_progress: 'blue', completed: 'green' };

function TaskCard({ task, onEdit, onDelete, onToggle }) {
  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl bg-white/[0.03] border transition-all duration-200 hover:border-white/[0.1] ${task.status === 'completed' ? 'border-white/[0.03] opacity-60' : 'border-white/[0.06]'}`}>
      {/* Checkbox */}
      <button
        onClick={() => onToggle(task)}
        className={`flex-shrink-0 w-5 h-5 mt-0.5 rounded-full border-2 transition-all flex items-center justify-center
          ${task.status === 'completed' ? 'bg-emerald-500 border-emerald-500' : 'border-slate-500 hover:border-brand-400'}`}
      >
        {task.status === 'completed' && <span className="text-white text-xs font-bold">✓</span>}
      </button>

      <div className="flex-1 min-w-0">
        <div className={`font-medium text-sm ${task.status === 'completed' ? 'line-through text-slate-500' : 'text-slate-100'}`}>
          {task.topic}
        </div>
        {task.description && (
          <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{task.description}</p>
        )}
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          {task.subject && <Badge color="indigo">{task.subject}</Badge>}
          <Badge color={BADGE_COLOR[task.priority]}>{task.priority}</Badge>
          <Badge color={BADGE_COLOR[task.status]}>{STATUS_LABELS[task.status]}</Badge>
          {task.date && (
            <span className="text-xs text-slate-500">
              📅 {new Date(task.date + 'T00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})}
            </span>
          )}
          <span className="text-xs text-amber-400 ml-auto">+{task.xp_reward} XP</span>
        </div>
      </div>

      <div className="flex gap-1 flex-shrink-0">
        <button onClick={() => onEdit(task)} className="btn btn-icon btn-ghost text-xs">✏</button>
        <button onClick={() => onDelete(task.id)} className="btn btn-icon btn-danger text-xs">✕</button>
      </div>
    </div>
  );
}

const EMPTY_FORM = { subject: '', topic: '', description: '', date: '', priority: 'medium', status: 'pending', xp_reward: 10 };

export default function Tasks() {
  const toast             = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]   = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('all');

  const load = () => {
    setLoading(true);
    axios.get('/api/tasks').then(r => setTasks(r.data.tasks)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const openAdd  = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit = (t) => { setEditing(t); setForm({ subject: t.subject||'', topic: t.topic, description: t.description||'', date: t.date||'', priority: t.priority, status: t.status, xp_reward: t.xp_reward||10 }); setModal(true); };

  const handleSave = async e => {
    e.preventDefault();
    if (!form.topic.trim()) { toast('Topic is required.', 'error'); return; }
    setSaving(true);
    try {
      if (editing) {
        await axios.patch(`/api/tasks/${editing.id}`, form);
        toast('Task updated!', 'success');
      } else {
        await axios.post('/api/tasks', form);
        toast('Task created! +' + form.xp_reward + ' XP on completion 🎯', 'success');
      }
      setModal(false); load();
    } catch (err) {
      toast(err.response?.data?.message || 'Error saving task.', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this task?')) return;
    await axios.delete(`/api/tasks/${id}`);
    toast('Task deleted.', 'info'); load();
  };

  const handleToggle = async task => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    await axios.patch(`/api/tasks/${task.id}`, { status: newStatus });
    if (newStatus === 'completed') toast(`Task complete! +${task.xp_reward} XP 🎉`, 'success');
    load();
  };

  const filtered = filter === 'all' ? tasks
    : filter === 'today' ? tasks.filter(t => t.date === new Date().toISOString().split('T')[0])
    : tasks.filter(t => t.status === filter);

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Task Manager"
        subtitle="Organize and track all your study tasks"
        action={<button onClick={openAdd} className="btn btn-primary btn-sm">+ New Task</button>}
      />

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {[['all','All',tasks.length],['today','Today',tasks.filter(t=>t.date===today).length],['pending','Pending',tasks.filter(t=>t.status==='pending').length],['completed','Completed',tasks.filter(t=>t.status==='completed').length]].map(([key,label,count]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`btn btn-sm gap-2 ${filter === key ? 'btn-primary' : 'btn-ghost'}`}
          >
            {label}
            <span className={`text-xs rounded-full px-1.5 py-0.5 ${filter===key ? 'bg-white/20' : 'bg-white/10'}`}>{count}</span>
          </button>
        ))}
      </div>

      <Card>
        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : filtered.length === 0 ? (
          <Empty icon="📋" title="No tasks found" desc="Create your first study task to get started." action={<button onClick={openAdd} className="btn btn-primary btn-sm">+ Add Task</button>} />
        ) : (
          <div className="space-y-2">
            {filtered.map(task => (
              <TaskCard key={task.id} task={task} onEdit={openEdit} onDelete={handleDelete} onToggle={handleToggle} />
            ))}
          </div>
        )}
      </Card>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Task' : 'New Task'}>
        <form onSubmit={handleSave} className="space-y-4">
          <FormField label="Topic" required>
            <Input value={form.topic} onChange={e => set('topic', e.target.value)} placeholder="What to study?" required />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Subject">
              <Input value={form.subject} onChange={e => set('subject', e.target.value)} placeholder="e.g., Maths" />
            </FormField>
            <FormField label="Due Date">
              <Input type="date" value={form.date} onChange={e => set('date', e.target.value)} />
            </FormField>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <FormField label="Priority">
              <Select value={form.priority} onChange={e => set('priority', e.target.value)}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
              </Select>
            </FormField>
            <FormField label="Status">
              <Select value={form.status} onChange={e => set('status', e.target.value)}>
                {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </Select>
            </FormField>
            <FormField label="XP Reward">
              <Input type="number" value={form.xp_reward} onChange={e => set('xp_reward', parseInt(e.target.value)||10)} min={5} max={100} />
            </FormField>
          </div>
          <FormField label="Notes">
            <Textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="Optional notes…" />
          </FormField>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn btn-primary flex-1">
              {saving ? <span className="flex items-center gap-2 justify-center"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving…</span> : editing ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
