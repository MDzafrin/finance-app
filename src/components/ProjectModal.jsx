import { useEffect, useState } from 'react'
import { useFinance } from '../context/FinanceContext'

export default function ProjectModal({ open, onClose, editing }) {
  const { addProject, updateProject } = useFinance()
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setName(editing?.name || '')
    setError('')
  }, [editing, open])

  if (!open) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Nama project wajib diisi.')
      return
    }
    setBusy(true)
    setError('')
    try {
      if (editing) await updateProject(editing.id, { name: name.trim() })
      else await addProject({ name: name.trim(), target_amount: 0 })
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
          {editing ? 'Edit Project' : 'Project Baru'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Nama Project</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Kamar, Laptop Baru, Liburan"
              autoFocus
              className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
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
