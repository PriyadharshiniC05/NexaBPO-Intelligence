import { useState, useEffect } from 'react'
import { aiAPI } from '../utils/api'
import { AlertTriangle, CheckCircle, RefreshCw, TrendingUp } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine
} from 'recharts'
import clsx from 'clsx'
import toast from 'react-hot-toast'

const SEVERITY_STYLES = {
  critical: { bg: 'bg-red-500/6',    border: 'border-red-500/20',    badge: 'badge-critical', icon: '🔴' },
  warning:  { bg: 'bg-yellow-400/6', border: 'border-yellow-400/20', badge: 'badge-warning',  icon: '⚠️' },
  info:     { bg: 'bg-accent/6',     border: 'border-accent/20',     badge: 'badge-info',     icon: '🔵' },
}

const ALERT_LABELS = {
  workload_spike:       'Workload Spike',
  agent_underperformance: 'Agent Under-performance',
  resolution_delay:     'Resolution Delay',
  queue_buildup:        'Queue Buildup',
  csat_drop:           'CSAT Drop',
  high_abandonment:    'High Abandonment Rate',
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface border border-border rounded-xl px-3 py-2 text-xs font-mono shadow-xl">
      <p className="text-muted mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {p.value}{p.dataKey === 'load_percentage' ? '%' : ''}</p>
      ))}
    </div>
  )
}

export default function AnomaliesPage() {
  const [anomalies, setAnomalies] = useState([])
  const [forecast, setForecast]   = useState(null)
  const [loading, setLoading]     = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([aiAPI.anomalies(), aiAPI.forecast()])
      .then(([a, f]) => {
        setAnomalies(a.data)
        setForecast(f.data)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      const res = await aiAPI.anomalies()
      setAnomalies(res.data)
      toast.success('Anomaly scan complete')
    } finally {
      setRefreshing(false)
    }
  }

  const handleResolve = async (id) => {
    try {
      await aiAPI.resolveAnomaly(id)
      setAnomalies(p => p.filter(a => a.id !== id))
      toast.success('Alert resolved')
    } catch {
      toast.error('Failed to resolve')
    }
  }

  const critical = anomalies.filter(a => a.severity === 'critical')
  const warning  = anomalies.filter(a => a.severity === 'warning')
  const info     = anomalies.filter(a => a.severity === 'info')

  const forecastData = forecast?.forecast || []
  const RISK_COLORS = { critical: '#ff4757', high: '#ff6b35', medium: '#ffc107', low: '#00c896' }

  return (
    <div className="space-y-7 fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold flex items-center gap-2">
            <AlertTriangle size={22} className="text-yellow-400" /> AI Anomaly Detection
          </h2>
          <p className="text-[11px] font-mono text-muted mt-1">// REAL-TIME INTELLIGENT MONITORING + FORECAST</p>
        </div>
        <button onClick={handleRefresh} disabled={refreshing}
          className="flex items-center gap-2 btn-ghost disabled:opacity-50">
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Scanning...' : 'Refresh Scan'}
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Critical', count: critical.length, color: '#ff4757', bg: 'rgba(255,71,87,0.1)', icon: '🔴' },
          { label: 'Warnings', count: warning.length,  color: '#ffc107', bg: 'rgba(255,193,7,0.1)',  icon: '⚠️' },
          { label: 'Info',     count: info.length,     color: '#00e5ff', bg: 'rgba(0,229,255,0.1)',  icon: '🔵' },
        ].map(s => (
          <div key={s.label} className="card card-hover text-center">
            <p className="text-3xl mb-1">{s.icon}</p>
            <p className="font-display text-3xl font-extrabold" style={{ color: s.color }}>{s.count}</p>
            <p className="text-xs font-mono text-muted uppercase tracking-widest mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Alerts List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-surface rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : anomalies.length === 0 ? (
        <div className="card text-center py-16">
          <CheckCircle size={40} className="text-neon mx-auto mb-4" />
          <p className="font-display font-bold text-lg">All Clear!</p>
          <p className="text-sm text-muted mt-1">No anomalies detected. System is operating normally.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {anomalies.map(alert => {
            const style = SEVERITY_STYLES[alert.severity] || SEVERITY_STYLES.info
            return (
              <div key={alert.id} className={clsx('rounded-2xl border p-5 transition-all', style.bg, style.border)}>
                <div className="flex items-start gap-4">
                  <span className="text-2xl mt-0.5">{style.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                      <span className={clsx('badge', style.badge)}>{alert.severity}</span>
                      <p className="font-display font-bold text-sm">
                        {ALERT_LABELS[alert.type] || alert.type}
                      </p>
                      <span className="text-[10px] font-mono text-muted ml-auto">
                        {alert.detected_at ? new Date(alert.detected_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                    <p className="text-xs text-white/75 leading-relaxed">{alert.description}</p>
                  </div>
                  <button onClick={() => handleResolve(alert.id)}
                    className="flex items-center gap-1.5 text-[11px] font-mono text-neon border border-neon/30 px-3 py-1.5 rounded-lg hover:bg-neon/10 transition-all flex-shrink-0">
                    <CheckCircle size={12} /> Resolve
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Workload Forecast */}
      {forecastData.length > 0 && (
        <div className="card">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={16} className="text-accent" />
            <p className="font-display font-bold">7-Day Workload Forecast</p>
          </div>
          <p className="text-[11px] font-mono text-muted mb-5">// PREDICTIVE ANALYTICS — ML MODEL</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={forecastData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2f4a" />
              <XAxis dataKey="day_label" tick={{ fill: '#5a7090', fontSize: 11, fontFamily: 'Space Mono' }} />
              <YAxis tick={{ fill: '#5a7090', fontSize: 11, fontFamily: 'Space Mono' }} unit="%" domain={[0, 120]} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={80} stroke="#ff6b35" strokeDasharray="4 4" label={{ value: 'High', fill: '#ff6b35', fontSize: 10, fontFamily: 'Space Mono' }} />
              <Bar dataKey="load_percentage" name="Load %" radius={[6, 6, 0, 0]}>
                {forecastData.map((entry, i) => (
                  <rect key={i} fill={RISK_COLORS[entry.risk_level] || '#00c896'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Forecast detail table */}
          <div className="mt-4 grid grid-cols-7 gap-2">
            {forecastData.map(f => (
              <div key={f.date} className="text-center p-2 bg-surface2 border border-border rounded-xl">
                <p className="text-[11px] font-mono text-muted">{f.day_label}</p>
                <p className="font-display font-bold text-sm mt-1" style={{ color: RISK_COLORS[f.risk_level] }}>
                  {f.load_percentage}%
                </p>
                <p className="text-[10px] text-muted">{f.predicted_calls} calls</p>
                <span className={clsx('badge mt-1 text-[9px]',
                  f.risk_level === 'critical' ? 'badge-critical' :
                  f.risk_level === 'high' ? 'badge-high' :
                  f.risk_level === 'medium' ? 'badge-medium' : 'badge-low'
                )}>{f.risk_level}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
