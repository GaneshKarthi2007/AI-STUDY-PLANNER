// pages/ChatBot.js
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/ui';

const STARTERS = [
  "Create a 7-day revision schedule for my exam",
  "What are the best memory techniques for studying?",
  "How do I stay motivated during exam prep?",
  "Explain the Feynman technique for learning",
  "How should I manage exam anxiety?",
  "Give me a study tip for tonight",
];

export default function ChatBot() {
  const { user }     = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  // Load chat history
  useEffect(() => {
    axios.get('/api/ai/chat/history').then(r => {
      setMessages(r.data.history || []);
      setHistoryLoaded(true);
    }).catch(() => setHistoryLoaded(true));
  }, []);

  // Scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(m => [...m, { role: 'user', content: msg, id: Date.now() }]);
    setLoading(true);
    try {
      const { data } = await axios.post('/api/ai/chat', { message: msg });
      setMessages(m => [...m, { role: 'assistant', content: data.reply, id: Date.now() + 1 }]);
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Sorry, I encountered an error. Please try again.';
      setMessages(m => [...m, { role: 'assistant', content: errMsg, id: Date.now() + 1 }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const firstName = user?.name?.split(' ')[0] || 'Student';

  return (
    <div className="animate-fade-in flex flex-col h-full" style={{ maxHeight: 'calc(100vh - 120px)' }}>
      {/* Header */}
      <div className="flex items-center gap-4 mb-5 flex-shrink-0">
        <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center shadow-glow text-white font-black">E</div>
        <div>
          <h1 className="font-display text-xl font-bold text-white">ExamMaster AI</h1>
          <p className="text-emerald-400 text-xs flex items-center gap-1.5">
            <span className="w-2 h-2 bg-emerald-400 rounded-full inline-block animate-pulse" />
            Online · Your personal study coach
          </p>
        </div>
        <div className="ml-auto">
          <span className="text-xs text-slate-500 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
            Exam: {user?.exam_name || 'Not set'}
          </span>
        </div>
      </div>

      {/* Chat window */}
      <div className="flex-1 overflow-y-auto glass rounded-2xl border border-white/[0.06] p-4 mb-4 space-y-4">
        {/* Welcome */}
        {historyLoaded && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full py-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-brand-600 flex items-center justify-center text-white font-black text-2xl mb-4 shadow-glow">E</div>
            <h2 className="font-display text-xl text-white font-bold mb-2">Hi {firstName}! 👋</h2>
            <p className="text-slate-400 text-sm max-w-sm mb-6">
              I'm your AI study coach. Ask me anything about your {user?.exam_name || 'exam'} preparation, study strategies, or any subject.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
              {STARTERS.map(s => (
                <button key={s} onClick={() => send(s)} className="text-left px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] hover:border-brand-500/40 hover:bg-brand-500/10 text-slate-300 text-xs transition-all duration-200">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg, i) => (
          <div key={msg.id || i} className={`flex gap-3 animate-slide-up ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            {/* Avatar */}
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${msg.role === 'user' ? 'bg-brand-600 text-white' : 'bg-slate-700 text-slate-200'}`}>
              {msg.role === 'user' ? user?.name?.charAt(0)?.toUpperCase() || 'U' : 'E'}
            </div>
            {/* Bubble */}
            <div className={`max-w-[75%] px-4 py-3 text-sm leading-relaxed ${msg.role === 'user' ? 'chat-user text-slate-100' : 'chat-ai text-slate-200'}`}>
              {msg.role === 'assistant' ? (
                <div className="plan-content prose-sm">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              ) : (
                <p>{msg.content}</p>
              )}
            </div>
          </div>
        ))}

        {/* Loading dots */}
        {loading && (
          <div className="flex gap-3 animate-slide-up">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-200 text-sm font-bold flex-shrink-0">E</div>
            <div className="chat-ai px-4 py-3 flex items-center gap-1.5">
              <span className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex gap-3 flex-shrink-0">
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          rows={1}
          className="inp flex-1 resize-none"
          placeholder="Ask anything about your studies… (Enter to send)"
          style={{ minHeight: 44, maxHeight: 120 }}
        />
        <button
          onClick={() => send()}
          disabled={loading || !input.trim()}
          className="btn btn-primary px-5 flex-shrink-0"
          style={{ minWidth: 80 }}
        >
          {loading ? <Spinner size="sm" /> : '↑ Send'}
        </button>
      </div>
      <p className="text-xs text-slate-600 mt-2 text-center">
        Powered by GPT-4 · Requires OpenAI API key in backend .env
      </p>
    </div>
  );
}
