import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Zap, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [email, setEmail]       = useState('admin@nexabpo.com')
  const [password, setPassword] = useState('admin123')
  const [show, setShow]         = useState(false)
  const { login, loading }      = useAuth()
  const navigate                = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const res = await login(email, password)
    if (res.ok) {
      toast.success('Welcome back!')
      navigate('/dashboard')
    } else {
      toast.error(res.error)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative z-10 p-4">
      <div className="w-full max-w-md fade-in">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-accent2 items-center justify-center mb-4 glow-accent">
            <Zap size={24} className="text-black" fill="black" />
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            Nexa<span className="text-accent">BPO</span>
          </h1>
          <p className="text-sm text-muted mt-2 font-mono">// INTELLIGENT OPERATIONS PLATFORM</p>
        </div>

        {/* Card */}
        <div className="card border-border">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-accent via-accent2 to-transparent" />

          <h2 className="font-display text-lg font-bold mb-1">Sign In</h2>
          <p className="text-xs text-muted mb-6 font-mono">Enter your credentials to access the platform</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
              <input
                className="input"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@nexabpo.com"
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  className="input pr-10"
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-accent"
                >
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-6 pt-5 border-t border-border">
            <p className="text-[11px] font-mono text-muted mb-3">DEMO ACCOUNTS</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Admin', email: 'admin@nexabpo.com', pass: 'admin123' },
                { label: 'Supervisor', email: 'supervisor@nexabpo.com', pass: 'super123' },
                { label: 'Agent', email: 'priya@nexabpo.com', pass: 'agent123' },
              ].map(acc => (
                <button
                  key={acc.label}
                  onClick={() => { setEmail(acc.email); setPassword(acc.pass) }}
                  className="text-[10px] font-mono border border-border rounded-lg px-2 py-1.5 text-muted hover:border-accent hover:text-accent transition-all"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
