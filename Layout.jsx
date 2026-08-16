import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import {
  LayoutDashboard, Users, Ticket, BarChart2,
  MessageSquare, AlertTriangle, LogOut, Zap
} from 'lucide-react'
import clsx from 'clsx'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/agents',    icon: Users,           label: 'Agents' },
  { to: '/tickets',   icon: Ticket,          label: 'Tickets' },
  { to: '/analytics', icon: BarChart2,       label: 'Analytics' },
  { to: '/chatbot',   icon: MessageSquare,   label: 'AI Chatbot' },
  { to: '/anomalies', icon: AlertTriangle,   label: 'Anomalies' },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="flex min-h-screen relative z-10">
      {/* SIDEBAR */}
      <aside className="fixed left-0 top-0 h-screen w-[68px] bg-surface border-r border-border flex flex-col items-center py-5 gap-2 z-50">
        {/* Logo */}
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-accent2 flex items-center justify-center mb-4 glow-accent">
          <Zap size={18} className="text-black" fill="black" />
        </div>

        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            title={label}
            className={({ isActive }) =>
              clsx(
                'w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 relative group',
                isActive
                  ? 'bg-accent/10 text-accent shadow-[0_0_16px_rgba(0,229,255,0.15)] before:absolute before:left-[-14px] before:w-[3px] before:h-6 before:bg-accent before:rounded-r-full'
                  : 'text-muted hover:bg-accent/5 hover:text-accent'
              )
            }
          >
            <Icon size={18} />
            {/* Tooltip */}
            <span className="absolute left-14 bg-surface border border-border text-xs px-2 py-1 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 font-mono">
              {label}
            </span>
          </NavLink>
        ))}

        <button
          onClick={handleLogout}
          title="Logout"
          className="w-11 h-11 rounded-xl flex items-center justify-center text-muted hover:text-red-400 hover:bg-red-400/10 transition-all duration-200 mt-auto"
        >
          <LogOut size={18} />
        </button>
      </aside>

      {/* MAIN */}
      <div className="ml-[68px] flex-1 flex flex-col min-h-screen">
        {/* TOPBAR */}
        <header className="sticky top-0 z-40 flex items-center justify-between px-8 py-4 bg-bg/80 backdrop-blur border-b border-border">
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight">
              Nexa<span className="text-accent">BPO</span>
            </h1>
            <p className="text-[11px] font-mono text-muted mt-0.5">
              // INTELLIGENT OPERATIONS PLATFORM
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-neon/10 border border-neon/30 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-neon pulse-dot" />
              <span className="text-[11px] font-mono text-neon">LIVE</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ background: user?.avatar_color || '#00e5ff', color: '#000' }}
              >
                {user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-medium leading-none">{user?.name}</p>
                <p className="text-[10px] font-mono text-muted mt-0.5 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 p-8 fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
