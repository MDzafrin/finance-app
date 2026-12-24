import { Link } from 'react-router-dom'
import { formatRupiah, formatDate } from '../lib/format'

export default function UpcomingDebtsWidget({ upcomingDebts }) {
  if (upcomingDebts.length === 0) return null

  const top = upcomingDebts.slice(0, 4)
  const todayStr = new Date().toDateString()

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[11px] uppercase tracking-widest text-[var(--ink-faint)]">Utang Belum Lunas</p>
        <Link to="/budget" className="text-xs text-[var(--gold-soft)] hover:opacity-80 transition">
          Kelola →
        </Link>
      </div>

      <ul className="space-y-3">
        {top.map((debt) => {
          const overdue = debt.due_date && new Date(debt.due_date) < new Date(todayStr)
          return (
            <li key={debt.id} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-[var(--ink)] truncate">{debt.name}</p>
                <p className={`text-xs mt-0.5 ${overdue ? 'text-[var(--terracotta)]' : 'text-[var(--ink-faint)]'}`}>
                  {debt.due_date ? `Tenggat ${formatDate(debt.due_date)}` : 'Tanpa tenggat'}
                  {overdue && ' · Lewat tenggat'}
                </p>
              </div>
              <p className="font-mono text-sm text-[var(--ink)] shrink-0">{formatRupiah(debt.amount)}</p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
