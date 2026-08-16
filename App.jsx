import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './hooks/useAuth'
import Layout from './components/Layout/Layout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import AgentsPage from './pages/AgentsPage'
import TicketsPage from './pages/TicketsPage'
import AnalyticsPage from './pages/AnalyticsPage'
import ChatbotPage from './pages/ChatbotPage'
import AnomaliesPage from './pages/AnomaliesPage'

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#0d1424',
            color: '#e8f0fe',
            border: '1px solid #1e2f4a',
            borderRadius: '12px',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '13px',
          },
        }}
      />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"  element={<DashboardPage />} />
          <Route path="agents"     element={<AgentsPage />} />
          <Route path="tickets"    element={<TicketsPage />} />
          <Route path="analytics"  element={<AnalyticsPage />} />
          <Route path="chatbot"    element={<ChatbotPage />} />
          <Route path="anomalies"  element={<AnomaliesPage />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}
