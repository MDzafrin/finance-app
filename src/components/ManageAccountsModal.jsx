import { useState } from 'react'
import { useFinance } from '../context/FinanceContext'
import { formatRupiah } from '../lib/format'
import AccountModal from './AccountModal'
import AdjustBalanceModal from './AdjustBalanceModal'

const typeLabel = { bank: 'Rekening Bank', cash: 'Tunai', ewallet: 'E-Wallet' }

export default function ManageAccountsModal({ open, onClose }) {
  const { accounts, accountBalances, transactions, deleteAccount } = useFinance()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [adjustingAccount, setAdjustingAccount] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  if (!open) return null

  const txCountFor = (accountId) => transactions.filter((t) => t.account_id === accountId).length

  const openAdd = () => {
    setEditing(null)
    setFormOpen(true)
  }
  const openEdit = (acc) => {
    setEditing(acc)
    setFormOpen(true)
  }

  const handleDelete = async (acc) => {
    setDeleteError('')
    try {
      await deleteAccount(acc.id)
      setConfirmDelete(null)
    } catch (err) {
      setDeleteError(err.message)
    }
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-6">
        <div className="rounded-2xl p-6 w-full max-w-lg bg-[var(--bg-elevated)] border border-[var(--surface-border)] shadow-2xl max-h-[85vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg text-[var(--ink)]">Kelola Akun</h3>
            <button
              onClick={openAdd}
              className="text-xs px-3 py-2 rounded-lg bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition"
            >
              + Akun Baru
            </button>
          </div>

          {accounts.length === 0 ? (
            <p className="text-sm text-[var(--ink-faint)] text-center py-8">Belum ada akun.</p>
          ) : (
            <ul className="divide-y divide-[var(--surface-border)]">
              {accounts.map((acc) => (
                <li key={acc.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-[var(--ink)]">{acc.name}</p>
                    <p className="text-xs text-[var(--ink-faint)] mt-0.5">
                      {typeLabel[acc.type] || acc.type} · Saldo awal {formatRupiah(acc.initial_balance)}
                    </p>
                    <p className="text-xs text-[var(--gold-soft)] font-mono mt-0.5">
                      Saldo saat ini: {formatRupiah(accountBalances[acc.id] || 0)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                    <button
                      onClick={() => setAdjustingAccount(acc)}
                      className="text-xs text-[var(--sage)] hover:opacity-80 transition"
                    >
                      Sesuaikan Saldo
                    </button>
                    <button
                      onClick={() => openEdit(acc)}
                      className="text-xs text-[var(--gold-soft)] hover:opacity-80 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setConfirmDelete(acc)}
                      className="text-xs text-[var(--terracotta)] hover:opacity-80 transition"
                    >
                      Hapus
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <button
            onClick={onClose}
            className="w-full mt-5 py-2.5 rounded-lg text-sm text-[var(--ink-muted)] border border-[var(--surface-border)] hover:bg-white/5 transition"
          >
            Tutup
          </button>
        </div>
      </div>

      <AccountModal open={formOpen} onClose={() => setFormOpen(false)} editing={editing} />
      <AdjustBalanceModal
        open={!!adjustingAccount}
        onClose={() => setAdjustingAccount(null)}
        account={adjustingAccount}
      />

      {confirmDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-6">
          <div className="rounded-2xl p-6 w-full max-w-sm bg-[var(--bg-elevated)] border border-[var(--surface-border)] shadow-2xl">
            <h3 className="font-display text-lg text-[var(--ink)] mb-2">Hapus Akun "{confirmDelete.name}"?</h3>
            <p className="text-sm text-[var(--ink-muted)] mb-2">
              {txCountFor(confirmDelete.id) > 0 ? (
                <>
                  Akun ini punya <span className="text-[var(--terracotta)] font-medium">{txCountFor(confirmDelete.id)} transaksi</span>.
                  Menghapus akun akan ikut menghapus SELURUH transaksi tersebut secara permanen.
                </>
              ) : (
                'Akun ini belum punya transaksi, aman untuk dihapus.'
              )}
            </p>
            {deleteError && <p className="text-[var(--terracotta)] text-xs mb-3">{deleteError}</p>}
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2.5 rounded-lg text-sm text-[var(--ink-muted)] border border-[var(--surface-border)] hover:bg-white/5 transition"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                className="flex-1 py-2.5 rounded-lg text-sm bg-[var(--terracotta)] text-black font-medium hover:opacity-90 transition"
              >
                Hapus Akun
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
