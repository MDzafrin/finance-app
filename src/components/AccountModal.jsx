import { useEffect, useState } from 'react'
import { useFinance } from '../context/FinanceContext'

export default function AccountModal({ open, onClose, editing }) {
  const { addAccount, updateAccount } = useFinance()
  const [name, setName] = useState('')
  const [type, setType] = useState('bank')
  const [initialBalance, setInitialBalance] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (editing) {
      setName(editing.name)
      setType(editing.type)
      setInitialBalance(String(Number(editing.initial_balance) || 0))
    } else {
      setName('')
      setType('bank')
      setInitialBalance('')
    }
    setError('')
  }, [editing, open])

  if (!open) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Nama akun wajib diisi.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const payload = { name: name.trim(), type, initial_balance: Number(initialBalance) || 0 }
      if (editing) await updateAccount(editing.id, payload)
      else await addAccount(payload)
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
          {editing ? 'Edit Akun' : 'Tambah Akun / Rekening'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Nama Akun</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: BCA, Tunai, GoPay"
              className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
            />
          </div>
          <div>
            <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Jenis</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
            >
              <option value="bank">Rekening Bank</option>
              <option value="cash">Tunai</option>
              <option value="ewallet">E-Wallet</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Saldo Awal (Rp)</label>
            <input
              type="number"
              value={initialBalance}
              onChange={(e) => setInitialBalance(e.target.value)}
              placeholder="0"
              className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition font-mono"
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
