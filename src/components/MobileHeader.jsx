import { useTheme } from '../context/ThemeContext'

export default function MobileHeader({ onMenuClick }) {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="md:hidden sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 glass border-b border-[var(--surface-border)]">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="text-[var(--ink)] p-1.5 -ml-1.5 rounded-lg hover:bg-white/5 transition"
          aria-label="Buka menu"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
            <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
          </svg>
        </button>
        <h1 className="font-display text-lg text-[var(--ink)] tracking-tight">Wealthline</h1>
      </div>

      <button
        onClick={toggleTheme}
        className="text-[var(--ink-muted)] p-1.5 rounded-lg hover:bg-white/5 hover:text-[var(--ink)] transition"
        aria-label="Ganti tema"
      >
        {theme === 'dark' ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5">
            <circle cx="12" cy="12" r="4" />
            <path
              d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5">
            <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" strokeLinejoin="round" />
          </svg>
        )}
      </button>
    </header>
  )
}
