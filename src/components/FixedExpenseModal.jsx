import { useEffect, useState } from 'react'
import { useFinance } from '../context/FinanceContext'

const empty = { name: '', amount: '', category_id: '', account_id: '' }

export default function FixedExpenseModal({ open, onClose, editing }) {
  const { accounts, categories, addFixedExpense, updateFixedExpense } = useFinance()
  const [form, setForm] = useState(empty)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (editing) {
      setForm({
        name: editing.name,
        amount: editing.amount,
        category_id: editing.category_id || '',
        account_id: editing.account_id || '',
      })
    } else {
      setForm({ ...empty, account_id: accounts[0]?.id || '' })
    }
    setError('')
  }, [editing, open, accounts])

  if (!open) return null

  const expenseCategories = categories.filter((c) => c.type === 'expense')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setError('Nama pengeluaran wajib diisi.')
    if (!form.amount || Number(form.amount) <= 0) return setError('Nominal harus lebih besar dari 0.')
    if (!form.account_id) return setError('Pilih akun yang akan dipakai untuk membayar ini.')

    setBusy(true)
    setError('')
    try {
      const payload = {
        name: form.name.trim(),
        amount: Number(form.amount),
        category_id: form.category_id || null,
        account_id: form.account_id,
      }
      if (editing) await updateFixedExpense(editing.id, payload)
      else await addFixedExpense({ ...payload, is_active: true })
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
        <h3 className="font-display text-lg text-[var(--ink)] mb-4">
          {editing ? 'Edit Pengeluaran Tetap' : 'Tambah Pengeluaran Tetap'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Nama</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Contoh: Kos, Listrik, Netflix, Cicilan"
              autoFocus
              className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
            />
          </div>

          <div>
            <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Nominal per Bulan (Rp)</label>
            <input
              type="number"
              min="1"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition font-mono"
            />
          </div>

          <div>
            <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Kategori (opsional)</label>
            <select
              value={form.category_id}
              onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
              className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
            >
              <option value="">— Tanpa kategori —</option>
              {expenseCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Bayar dari Akun</label>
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
            <p className="text-xs text-[var(--ink-faint)] mt-1.5">
              Dipakai otomatis tiap kamu centang "sudah bayar" di Dashboard.
            </p>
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
