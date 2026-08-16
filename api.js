import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 — redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ─── AUTH ──────────────────────────────────────────────────
export const authAPI = {
  login: (email, password) => {
    const form = new URLSearchParams()
    form.append('username', email)
    form.append('password', password)
    return api.post('/auth/login', form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })
  },
  me: () => api.get('/auth/me'),
}

// ─── DASHBOARD ────────────────────────────────────────────
export const dashboardAPI = {
  stats: () => api.get('/dashboard/stats'),
  recentActivity: () => api.get('/dashboard/recent-activity'),
}

// ─── AGENTS ───────────────────────────────────────────────
export const agentsAPI = {
  list: () => api.get('/agents/'),
  get: (id) => api.get(`/agents/${id}`),
  performance: (id, days = 7) => api.get(`/agents/${id}/performance?days=${days}`),
  create: (data) => api.post('/agents/', data),
  update: (id, data) => api.put(`/agents/${id}`, data),
}

// ─── TICKETS ──────────────────────────────────────────────
export const ticketsAPI = {
  list: (params = {}) => api.get('/tickets/', { params }),
  get: (id) => api.get(`/tickets/${id}`),
  create: (data) => api.post('/tickets/', data),
  update: (id, data) => api.put(`/tickets/${id}`, data),
  assign: (id, agentId) => api.post(`/tickets/${id}/assign`, { agent_id: agentId }),
  comments: (id) => api.get(`/tickets/${id}/comments`),
  addComment: (id, content) => api.post(`/tickets/${id}/comments`, { content }),
}

// ─── ANALYTICS ────────────────────────────────────────────
export const analyticsAPI = {
  productivity: (days = 7) => api.get(`/analytics/productivity?days=${days}`),
  satisfaction: () => api.get('/analytics/satisfaction'),
  leaderboard: () => api.get('/analytics/agent-leaderboard'),
  ticketSummary: () => api.get('/analytics/ticket-summary'),
}

// ─── AI ───────────────────────────────────────────────────
export const aiAPI = {
  chat: (message, sessionId) => api.post('/ai/chat', { message, session_id: sessionId }),
  chatHistory: (sessionId) => api.get(`/ai/chat/history/${sessionId}`),
  forecast: () => api.get('/ai/forecast'),
  forecastHourly: () => api.get('/ai/forecast/hourly'),
  anomalies: () => api.get('/ai/anomalies'),
  resolveAnomaly: (id) => api.post(`/ai/anomalies/${id}/resolve`),
  routeTicket: (ticketId) => api.post('/ai/route-ticket', { ticket_id: ticketId }),
  routeAll: () => api.post('/ai/route-all-unassigned'),
}

export default api
