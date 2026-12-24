import { Link } from 'react-router-dom'
import { formatRupiah } from '../lib/format'

const typeLabel = { bank: 'Bank', cash: 'Tunai', ewallet: 'E-Wallet' }

export default function AccountBalances({ accounts, accountBalances }) {
  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[11px] uppercase tracking-widest text-[var(--ink-faint)]">Saldo per Akun</p>
        <Link to="/transactions" className="text-xs text-[var(--gold-soft)] hover:opacity-80 transition">
          Kelola akun →
        </Link>
      </div>

      {accounts.length === 0 ? (
        <div className="py-10 text-center text-[var(--ink-faint)] text-sm">
          Belum ada akun. Tambahkan dari halaman Transaksi.
        </div>
      ) : (
        <ul className="divide-y divide-[var(--surface-border)]">
          {accounts.map((acc) => {
            const balance = accountBalances[acc.id] || 0
            return (
              <li key={acc.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-[var(--ink)] truncate">{acc.name}</p>
                  <p className="text-xs text-[var(--ink-faint)] mt-0.5">{typeLabel[acc.type] || acc.type}</p>
                </div>
                <p
                  className={`font-mono text-sm shrink-0 ${
                    balance < 0 ? 'text-[var(--terracotta)]' : 'text-[var(--ink)]'
                  }`}
                >
                  {formatRupiah(balance)}
                </p>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
