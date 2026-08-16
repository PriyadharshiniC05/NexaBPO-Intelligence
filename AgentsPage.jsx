import { useState, useEffect } from 'react'
import { agentsAPI } from '../utils/api'
import { UserPlus, Search, TrendingUp } from 'lucide-react'
import clsx from 'clsx'
import toast from 'react-hot-toast'

const STATUS_COLORS = { online: '#00c896', busy: '#ffc107', break: '#ff6b35', offline: '#5a7090' }

export default function AgentsPage() {
  const [agents, setAgents]   = useState([])
  const [search, setSearch]   = useState('')
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  const load = () => {
    setLoading(true)
    agentsAPI.list().then(r => setAgents(r.data)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = agents.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    (a.department || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold">Agents</h2>
          <p className="text-[11px] font-mono text-muted mt-1">// {agents.length} AGENTS REGISTERED</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <UserPlus size={15} /> Add Agent
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          className="input pl-9"
          placeholder="Search agents..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Agent','Department','Calls','Quality Score','CSAT','Status',''].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-[10px] font-mono uppercase tracking-widest text-muted font-normal">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="border-b border-border/50">
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 bg-surface2 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.map(agent => {
                const p = agent.performance
                const status = p?.status || 'offline'
                return (
                  <tr key={agent.id} className="border-b border-border/50 hover:bg-surface2/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                          style={{ background: `${agent.avatar_color}22`, color: agent.avatar_color }}>
                          {agent.name.split(' ').map(n=>n[0]).join('').slice(0,2)}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{agent.name}</p>
                          <p className="text-[11px] text-muted">{agent.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-muted">{agent.department || '—'}</td>
                    <td className="px-5 py-4 font-mono text-sm">{p?.calls_handled ?? 0}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden max-w-[80px]">
                          <div className="h-full bg-accent rounded-full" style={{ width: `${p?.quality_score ?? 0}%` }} />
                        </div>
                        <span className="text-xs font-mono text-accent">{p?.quality_score ?? 0}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm font-mono" style={{ color: (p?.csat_score??0)>=4 ? '#00c896' : '#ffc107' }}>
                        {p?.csat_score?.toFixed(1) ?? '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[status] }} />
                        <span className="text-xs capitalize" style={{ color: STATUS_COLORS[status] }}>{status}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <button className="text-[11px] font-mono text-muted hover:text-accent transition-colors flex items-center gap-1">
                        <TrendingUp size={12} /> View
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <div className="py-12 text-center text-muted text-sm">No agents found</div>
          )}
        </div>
      </div>

      {showModal && <AddAgentModal onClose={() => setShowModal(false)} onSuccess={() => { setShowModal(false); load() }} />}
    </div>
  )
}

function AddAgentModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '' })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await agentsAPI.create({ ...form, role: 'agent' })
      toast.success('Agent created!')
      onSuccess()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create agent')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="card w-full max-w-md fade-in relative">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-accent to-transparent" />
        <h3 className="font-display font-bold text-lg mb-1">Add New Agent</h3>
        <p className="text-xs text-muted font-mono mb-5">// REGISTER AGENT ACCOUNT</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { key: 'name', label: 'Full Name', type: 'text', placeholder: 'Priya Mehta' },
            { key: 'email', label: 'Email', type: 'email', placeholder: 'priya@nexabpo.com' },
            { key: 'password', label: 'Password', type: 'password', placeholder: '••••••••' },
            { key: 'department', label: 'Department', type: 'text', placeholder: 'Technical' },
          ].map(f => (
            <div key={f.key}>
              <label className="label">{f.label}</label>
              <input className="input" type={f.type} placeholder={f.placeholder}
                value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} required={f.key !== 'department'} />
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-50">
              {saving ? 'Creating...' : 'Create Agent'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
