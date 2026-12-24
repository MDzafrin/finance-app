import { useEffect, useState } from 'react'
import { useFinance } from '../context/FinanceContext'
import { formatRupiah } from '../lib/format'

export default function AdjustBalanceModal({ open, onClose, account }) {
  const { accountBalances, adjustAccountBalance } = useFinance()
  const [targetBalance, setTargetBalance] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)

  const current = account ? accountBalances[account.id] || 0 : 0

  useEffect(() => {
    setTargetBalance(account ? String(current) : '')
    setError('')
    setDone(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account, open])

  if (!open || !account) return null

  const delta = targetBalance !== '' ? Number(targetBalance) - current : 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const result = await adjustAccountBalance(account.id, Number(targetBalance))
      setDone(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-6">
      <div className="rounded-2xl p-6 w-full max-w-sm bg-[var(--bg-elevated)] border border-[var(--surface-border)] shadow-2xl max-h-[85vh] overflow-y-auto">
        <h3 className="font-display text-lg text-[var(--ink)] mb-2">Sesuaikan Saldo</h3>
        <p className="text-sm text-[var(--ink-muted)] mb-4">
          Untuk akun <span className="text-[var(--ink)]">{account.name}</span>. Masukkan saldo yang SEHARUSNYA
          benar sekarang — selisihnya akan dicatat otomatis sebagai satu transaksi penyesuaian, transaksi lama
          tidak akan diubah.
        </p>

        {done ? (
          <div className="rounded-lg bg-[var(--sage)]/10 border border-[var(--sage)]/30 p-4 text-sm mb-4">
            {done.adjusted ? (
              <>
                <p className="text-[var(--sage)] font-medium mb-1">Penyesuaian berhasil ✓</p>
                <p className="text-[var(--ink-muted)]">
                  Transaksi {done.delta > 0 ? 'pemasukan' : 'pengeluaran'} sebesar{' '}
                  <span className="font-mono">{formatRupiah(Math.abs(done.delta))}</span> ditambahkan untuk
                  menutup selisihnya.
                </p>
              </>
            ) : (
              <p className="text-[var(--ink-muted)]">Saldo sudah sesuai, tidak ada penyesuaian yang diperlukan.</p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <p className="text-xs text-[var(--ink-muted)] mb-1.5">Saldo saat ini (dihitung sistem)</p>
              <p className="font-mono text-sm text-[var(--ink-faint)]">{formatRupiah(current)}</p>
            </div>

            <div>
              <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Saldo yang benar (Rp)</label>
              <input
                type="number"
                value={targetBalance}
                onChange={(e) => setTargetBalance(e.target.value)}
                className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition font-mono"
                autoFocus
              />
            </div>

            {targetBalance !== '' && Math.abs(delta) >= 1 && (
              <p className={`text-xs ${delta > 0 ? 'text-[var(--sage)]' : 'text-[var(--terracotta)]'}`}>
                Akan dicatat sebagai {delta > 0 ? 'pemasukan' : 'pengeluaran'} penyesuaian sebesar{' '}
                {formatRupiah(Math.abs(delta))}.
              </p>
            )}

            {error && <p className="text-[var(--terracotta)] text-xs">{error}</p>}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-lg text-sm text-[var(--ink-muted)] border border-[var(--surface-border)] hover:bg-white/5 transition"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={busy}
                className="flex-1 py-2.5 rounded-lg text-sm bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition disabled:opacity-50"
              >
                {busy ? 'Memproses…' : 'Sesuaikan'}
              </button>
            </div>
          </form>
        )}

        {done && (
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-lg text-sm text-[var(--ink-muted)] border border-[var(--surface-border)] hover:bg-white/5 transition"
          >
            Tutup
          </button>
        )}
      </div>
    </div>
  )
}
