import { useState, useEffect } from 'react'
import { analyticsAPI } from '../utils/api'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

const COLORS = ['#00c896', '#00e5ff', '#ffc107', '#ff4757']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface border border-border rounded-xl px-3 py-2 text-xs font-mono shadow-xl">
      <p className="text-muted mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</p>
      ))}
    </div>
  )
}

export default function AnalyticsPage() {
  const [productivity, setProductivity] = useState([])
  const [satisfaction, setSatisfaction] = useState(null)
  const [leaderboard, setLeaderboard]   = useState([])
  const [ticketSummary, setTicketSummary] = useState(null)
  const [days, setDays] = useState(7)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      analyticsAPI.productivity(days),
      analyticsAPI.satisfaction(),
      analyticsAPI.leaderboard(),
      analyticsAPI.ticketSummary(),
    ]).then(([prod, sat, lb, ts]) => {
      setProductivity(prod.data)
      setSatisfaction(sat.data)
      setLeaderboard(lb.data)
      setTicketSummary(ts.data)
    }).finally(() => setLoading(false))
  }, [days])

  const distData = satisfaction ? [
    { name: 'Excellent (5★)', value: satisfaction.distribution[5] || 0 },
    { name: 'Good (4★)',      value: satisfaction.distribution[4] || 0 },
    { name: 'Fair (3★)',      value: satisfaction.distribution[3] || 0 },
    { name: 'Poor (1-2★)',    value: (satisfaction.distribution[2] || 0) + (satisfaction.distribution[1] || 0) },
  ] : []

  return (
    <div className="space-y-7 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold">Analytics</h2>
          <p className="text-[11px] font-mono text-muted mt-1">// PRODUCTIVITY & SATISFACTION INSIGHTS</p>
        </div>
        <div className="flex gap-1">
          {[7, 14, 30].map(d => (
            <button key={d} onClick={() => setDays(d)}
              className={`text-[11px] font-mono px-3 py-1 rounded-lg border transition-all ${days === d ? 'border-accent text-accent bg-accent/10' : 'border-border text-muted hover:border-accent hover:text-accent'}`}>
              {d}D
            </button>
          ))}
        </div>
      </div>

      {/* Productivity + Satisfaction */}
      <div className="grid grid-cols-3 gap-5">
        <div className="card col-span-2">
          <p className="font-display font-bold mb-1">Calls & Quality Score</p>
          <p className="text-[11px] font-mono text-muted mb-4">// {days}-DAY TREND</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={productivity}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00e5ff" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#00e5ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7b5ea7" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#7b5ea7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2f4a" />
              <XAxis dataKey="label" tick={{ fill: '#5a7090', fontSize: 10, fontFamily: 'Space Mono' }} />
              <YAxis tick={{ fill: '#5a7090', fontSize: 10, fontFamily: 'Space Mono' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'Space Mono' }} />
              <Area type="monotone" dataKey="calls" name="Calls" stroke="#00e5ff" strokeWidth={2} fill="url(#g1)" />
              <Area type="monotone" dataKey="quality_score" name="Quality %" stroke="#7b5ea7" strokeWidth={2} fill="url(#g2)" strokeDasharray="5 3" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* CSAT Donut */}
        <div className="card flex flex-col items-center">
          <p className="font-display font-bold mb-1 self-start">Client Satisfaction</p>
          <p className="text-[11px] font-mono text-muted mb-4 self-start">// CSAT BREAKDOWN</p>
          <div className="text-center mb-3">
            <p className="font-display text-4xl font-extrabold text-neon">{satisfaction?.average ?? '—'}</p>
            <p className="text-xs font-mono text-muted">/ 5.0 avg · {satisfaction?.total_responses ?? 0} responses</p>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={distData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                {distData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="w-full space-y-1.5 mt-2">
            {distData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS[i] }} />
                <span className="flex-1 text-muted">{d.name}</span>
                <span className="font-mono" style={{ color: COLORS[i] }}>{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ticket Summary */}
      {ticketSummary && (
        <div className="grid grid-cols-2 gap-5">
          <div className="card">
            <p className="font-display font-bold mb-1">Tickets by Category</p>
            <p className="text-[11px] font-mono text-muted mb-4">// DISTRIBUTION</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={ticketSummary.by_category} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2f4a" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#5a7090', fontSize: 10, fontFamily: 'Space Mono' }} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#5a7090', fontSize: 10, fontFamily: 'Space Mono' }} width={70} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Tickets" fill="#7b5ea7" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Agent Leaderboard */}
          <div className="card">
            <p className="font-display font-bold mb-1">Agent Leaderboard</p>
            <p className="text-[11px] font-mono text-muted mb-4">// RANKED BY QUALITY SCORE</p>
            <div className="space-y-2">
              {leaderboard.slice(0, 6).map((a, i) => (
                <div key={a.agent_id} className="flex items-center gap-3 p-2.5 bg-surface2 rounded-xl border border-border">
                  <span className="font-display font-bold text-sm w-5 text-muted text-center">{i + 1}</span>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ background: `${a.avatar_color}22`, color: a.avatar_color }}>
                    {a.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-medium">{a.name}</p>
                    <div className="h-1 bg-border rounded-full overflow-hidden mt-1">
                      <div className="h-full bg-accent rounded-full" style={{ width: `${a.avg_quality}%` }} />
                    </div>
                  </div>
                  <span className="text-xs font-mono text-accent">{a.avg_quality}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
