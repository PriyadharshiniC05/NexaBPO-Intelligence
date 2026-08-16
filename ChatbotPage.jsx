import { useState, useRef, useEffect } from 'react'
import { aiAPI } from '../utils/api'
import { Send, Bot, User, Zap } from 'lucide-react'
import { v4 as uuidv4 } from '../utils/uuid'

const SUGGESTIONS = [
  "What's the status of TK-0001?",
  "How many agents are online?",
  "Show today's CSAT score",
  "What's the workload forecast?",
  "Show open tickets",
]

export default function ChatbotPage() {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      content: "👋 Hello! I'm **NexaBot**, your 24/7 AI support assistant.\n\nI can help you with:\n- 🎫 Ticket status lookups\n- 👥 Agent availability\n- 📊 CSAT & performance scores\n- 📈 Workload forecasts\n\nHow can I assist you today?",
      ts: new Date(),
    }
  ])
  const [input, setInput]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [sessionId]             = useState(() => uuidv4())
  const bottomRef               = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const send = async (text) => {
    const msg = (text || input).trim()
    if (!msg) return
    setInput('')
    setMessages(p => [...p, { role: 'user', content: msg, ts: new Date() }])
    setLoading(true)
    try {
      const res = await aiAPI.chat(msg, sessionId)
      setMessages(p => [...p, { role: 'bot', content: res.data.message, ts: new Date() }])
    } catch {
      setMessages(p => [...p, { role: 'bot', content: '❌ Something went wrong. Please try again.', ts: new Date() }])
    } finally {
      setLoading(false)
    }
  }

  const renderContent = (text) => {
    // Basic markdown: bold, newlines
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-accent">$1</strong>')
      .replace(/\n/g, '<br/>')
  }

  return (
    <div className="fade-in flex flex-col" style={{ height: 'calc(100vh - 120px)' }}>
      <div className="mb-5">
        <h2 className="font-display text-2xl font-bold flex items-center gap-2">
          <Bot size={22} className="text-accent" /> AI Support Chatbot
        </h2>
        <p className="text-[11px] font-mono text-muted mt-1">// 24/7 INTELLIGENT CLIENT QUERY HANDLER</p>
      </div>

      <div className="flex gap-5 flex-1 min-h-0">
        {/* Chat Area */}
        <div className="card flex-1 flex flex-col p-0 overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  msg.role === 'bot' ? 'bg-accent/10' : 'bg-accent2/20'
                }`}>
                  {msg.role === 'bot'
                    ? <Bot size={15} className="text-accent" />
                    : <User size={15} className="text-accent2" />
                  }
                </div>
                {/* Bubble */}
                <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'bot'
                    ? 'bg-surface2 border border-border text-white/90'
                    : 'bg-accent2/10 border border-accent2/20 text-white/90'
                }`}>
                  <p dangerouslySetInnerHTML={{ __html: renderContent(msg.content) }} />
                  <p className="text-[10px] font-mono text-muted mt-1">
                    {msg.ts?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Bot size={15} className="text-accent" />
                </div>
                <div className="bg-surface2 border border-border rounded-2xl px-4 py-3 flex gap-1 items-center">
                  {[0,1,2].map(i => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-accent"
                      style={{ animation: `bounce 1.2s infinite ${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="border-t border-border p-4 flex gap-3">
            <input
              className="input flex-1"
              placeholder="Ask about tickets, agents, CSAT, forecast..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
              disabled={loading}
            />
            <button
              onClick={() => send()}
              disabled={!input.trim() || loading}
              className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center text-black hover:shadow-lg hover:shadow-accent/20 transition-all disabled:opacity-40 flex-shrink-0"
            >
              <Send size={15} />
            </button>
          </div>
        </div>

        {/* Suggestions Panel */}
        <div className="w-64 flex flex-col gap-4 flex-shrink-0">
          <div className="card flex-shrink-0">
            <div className="flex items-center gap-2 mb-3">
              <Zap size={13} className="text-accent" />
              <p className="text-xs font-mono uppercase tracking-widest text-muted">Quick Queries</p>
            </div>
            <div className="space-y-2">
              {SUGGESTIONS.map(s => (
                <button key={s} onClick={() => send(s)}
                  className="w-full text-left text-xs p-2.5 bg-surface2 border border-border rounded-xl hover:border-accent/40 hover:text-accent transition-all leading-relaxed">
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Bot capabilities */}
          <div className="card flex-shrink-0">
            <p className="text-xs font-mono uppercase tracking-widest text-muted mb-3">Capabilities</p>
            <div className="space-y-2 text-xs text-muted">
              {[
                ['🎫', 'Ticket status & details'],
                ['👥', 'Agent availability'],
                ['⭐', 'CSAT & ratings'],
                ['📈', 'Workload forecast'],
                ['🆕', 'Create ticket guide'],
                ['🚨', 'Escalation routing'],
              ].map(([icon, label]) => (
                <div key={label} className="flex items-center gap-2">
                  <span>{icon}</span><span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%,80%,100% { transform: translateY(0); }
          40% { transform: translateY(-4px); }
        }
      `}</style>
    </div>
  )
}
