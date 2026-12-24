import { useEffect, useState } from 'react'
import { useFinance } from '../context/FinanceContext'
import { formatRupiah, formatDate } from '../lib/format'
import FixedExpenseModal from '../components/FixedExpenseModal'
import DebtModal from '../components/DebtModal'
import BudgetChart from '../components/BudgetChart'

export default function Budget() {
  const {
    fixedExpenses,
    categories,
    accounts,
    budgetSummary,
    setMonthlyIncome,
    deleteFixedExpense,
    toggleFixedExpensePaid,
    debts,
    totalUnpaidDebt,
    updateDebt,
    deleteDebt,
    loading,
  } = useFinance()

  const [busyId, setBusyId] = useState(null)
  const currentPeriod = new Date().toISOString().slice(0, 7)

  const [incomeInput, setIncomeInput] = useState('')
  const [savingIncome, setSavingIncome] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [debtModalOpen, setDebtModalOpen] = useState(false)
  const [editingDebt, setEditingDebt] = useState(null)
  const [confirmDeleteDebt, setConfirmDeleteDebt] = useState(null)

  useEffect(() => {
    setIncomeInput(budgetSummary.income > 0 ? String(budgetSummary.income) : '')
  }, [budgetSummary.income])

  const catName = (id) => categories.find((c) => c.id === id)?.name || '—'

  const handleSaveIncome = async () => {
    setSavingIncome(true)
    try {
      await setMonthlyIncome(Number(incomeInput) || 0)
    } finally {
      setSavingIncome(false)
    }
  }

  const openAdd = () => {
    setEditing(null)
    setModalOpen(true)
  }
  const openEdit = (item) => {
    setEditing(item)
    setModalOpen(true)
  }

  if (loading) {
    return <div className="p-8 text-[var(--ink-muted)] text-sm">Memuat data…</div>
  }

  const monthLabel = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date())

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl text-[var(--ink)]">Anggaran</h1>
        <p className="text-sm text-[var(--ink-muted)] mt-1">
          Gambaran seberapa besar pendapatan {monthLabel} kamu termakan pengeluaran tetap — murni referensi, tidak
          membuat transaksi apa pun secara otomatis.
        </p>
      </div>

      {/* Income input */}
      <div className="glass rounded-2xl p-6">
        <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Pendapatan Bulan Ini (Rp)</label>
        <div className="flex gap-2">
          <input
            type="number"
            value={incomeInput}
            onChange={(e) => setIncomeInput(e.target.value)}
            placeholder="0"
            className="flex-1 bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[var(--gold)] transition font-mono"
          />
          <button
            onClick={handleSaveIncome}
            disabled={savingIncome}
            className="px-5 py-2.5 rounded-lg bg-[var(--gold)] text-black text-sm font-medium hover:bg-[var(--gold-soft)] transition disabled:opacity-50"
          >
            {savingIncome ? 'Menyimpan…' : 'Simpan'}
          </button>
        </div>
      </div>

      {/* Summary + chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-4">
          <div className="glass rounded-2xl p-5">
            <p className="text-[11px] uppercase tracking-widest text-[var(--ink-faint)] mb-1.5">
              Total Pengeluaran Tetap
            </p>
            <p className="font-mono text-2xl text-[var(--gold-soft)]">{formatRupiah(budgetSummary.totalFixed)}</p>
          </div>
          <div className="glass rounded-2xl p-5">
            <p className="text-[11px] uppercase tracking-widest text-[var(--ink-faint)] mb-1.5">
              Sisa Setelah Pengeluaran Tetap
            </p>
            <p
              className={`font-mono text-2xl ${budgetSummary.remaining < 0 ? 'text-[var(--terracotta)]' : 'text-[var(--sage)]'}`}
            >
              {formatRupiah(budgetSummary.remaining)}
            </p>
          </div>
        </div>

        <BudgetChart
          income={budgetSummary.income}
          totalFixed={budgetSummary.totalFixed}
          remaining={budgetSummary.remaining}
        />
      </div>

      {/* List */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg text-[var(--ink)]">Daftar Pengeluaran Tetap</h2>
        <button
          onClick={openAdd}
          className="text-xs px-4 py-2 rounded-lg bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition"
        >
          + Tambah
        </button>
      </div>

      {fixedExpenses.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center">
          <p className="text-[var(--ink-muted)] text-sm">
            Belum ada daftar pengeluaran tetap. Tambahkan kos, listrik, langganan, cicilan, dll.
          </p>
          <button
            onClick={openAdd}
            className="mt-4 text-xs px-4 py-2 rounded-lg bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition"
          >
            Tambah yang Pertama
          </button>
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden">
          <ul className="divide-y divide-[var(--surface-border)]">
            {fixedExpenses.map((item) => {
              const paid = item.last_paid_period === currentPeriod
              const accName = accounts.find((a) => a.id === item.account_id)?.name || 'Belum pilih akun'
              return (
                <li key={item.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={async () => {
                        setBusyId(item.id)
                        try {
                          await toggleFixedExpensePaid(item)
                        } finally {
                          setBusyId(null)
                        }
                      }}
                      disabled={busyId === item.id}
                      aria-label={paid ? 'Batalkan tandai sudah bayar' : 'Tandai sudah bayar'}
                      className={`w-5 h-5 rounded-md border shrink-0 flex items-center justify-center transition ${
                        paid
                          ? 'bg-[var(--sage)] border-[var(--sage)] text-black'
                          : 'border-[var(--surface-border)] hover:border-[var(--gold)]'
                      } ${busyId === item.id ? 'opacity-50' : ''}`}
                    >
                      {paid && '✓'}
                    </button>
                    <div className="min-w-0">
                      <p className={`text-sm ${paid ? 'text-[var(--ink-faint)] line-through' : 'text-[var(--ink)]'}`}>
                        {item.name}
                      </p>
                      <p className="text-xs text-[var(--ink-faint)] mt-0.5">
                        {catName(item.category_id)} · {accName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <p className="font-mono text-sm text-[var(--ink)]">{formatRupiah(item.amount)}</p>
                    <button
                      onClick={() => openEdit(item)}
                      className="text-xs text-[var(--gold-soft)] hover:opacity-80 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setConfirmDelete(item)}
                      className="text-xs text-[var(--terracotta)] hover:opacity-80 transition"
                    >
                      Hapus
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {/* Debt monitoring */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h2 className="font-display text-lg text-[var(--ink)]">Pemantauan Utang</h2>
          {totalUnpaidDebt > 0 && (
            <p className="text-xs text-[var(--ink-muted)] mt-1">
              Total belum dibayar: <span className="font-mono text-[var(--terracotta)]">{formatRupiah(totalUnpaidDebt)}</span>
            </p>
          )}
        </div>
        <button
          onClick={() => {
            setEditingDebt(null)
            setDebtModalOpen(true)
          }}
          className="text-xs px-4 py-2 rounded-lg bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition"
        >
          + Tambah Utang
        </button>
      </div>

      {debts.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center">
          <p className="text-[var(--ink-muted)] text-sm">Belum ada utang tercatat. Semoga tetap begitu 🙂</p>
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden">
          <ul className="divide-y divide-[var(--surface-border)]">
            {debts.map((debt) => {
              const overdue = !debt.is_paid && debt.due_date && new Date(debt.due_date) < new Date(new Date().toDateString())
              return (
                <li key={debt.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className={`text-sm ${debt.is_paid ? 'text-[var(--ink-faint)] line-through' : 'text-[var(--ink)]'}`}>
                      {debt.name}
                    </p>
                    <p className="text-xs text-[var(--ink-faint)] mt-0.5">
                      {debt.due_date ? `Tenggat ${formatDate(debt.due_date)}` : 'Tanpa tenggat'}
                      {overdue && <span className="text-[var(--terracotta)]"> · Lewat tenggat</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 flex-wrap justify-end">
                    <p className="font-mono text-sm text-[var(--ink)]">{formatRupiah(debt.amount)}</p>
                    <button
                      onClick={() => updateDebt(debt.id, { is_paid: !debt.is_paid })}
                      className={`text-xs px-2.5 py-1 rounded-md ${
                        debt.is_paid
                          ? 'text-[var(--ink-muted)] border border-[var(--surface-border)]'
                          : 'bg-[var(--sage)] text-black font-medium'
                      }`}
                    >
                      {debt.is_paid ? 'Batalkan Lunas' : 'Tandai Lunas'}
                    </button>
                    <button
                      onClick={() => {
                        setEditingDebt(debt)
                        setDebtModalOpen(true)
                      }}
                      className="text-xs text-[var(--gold-soft)] hover:opacity-80 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setConfirmDeleteDebt(debt)}
                      className="text-xs text-[var(--terracotta)] hover:opacity-80 transition"
                    >
                      Hapus
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <FixedExpenseModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} />
      <DebtModal open={debtModalOpen} onClose={() => setDebtModalOpen(false)} editing={editingDebt} />

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-6">
          <div className="rounded-2xl p-6 w-full max-w-sm bg-[var(--bg-elevated)] border border-[var(--surface-border)] shadow-2xl">
            <h3 className="font-display text-lg text-[var(--ink)] mb-2">Hapus "{confirmDelete.name}"?</h3>
            <p className="text-sm text-[var(--ink-muted)] mb-5">Ini cuma menghapus dari daftar referensi ini.</p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2.5 rounded-lg text-sm text-[var(--ink-muted)] border border-[var(--surface-border)] hover:bg-white/5 transition"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await deleteFixedExpense(confirmDelete.id)
                  setConfirmDelete(null)
                }}
                className="flex-1 py-2.5 rounded-lg text-sm bg-[var(--terracotta)] text-black font-medium hover:opacity-90 transition"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteDebt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-6">
          <div className="rounded-2xl p-6 w-full max-w-sm bg-[var(--bg-elevated)] border border-[var(--surface-border)] shadow-2xl">
            <h3 className="font-display text-lg text-[var(--ink)] mb-2">Hapus utang "{confirmDeleteDebt.name}"?</h3>
            <p className="text-sm text-[var(--ink-muted)] mb-5">Tindakan ini tidak dapat dibatalkan.</p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmDeleteDebt(null)}
                className="flex-1 py-2.5 rounded-lg text-sm text-[var(--ink-muted)] border border-[var(--surface-border)] hover:bg-white/5 transition"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await deleteDebt(confirmDeleteDebt.id)
                  setConfirmDeleteDebt(null)
                }}
                className="flex-1 py-2.5 rounded-lg text-sm bg-[var(--terracotta)] text-black font-medium hover:opacity-90 transition"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
