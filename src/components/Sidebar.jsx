import { NavLink } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useTheme } from '../context/ThemeContext'

const navItems = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon },
  { to: '/transactions', label: 'Transaksi', icon: TransactionIcon },
  { to: '/projects', label: 'Project', icon: ProjectIcon },
  { to: '/budget', label: 'Anggaran', icon: RecurringIcon },
  { to: '/data', label: 'Data & Excel', icon: DataIcon },
]

export default function Sidebar({ email, open, onClose }) {
  const { theme, toggleTheme } = useTheme()

  return (
    <>
      {/* Backdrop, mobile only */}
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
        />
      )}

      <aside
        className={`w-64 md:w-60 shrink-0 h-screen fixed md:sticky top-0 flex flex-col glass border-r border-[var(--surface-border)] z-50 transition-transform duration-300 ${
          open ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        <div className="px-6 py-6 flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl text-[var(--ink)] tracking-tight">Wealthline</h1>
            <p className="text-[10px] uppercase tracking-widest text-[var(--ink-faint)] mt-1">
              Financial Command Center
            </p>
          </div>
          <button
            onClick={onClose}
            className="md:hidden text-[var(--ink-muted)] hover:text-[var(--ink)] transition p-1 -mr-1"
            aria-label="Tutup menu"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${
                  isActive
                    ? 'bg-[var(--gold)]/12 text-[var(--gold-soft)] font-medium'
                    : 'text-[var(--ink-muted)] hover:bg-white/5 hover:text-[var(--ink)]'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-[var(--surface-border)]">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-[var(--ink-muted)] hover:bg-white/5 hover:text-[var(--ink)] transition mb-3"
          >
            <span className="flex items-center gap-2">
              {theme === 'dark' ? <MoonIcon className="w-4 h-4" /> : <SunIcon className="w-4 h-4" />}
              {theme === 'dark' ? 'Mode Gelap' : 'Mode Terang'}
            </span>
            <span
              className={`relative w-9 h-5 rounded-full transition-colors ${
                theme === 'dark' ? 'bg-white/10' : 'bg-[var(--gold)]/30'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-[var(--gold)] transition-transform ${
                  theme === 'dark' ? 'translate-x-0' : 'translate-x-4'
                }`}
              />
            </span>
          </button>
          <p className="text-xs text-[var(--ink-muted)] truncate mb-2">{email}</p>
          <button
            onClick={() => supabase.auth.signOut()}
            className="text-xs text-[var(--terracotta)] hover:opacity-80 transition"
          >
            Keluar
          </button>
        </div>
      </aside>
    </>
  )
}

function CloseIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  )
}

function SunIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <circle cx="12" cy="12" r="4" />
      <path
        d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function MoonIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" strokeLinejoin="round" />
    </svg>
  )
}

function DashboardIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  )
}

function TransactionIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <path d="M7 7h13M7 7l3-3M7 7l3 3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17 17H4M17 17l-3-3M17 17l-3 3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ProjectIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z" strokeLinejoin="round" />
    </svg>
  )
}

function DataIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <path d="M4 4h16v4H4zM4 10h16v4H4zM4 16h16v4H4z" strokeLinejoin="round" />
      <path d="M8 4v16M14 4v16" strokeLinecap="round" />
    </svg>
  )
}

function RecurringIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <path
        d="M17.5 4.5A8 8 0 004.9 9.5M6.5 19.5A8 8 0 0019.1 14.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M17 3v3.5h-3.5M7 21v-3.5h3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
