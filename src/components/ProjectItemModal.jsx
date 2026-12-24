import { useEffect, useState } from 'react'
import { useFinance } from '../context/FinanceContext'

const empty = { name: '', estimated_price: '', priority: 'medium' }

export default function ProjectItemModal({ open, onClose, projectId, editing }) {
  const { addProjectItem, updateProjectItem } = useFinance()
  const [form, setForm] = useState(empty)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (editing) {
      setForm({
        name: editing.name,
        estimated_price: editing.estimated_price,
        priority: editing.priority || 'medium',
      })
    } else {
      setForm(empty)
    }
    setError('')
  }, [editing, open])

  if (!open) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('Nama barang wajib diisi.')
      return
    }
    if (!form.estimated_price || Number(form.estimated_price) <= 0) {
      setError('Estimasi harga harus lebih besar dari 0.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const payload = {
        name: form.name.trim(),
        estimated_price: Number(form.estimated_price),
        priority: form.priority,
      }
      if (editing) await updateProjectItem(editing.id, payload)
      else await addProjectItem(projectId, payload)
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
          {editing ? 'Edit Barang' : 'Tambah Barang'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Nama Barang</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Contoh: Rak Buku"
              autoFocus
              className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
            />
          </div>
          <div>
            <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Estimasi Harga (Rp)</label>
            <input
              type="number"
              min="1"
              value={form.estimated_price}
              onChange={(e) => setForm((f) => ({ ...f, estimated_price: e.target.value }))}
              placeholder="0"
              className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition font-mono"
            />
          </div>
          <div>
            <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Prioritas</label>
            <div className="flex gap-1 rounded-lg bg-black/20 p-1">
              {[
                { v: 'low', label: 'Rendah' },
                { v: 'medium', label: 'Sedang' },
                { v: 'high', label: 'Tinggi' },
              ].map((p) => (
                <button
                  key={p.v}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, priority: p.v }))}
                  className={`flex-1 text-sm py-2 rounded-md transition ${
                    form.priority === p.v ? 'bg-[var(--gold)] text-black font-medium' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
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
