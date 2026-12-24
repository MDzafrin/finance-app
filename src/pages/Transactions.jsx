import { useMemo, useState } from 'react'
import { useFinance } from '../context/FinanceContext'
import { formatRupiah, formatDate } from '../lib/format'
import TransactionModal from '../components/TransactionModal'
import ManageAccountsModal from '../components/ManageAccountsModal'
import CategoryModal from '../components/CategoryModal'

export default function Transactions() {
  const { transactions, categories, accounts, deleteTransaction, loading } = useFinance()

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [accountFilter, setAccountFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('date_desc')

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [accountModalOpen, setAccountModalOpen] = useState(false)
  const [categoryModalOpen, setCategoryModalOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const catName = (id) => categories.find((c) => c.id === id)?.name || '—'
  const accName = (id) => accounts.find((a) => a.id === id)?.name || '—'

  const filtered = useMemo(() => {
    let list = [...transactions]

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(
        (tx) =>
          tx.note?.toLowerCase().includes(q) ||
          catName(tx.category_id).toLowerCase().includes(q) ||
          accName(tx.account_id).toLowerCase().includes(q)
      )
    }
    if (typeFilter !== 'all') list = list.filter((tx) => tx.type === typeFilter)
    if (categoryFilter !== 'all') list = list.filter((tx) => tx.category_id === categoryFilter)
    if (accountFilter !== 'all') list = list.filter((tx) => tx.account_id === accountFilter)
    if (dateFrom) list = list.filter((tx) => tx.date >= dateFrom)
    if (dateTo) list = list.filter((tx) => tx.date <= dateTo)

    list.sort((a, b) => {
      switch (sortBy) {
        case 'date_asc':
          return new Date(a.date) - new Date(b.date)
        case 'amount_desc':
          return Number(b.amount) - Number(a.amount)
        case 'amount_asc':
          return Number(a.amount) - Number(b.amount)
        case 'date_desc':
        default:
          return new Date(b.date) - new Date(a.date)
      }
    })
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions, search, typeFilter, categoryFilter, accountFilter, dateFrom, dateTo, sortBy, categories, accounts])

  const filteredTotals = useMemo(() => {
    let income = 0
    let expense = 0
    for (const tx of filtered) {
      if (tx.type === 'income') income += Number(tx.amount)
      else expense += Number(tx.amount)
    }
    return { income, expense }
  }, [filtered])

  const openAdd = () => {
    setEditing(null)
    setModalOpen(true)
  }
  const openEdit = (tx) => {
    setEditing(tx)
    setModalOpen(true)
  }

  if (loading) {
    return <div className="p-8 text-[var(--ink-muted)] text-sm">Memuat data…</div>
  }

  return (
    <div className="p-6 md:p-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl text-[var(--ink)]">Transaksi</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setCategoryModalOpen(true)}
            className="text-xs px-3 py-2 rounded-lg border border-[var(--surface-border)] text-[var(--ink-muted)] hover:bg-white/5 transition"
          >
            + Kategori
          </button>
          <button
            onClick={() => setAccountModalOpen(true)}
            className="text-xs px-3 py-2 rounded-lg border border-[var(--surface-border)] text-[var(--ink-muted)] hover:bg-white/5 transition"
          >
            Kelola Akun
          </button>
          <button
            onClick={openAdd}
            className="text-xs px-4 py-2 rounded-lg bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition"
          >
            + Tambah Transaksi
          </button>
        </div>
      </div>

      {accounts.length === 0 && (
        <div className="glass rounded-2xl p-5 border-[var(--gold)]/30">
          <p className="text-sm text-[var(--ink)]">
            Kamu belum punya akun/rekening. Tambahkan minimal satu akun dulu sebelum mencatat transaksi.
          </p>
          <button
            onClick={() => setAccountModalOpen(true)}
            className="mt-3 text-xs px-4 py-2 rounded-lg bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition"
          >
            Tambah Akun Sekarang
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="glass rounded-2xl p-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <input
          type="text"
          placeholder="Cari catatan/kategori…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="col-span-2 lg:col-span-2 bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
        >
          <option value="all">Semua Jenis</option>
          <option value="income">Pemasukan</option>
          <option value="expense">Pengeluaran</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
        >
          <option value="all">Semua Kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={accountFilter}
          onChange={(e) => setAccountFilter(e.target.value)}
          className="bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
        >
          <option value="all">Semua Akun</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
        >
          <option value="date_desc">Tanggal Terbaru</option>
          <option value="date_asc">Tanggal Terlama</option>
          <option value="amount_desc">Nominal Tertinggi</option>
          <option value="amount_asc">Nominal Terendah</option>
        </select>

        <div className="col-span-2 flex items-center gap-2">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
          />
          <span className="text-[var(--ink-faint)] text-xs">s/d</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
          />
        </div>
      </div>

      {/* Summary of filtered results */}
      <div className="flex flex-wrap gap-4 text-sm text-[var(--ink-muted)]">
        <p>
          {filtered.length} transaksi ·{' '}
          <span className="text-[var(--sage)] font-mono">{formatRupiah(filteredTotals.income)}</span> masuk ·{' '}
          <span className="text-[var(--terracotta)] font-mono">{formatRupiah(filteredTotals.expense)}</span> keluar
        </p>
      </div>

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-widest text-[var(--ink-faint)] border-b border-[var(--surface-border)]">
                <th className="px-4 py-3 font-normal">Tanggal</th>
                <th className="px-4 py-3 font-normal">Kategori</th>
                <th className="px-4 py-3 font-normal">Akun</th>
                <th className="px-4 py-3 font-normal">Catatan</th>
                <th className="px-4 py-3 font-normal text-right">Nominal</th>
                <th className="px-4 py-3 font-normal text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--surface-border)]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[var(--ink-faint)]">
                    Tidak ada transaksi yang cocok.
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/[0.02] transition">
                    <td className="px-4 py-3 text-[var(--ink-muted)] whitespace-nowrap">{formatDate(tx.date)}</td>
                    <td className="px-4 py-3">{catName(tx.category_id)}</td>
                    <td className="px-4 py-3 text-[var(--ink-muted)]">{accName(tx.account_id)}</td>
                    <td className="px-4 py-3 text-[var(--ink-muted)] max-w-[200px] truncate">{tx.note || '—'}</td>
                    <td
                      className={`px-4 py-3 text-right font-mono whitespace-nowrap ${
                        tx.type === 'income' ? 'text-[var(--sage)]' : 'text-[var(--terracotta)]'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '−'}
                      {formatRupiah(tx.amount)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => openEdit(tx)}
                        className="text-xs text-[var(--gold-soft)] hover:opacity-80 transition mr-3"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setConfirmDelete(tx)}
                        className="text-xs text-[var(--terracotta)] hover:opacity-80 transition"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TransactionModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} />
      <ManageAccountsModal open={accountModalOpen} onClose={() => setAccountModalOpen(false)} />
      <CategoryModal open={categoryModalOpen} onClose={() => setCategoryModalOpen(false)} />

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-6">
          <div className="rounded-2xl p-6 w-full max-w-sm bg-[var(--bg-elevated)] border border-[var(--surface-border)] shadow-2xl">
            <h3 className="font-display text-lg text-[var(--ink)] mb-2">Hapus Transaksi?</h3>
            <p className="text-sm text-[var(--ink-muted)] mb-5">
              Tindakan ini tidak dapat dibatalkan. Saldo akun akan otomatis diperbarui.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2.5 rounded-lg text-sm text-[var(--ink-muted)] border border-[var(--surface-border)] hover:bg-white/5 transition"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await deleteTransaction(confirmDelete.id)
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
    </div>
  )
}
