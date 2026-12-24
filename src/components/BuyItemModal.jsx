import { useState, useEffect } from 'react'
import { useFinance } from '../context/FinanceContext'
import { formatRupiah } from '../lib/format'

export default function BuyItemModal({ open, onClose, item }) {
  const { accounts, buyProjectItem } = useFinance()
  const [accountId, setAccountId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setAccountId(accounts[0]?.id || '')
    setError('')
  }, [open, accounts])

  if (!open || !item) return null

  const handleConfirm = async () => {
    if (!accountId) {
      setError('Pilih akun yang digunakan.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await buyProjectItem(item, accountId)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-6">
      <div className="rounded-2xl p-6 w-full max-w-sm bg-[var(--bg-elevated)] border border-[var(--surface-border)] shadow-2xl max-h-[85vh] overflow-y-auto">
        <h3 className="font-display text-lg text-[var(--ink)] mb-2">Tandai Sudah Dibeli</h3>
        <p className="text-sm text-[var(--ink-muted)] mb-4">
          <span className="text-[var(--ink)]">{item.name}</span> seharga{' '}
          <span className="font-mono text-[var(--gold-soft)]">{formatRupiah(item.estimated_price)}</span> akan
          dicatat sebagai pengeluaran dan saldo akun akan otomatis berkurang.
        </p>

        <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Bayar dari akun</label>
        <select
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition mb-4"
        >
          <option value="">— Pilih akun —</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>

        {error && <p className="text-[var(--terracotta)] text-xs mb-3">{error}</p>}

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg text-sm text-[var(--ink-muted)] border border-[var(--surface-border)] hover:bg-white/5 transition"
          >
            Batal
          </button>
          <button
            onClick={handleConfirm}
            disabled={busy}
            className="flex-1 py-2.5 rounded-lg text-sm bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition disabled:opacity-50"
          >
            {busy ? 'Memproses…' : 'Konfirmasi Beli'}
          </button>
        </div>
      </div>
    </div>
  )
}
