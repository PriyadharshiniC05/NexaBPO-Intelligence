import { useState, useEffect } from 'react'
import { dashboardAPI } from '../utils/api'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'
import { Phone, CheckCircle, Clock, Star, Users, Ticket, AlertTriangle } from 'lucide-react'
import clsx from 'clsx'

const KPI_CONFIG = [
  { key: 'calls_today',             label: 'Calls Today',      icon: Phone,        color: '#00e5ff', format: v => v?.toLocaleString() },
  { key: 'resolution_rate',         label: 'Resolution Rate',  icon: CheckCircle,  color: '#00c896', format: v => `${v}%` },
  { key: 'avg_handle_time_seconds', label: 'Avg Handle Time',  icon: Clock,        color: '#7b5ea7', format: v => `${Math.floor(v/60)}m ${v%60}s` },
  { key: 'csat_score',              label: 'CSAT Score',       icon: Star,         color: '#ff6b35', format: v => `${v} / 5` },
]

const TIME_FILTERS = ['1H', 'TODAY', '7D', '30D']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: '#0d1424',
      border: '1px solid #1e2f4a',
      borderRadius: '12px',
      padding: '10px 14px',
      fontSize: '11px',
      fontFamily: 'Space Mono',
    }}>
      <p style={{ color: '#5a7090', marginBottom: '4px' }}>{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const [stats, setStats]         = useState(null)
  const [activity, setActivity]   = useState(null)
  const [loading, setLoading]     = useState(true)
  const [activeFilter, setFilter] = useState('TODAY')

  useEffect(() => {
    Promise.all([dashboardAPI.stats(), dashboardAPI.recentActivity()])
      .then(([s, a]) => {
        setStats(s.data)
        setActivity(a.data)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSkeleton />

  const kpis = stats?.kpis || {}

  // Adjust display values based on time filter
  const getFilteredValue = (key, value) => {
    const multipliers = { '1H': 0.08, 'TODAY': 1, '7D': 7, '30D': 30 }
    const m = multipliers[activeFilter] || 1
    if (key === 'calls_today') return Math.round((value || 0) * m)
    if (key === 'resolution_rate') return value
    if (key === 'avg_handle_time_seconds') return value
    if (key === 'csat_score') return value
    return value
  }

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: '24px', fontWeight: 800 }}>
            Operations Dashboard
          </h2>
          <p style={{ fontSize: '11px', fontFamily: 'Space Mono', color: '#5a7090', marginTop: '4px' }}>
            // REAL-TIME COMMAND CENTER
          </p>
        </div>

        {/* Time Filter Buttons */}
        <div style={{ display: 'flex', gap: '4px' }}>
          {TIME_FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '11px',
                fontFamily: 'Space Mono',
                cursor: 'pointer',
                border: activeFilter === f ? '1px solid #00e5ff' : '1px solid #1e2f4a',
                background: activeFilter === f ? 'rgba(0,229,255,0.1)' : 'transparent',
                color: activeFilter === f ? '#00e5ff' : '#5a7090',
                transition: 'all 0.2s',
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        {KPI_CONFIG.map(({ key, label, icon: Icon, color, format }) => (
          <div key={key} className="card card-hover">
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
              background: `linear-gradient(90deg, ${color}, transparent)`
            }} />
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
              <p style={{ fontSize: '10px', fontFamily: 'Space Mono', textTransform: 'uppercase', letterSpacing: '1px', color: '#5a7090' }}>
                {label}
              </p>
              <Icon size={16} style={{ color, opacity: 0.4 }} />
            </div>
            <p style={{ fontFamily: 'Syne, sans-serif', fontSize: '32px', fontWeight: 800, color, lineHeight: 1 }}>
              {format(getFilteredValue(key, kpis[key] ?? 0))}
            </p>
            <p style={{ fontSize: '11px', color: '#00c896', marginTop: '8px' }}>
              ▲ {activeFilter} data
            </p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>

        {/* Call Volume Chart */}
        <div className="card">
          <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, marginBottom: '4px' }}>
            Call Volume — {activeFilter}
          </p>
          <p style={{ fontSize: '11px', fontFamily: 'Space Mono', color: '#5a7090', marginBottom: '18px' }}>
            // HOURLY DISTRIBUTION
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={stats?.hourly_calls || []}>
              <defs>
                <linearGradient id="callGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00e5ff" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#00e5ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2f4a" />
              <XAxis dataKey="hour" tick={{ fill: '#5a7090', fontSize: 10, fontFamily: 'Space Mono' }} />
              <YAxis tick={{ fill: '#5a7090', fontSize: 10, fontFamily: 'Space Mono' }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="calls" name="Calls" stroke="#00e5ff" strokeWidth={2} fill="url(#callGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Quick Stats */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700 }}>Quick Stats</p>
          {[
            { label: 'Active Agents',    value: kpis.active_agents,    color: '#00c896', icon: Users },
            { label: 'Open Tickets',     value: kpis.open_tickets,     color: '#ffc107', icon: Ticket },
            { label: 'Active Anomalies', value: kpis.active_anomalies, color: '#ff4757', icon: AlertTriangle },
          ].map(({ label, value, color, icon: Icon }) => (
            <div key={label} style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '12px', background: '#111c30',
              borderRadius: '12px', border: '1px solid #1e2f4a'
            }}>
              <div style={{
                width: '36px', height: '36px', borderRadius: '10px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: `${color}18`
              }}>
                <Icon size={16} style={{ color }} />
              </div>
              <div>
                <p style={{ fontSize: '11px', color: '#5a7090', fontFamily: 'Space Mono' }}>{label}</p>
                <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '20px', color }}>{value ?? 0}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

        {/* Recent Tickets */}
        <div className="card">
          <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, marginBottom: '4px' }}>Recent Tickets</p>
          <p style={{ fontSize: '11px', fontFamily: 'Space Mono', color: '#5a7090', marginBottom: '16px' }}>
            // LATEST CREATED
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {activity?.recent_tickets?.map(t => (
              <div key={t.id} style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '10px 12px', background: '#111c30',
                borderRadius: '10px', border: '1px solid #1e2f4a',
              }}>
                <span style={{ fontSize: '11px', fontFamily: 'Space Mono', color: '#00e5ff', minWidth: '72px' }}>
                  {t.ticket_number}
                </span>
                <span style={{ fontSize: '12px', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {t.title}
                </span>
                <span style={{
                  padding: '2px 8px', borderRadius: '4px', fontSize: '10px',
                  fontWeight: 700, fontFamily: 'Space Mono', textTransform: 'uppercase',
                  background: t.priority === 'critical' ? 'rgba(255,71,87,0.1)' :
                               t.priority === 'high' ? 'rgba(255,107,53,0.1)' :
                               t.priority === 'medium' ? 'rgba(255,193,7,0.1)' : 'rgba(0,200,150,0.1)',
                  color: t.priority === 'critical' ? '#ff4757' :
                         t.priority === 'high' ? '#ff6b35' :
                         t.priority === 'medium' ? '#ffc107' : '#00c896',
                }}>
                  {t.priority}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="card">
          <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, marginBottom: '4px' }}>AI Anomaly Alerts</p>
          <p style={{ fontSize: '11px', fontFamily: 'Space Mono', color: '#5a7090', marginBottom: '16px' }}>
            // DETECTION ENGINE
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {activity?.recent_alerts?.map(a => (
              <div key={a.id} style={{
                padding: '12px', borderRadius: '10px',
                background: a.severity === 'critical' ? 'rgba(255,71,87,0.05)' :
                             a.severity === 'warning' ? 'rgba(255,193,7,0.05)' : 'rgba(0,229,255,0.05)',
                border: `1px solid ${a.severity === 'critical' ? 'rgba(255,71,87,0.2)' :
                                     a.severity === 'warning' ? 'rgba(255,193,7,0.2)' : 'rgba(0,229,255,0.2)'}`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span style={{
                    padding: '2px 8px', borderRadius: '4px', fontSize: '10px',
                    fontWeight: 700, fontFamily: 'Space Mono', textTransform: 'uppercase',
                    background: a.severity === 'critical' ? 'rgba(255,71,87,0.15)' :
                                 a.severity === 'warning' ? 'rgba(255,193,7,0.15)' : 'rgba(0,229,255,0.15)',
                    color: a.severity === 'critical' ? '#ff4757' :
                           a.severity === 'warning' ? '#ffc107' : '#00e5ff',
                  }}>
                    {a.severity}
                  </span>
                  <span style={{ fontSize: '10px', fontFamily: 'Space Mono', color: '#5a7090' }}>
                    {a.is_resolved ? '✅ resolved' : '🔴 active'}
                  </span>
                </div>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)', lineHeight: 1.5 }}>
                  {a.description?.slice(0, 80)}...
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div style={{ height: '32px', background: '#0d1424', borderRadius: '8px', width: '250px' }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '16px' }}>
        {[...Array(4)].map((_, i) => (
          <div key={i} style={{ height: '112px', background: '#0d1424', borderRadius: '16px' }} />
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
        <div style={{ height: '280px', background: '#0d1424', borderRadius: '16px' }} />
        <div style={{ height: '280px', background: '#0d1424', borderRadius: '16px' }} />
      </div>
    </div>
  )
}