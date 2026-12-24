import { useEffect, useState } from 'react'
import { useFinance } from '../context/FinanceContext'

const empty = {
  type: 'expense',
  amount: '',
  date: new Date().toISOString().slice(0, 10),
  category_id: '',
  account_id: '',
  note: '',
}

export default function TransactionModal({ open, onClose, editing }) {
  const { accounts, categories, addTransaction, updateTransaction } = useFinance()
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (editing) {
      setForm({
        type: editing.type,
        amount: editing.amount,
        date: editing.date,
        category_id: editing.category_id || '',
        account_id: editing.account_id || '',
        note: editing.note || '',
      })
    } else {
      setForm({
        ...empty,
        account_id: accounts[0]?.id || '',
      })
    }
    setError('')
  }, [editing, open, accounts])

  if (!open) return null

  const filteredCategories = categories.filter((c) => c.type === form.type)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.account_id) {
      setError('Tambahkan minimal satu akun/rekening terlebih dahulu.')
      return
    }
    if (!form.amount || Number(form.amount) <= 0) {
      setError('Nominal harus lebih besar dari 0.')
      return
    }
    setBusy(true)
    try {
      const payload = {
        type: form.type,
        amount: Number(form.amount),
        date: form.date,
        category_id: form.category_id || null,
        account_id: form.account_id,
        note: form.note || null,
      }
      if (editing) await updateTransaction(editing.id, payload)
      else await addTransaction(payload)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-6">
      <div className="rounded-2xl p-6 w-full max-w-md bg-[var(--bg-elevated)] border border-[var(--surface-border)] shadow-2xl max-h-[85vh] overflow-y-auto">
        <h3 className="font-display text-lg text-[var(--ink)] mb-4">
          {editing ? 'Edit Transaksi' : 'Tambah Transaksi'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-1 rounded-lg bg-black/20 p-1">
            {['expense', 'income'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setForm((f) => ({ ...f, type: t, category_id: '' }))}
                className={`flex-1 text-sm py-2 rounded-md transition ${
                  form.type === t
                    ? t === 'income'
                      ? 'bg-[var(--sage)] text-black font-medium'
                      : 'bg-[var(--terracotta)] text-black font-medium'
                    : 'text-[var(--ink-muted)]'
                }`}
              >
                {t === 'income' ? 'Pemasukan' : 'Pengeluaran'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Nominal (Rp)</label>
              <input
                type="number"
                min="1"
                required
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition font-mono"
                placeholder="0"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Tanggal</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Kategori</label>
            <select
              value={form.category_id}
              onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
              className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
            >
              <option value="">— Tanpa kategori —</option>
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Akun / Rekening</label>
            <select
              value={form.account_id}
              onChange={(e) => setForm((f) => ({ ...f, account_id: e.target.value }))}
              className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
            >
              <option value="">— Pilih akun —</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Catatan</label>
            <input
              type="text"
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
              placeholder="Opsional"
            />
          </div>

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
              {busy ? 'Menyimpan…' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
