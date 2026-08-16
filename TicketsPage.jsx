import { useState, useEffect } from 'react'
import { ticketsAPI, aiAPI } from '../utils/api'
import { Plus, Search, Zap, Filter } from 'lucide-react'
import clsx from 'clsx'
import toast from 'react-hot-toast'

const STATUSES   = ['', 'open', 'in_progress', 'resolved', 'closed']
const PRIORITIES = ['', 'critical', 'high', 'medium', 'low']

export default function TicketsPage() {
  const [data, setData]       = useState({ tickets: [], total: 0 })
  const [search, setSearch]   = useState('')
  const [status, setStatus]   = useState('')
  const [priority, setPriority] = useState('')
  const [loading, setLoading] = useState(true)
  const [routing, setRouting] = useState(false)
  const [showModal, setShowModal] = useState(false)

  const load = () => {
    setLoading(true)
    ticketsAPI.list({ status: status || undefined, priority: priority || undefined })
      .then(r => setData(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [status, priority])

  const handleRouteAll = async () => {
    setRouting(true)
    try {
      const res = await aiAPI.routeAll()
      toast.success(`AI routed ${res.data.routed} tickets!`)
      load()
    } catch {
      toast.error('Routing failed')
    } finally {
      setRouting(false)
    }
  }

  const filtered = data.tickets.filter(t =>
    !search || t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.ticket_number.toLowerCase().includes(search.toLowerCase()) ||
    (t.client_name || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold">Tickets</h2>
          <p className="text-[11px] font-mono text-muted mt-1">// {data.total} TOTAL TICKETS</p>
        </div>
        <div className="flex gap-3">
          <button onClick={handleRouteAll} disabled={routing}
            className="flex items-center gap-2 border border-accent/40 text-accent text-sm px-4 py-2 rounded-lg hover:bg-accent/10 transition-all disabled:opacity-50">
            <Zap size={14} /> {routing ? 'Routing...' : 'AI Route All'}
          </button>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <Plus size={15} /> New Ticket
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-9 w-64" placeholder="Search tickets..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-40" value={status} onChange={e => setStatus(e.target.value)}>
          {STATUSES.map(s => <option key={s} value={s}>{s || 'All Status'}</option>)}
        </select>
        <select className="input w-40" value={priority} onChange={e => setPriority(e.target.value)}>
          {PRIORITIES.map(p => <option key={p} value={p}>{p || 'All Priority'}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Ticket #','Title','Client','Priority','Status','Agent','AI',''].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-[10px] font-mono uppercase tracking-widest text-muted font-normal">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="border-b border-border/50">
                    {[...Array(8)].map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 bg-surface2 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.map(t => (
                <tr key={t.id} className="border-b border-border/50 hover:bg-surface2/50 transition-colors">
                  <td className="px-5 py-4 font-mono text-[11px] text-accent">{t.ticket_number}</td>
                  <td className="px-5 py-4 max-w-[220px]">
                    <p className="truncate text-sm">{t.title}</p>
                    <p className="text-[10px] text-muted truncate">{t.category}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-muted">{t.client_name || '—'}</td>
                  <td className="px-5 py-4"><span className={clsx('badge', `badge-${t.priority}`)}>{t.priority}</span></td>
                  <td className="px-5 py-4"><span className={clsx('badge', `badge-${t.status}`)}>{t.status?.replace('_',' ')}</span></td>
                  <td className="px-5 py-4 text-xs text-muted">{t.agent_name || <span className="text-red-400">Unassigned</span>}</td>
                  <td className="px-5 py-4">
                    {t.ai_routed && (
                      <span title={`AI Confidence: ${(t.ai_confidence * 100).toFixed(0)}%`}
                        className="text-[10px] font-mono text-accent2 bg-accent2/10 border border-accent2/20 px-2 py-0.5 rounded">
                        AI {(t.ai_confidence * 100).toFixed(0)}%
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => aiAPI.routeTicket(t.id).then(() => { toast.success('Routed!'); load() }).catch(() => toast.error('Failed'))}
                      className="text-[11px] font-mono text-muted hover:text-accent transition-colors"
                    >Route →</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <div className="py-12 text-center text-muted text-sm">No tickets found</div>
          )}
        </div>
      </div>

      {showModal && <CreateTicketModal onClose={() => setShowModal(false)} onSuccess={() => { setShowModal(false); load() }} />}
    </div>
  )
}

function CreateTicketModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', category: 'General', client_name: '', client_email: '' })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await ticketsAPI.create(form)
      toast.success('Ticket created!')
      onSuccess()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed')
    } finally {
      setSaving(false)
    }
  }

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm overflow-y-auto py-8">
      <div className="card w-full max-w-lg fade-in relative mx-4">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-accent3 to-transparent" />
        <h3 className="font-display font-bold text-lg mb-1">New Ticket</h3>
        <p className="text-xs text-muted font-mono mb-5">// CREATE SUPPORT TICKET</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input className="input" placeholder="Brief issue description" value={form.title} onChange={e => set('title', e.target.value)} required />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none h-20" placeholder="Detailed description..." value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Priority</label>
              <select className="input" value={form.priority} onChange={e => set('priority', e.target.value)}>
                {['low','medium','high','critical'].map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
                {['Technical','Billing','Account','Complaint','General','Network'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Client Name</label>
              <input className="input" placeholder="Acme Corp" value={form.client_name} onChange={e => set('client_name', e.target.value)} />
            </div>
            <div>
              <label className="label">Client Email</label>
              <input className="input" type="email" placeholder="client@example.com" value={form.client_email} onChange={e => set('client_email', e.target.value)} />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-50">
              {saving ? 'Creating...' : 'Create Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
