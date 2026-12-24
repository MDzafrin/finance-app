import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFinance } from '../context/FinanceContext'
import { formatRupiah } from '../lib/format'

export default function FixedExpenseChecklist({ fixedExpenses }) {
  const { toggleFixedExpensePaid } = useFinance()
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  const active = fixedExpenses.filter((f) => f.is_active !== false)
  const currentPeriod = new Date().toISOString().slice(0, 7)

  if (active.length === 0) return null

  const isPaid = (item) => item.last_paid_period === currentPeriod
  const paidCount = active.filter(isPaid).length
  const totalPaid = active.filter(isPaid).reduce((a, f) => a + Number(f.amount), 0)
  const totalAll = active.reduce((a, f) => a + Number(f.amount), 0)

  const handleToggle = async (item) => {
    setError('')
    setBusyId(item.id)
    try {
      await toggleFixedExpensePaid(item)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center justify-between mb-1">
        <p className="text-[11px] uppercase tracking-widest text-[var(--ink-faint)]">
          Pengeluaran Tetap Bulan Ini
        </p>
        <Link to="/budget" className="text-xs text-[var(--gold-soft)] hover:opacity-80 transition">
          Kelola →
        </Link>
      </div>
      <p className="text-xs text-[var(--ink-muted)] mb-4">
        {paidCount}/{active.length} sudah dibayar · {formatRupiah(totalPaid)} dari {formatRupiah(totalAll)}
      </p>

      {error && <p className="text-[var(--terracotta)] text-xs mb-3">{error}</p>}

      <ul className="space-y-2.5">
        {active.map((item) => {
          const paid = isPaid(item)
          return (
            <li key={item.id} className="flex items-center gap-3">
              <button
                onClick={() => handleToggle(item)}
                disabled={busyId === item.id}
                aria-label={paid ? 'Batalkan tandai sudah bayar' : 'Tandai sudah bayar'}
                className={`w-5 h-5 rounded-md border shrink-0 flex items-center justify-center transition ${
                  paid
                    ? 'bg-[var(--sage)] border-[var(--sage)] text-black'
                    : 'border-[var(--surface-border)] hover:border-[var(--gold)]'
                } ${busyId === item.id ? 'opacity-50' : ''}`}
              >
                {paid && '✓'}
              </button>
              <span
                className={`flex-1 min-w-0 text-sm truncate ${
                  paid ? 'text-[var(--ink-faint)] line-through' : 'text-[var(--ink)]'
                }`}
              >
                {item.name}
              </span>
              <span className="font-mono text-sm text-[var(--ink-muted)] shrink-0">
                {formatRupiah(item.amount)}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
