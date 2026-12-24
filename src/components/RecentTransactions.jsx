import { Link } from 'react-router-dom'
import { formatRupiah, formatDate } from '../lib/format'

export default function RecentTransactions({ transactions, categories, accounts }) {
  const recent = transactions.slice(0, 6)
  const catName = (id) => categories.find((c) => c.id === id)?.name || '—'
  const accName = (id) => accounts.find((a) => a.id === id)?.name || '—'

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[11px] uppercase tracking-widest text-[var(--ink-faint)]">Transaksi Terbaru</p>
        <Link to="/transactions" className="text-xs text-[var(--gold-soft)] hover:opacity-80 transition">
          Lihat semua →
        </Link>
      </div>

      {recent.length === 0 ? (
        <div className="py-10 text-center text-[var(--ink-faint)] text-sm">
          Belum ada transaksi. Mulai catat di halaman Transaksi.
        </div>
      ) : (
        <ul className="divide-y divide-[var(--surface-border)]">
          {recent.map((tx) => (
            <li key={tx.id} className="py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-[var(--ink)] truncate">{tx.note || catName(tx.category_id)}</p>
                <p className="text-xs text-[var(--ink-faint)] mt-0.5">
                  {formatDate(tx.date)} · {catName(tx.category_id)} · {accName(tx.account_id)}
                </p>
              </div>
              <p
                className={`font-mono text-sm shrink-0 ${
                  tx.type === 'income' ? 'text-[var(--sage)]' : 'text-[var(--terracotta)]'
                }`}
              >
                {tx.type === 'income' ? '+' : '−'}
                {formatRupiah(tx.amount)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
