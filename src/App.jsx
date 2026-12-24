import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { supabase } from './lib/supabaseClient'
import { FinanceProvider } from './context/FinanceContext'
import Sidebar from './components/Sidebar'
import MobileHeader from './components/MobileHeader'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import DataExcel from './pages/DataExcel'
import Budget from './pages/Budget'
import Login from './pages/Login'
import ReceiptScanFAB from './components/ReceiptScanFAB'
import ReceiptScanModal from './components/ReceiptScanModal'

export default function App() {
  const [session, setSession] = useState(undefined) // undefined = loading, null = signed out
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [scanOpen, setScanOpen] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  if (session === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[var(--ink-muted)] text-sm">
        Memuat…
      </div>
    )
  }

  if (!session) {
    return <Login />
  }

  return (
    <FinanceProvider session={session}>
      <BrowserRouter>
        <div className="flex min-h-screen">
          <Sidebar email={session.user.email} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <div className="flex-1 min-w-0 flex flex-col">
            <MobileHeader onMenuClick={() => setSidebarOpen(true)} />
            <main className="flex-1 min-w-0">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/projects/:id" element={<ProjectDetail />} />
                <Route path="/data" element={<DataExcel />} />
                <Route path="/budget" element={<Budget />} />
              </Routes>
            </main>
          </div>
          <ReceiptScanFAB onClick={() => setScanOpen(true)} />
          <ReceiptScanModal open={scanOpen} onClose={() => setScanOpen(false)} />
        </div>
      </BrowserRouter>
    </FinanceProvider>
  )
}
