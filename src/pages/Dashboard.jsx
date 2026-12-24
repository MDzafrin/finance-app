import { useFinance } from '../context/FinanceContext'
import StatCard from '../components/StatCard'
import BalanceHero from '../components/BalanceHero'
import AccountBalances from '../components/AccountBalances'
import IncomeExpenseChart from '../components/IncomeExpenseChart'
import RecentTransactions from '../components/RecentTransactions'
import UpcomingDebtsWidget from '../components/UpcomingDebtsWidget'
import FixedExpenseChecklist from '../components/FixedExpenseChecklist'
import { formatRupiah, formatDate } from '../lib/format'

export default function Dashboard() {
  const {
    totalBalance,
    totals,
    balanceSeries,
    monthlyTotals,
    transactions,
    categories,
    accounts,
    accountBalances,
    upcomingDebts,
    fixedExpenses,
    loading,
  } = useFinance()

  const sortedByDate = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date))
  const earliest = sortedByDate[0]?.date

  const thisYear = new Date().getFullYear().toString()
  const thisMonth = new Date().toISOString().slice(0, 7)
  const monthNow = monthlyTotals[thisMonth] || { income: 0, expense: 0 }

  if (loading) {
    return <div className="p-8 text-[var(--ink-muted)] text-sm">Memuat data…</div>
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl text-[var(--ink)]">Dashboard</h1>
        {earliest && (
          <p className="text-sm text-[var(--ink-muted)] mt-1">
            Sejak {formatDate(earliest)}, kamu telah memperoleh pemasukan {formatRupiah(totals.income)} dan
            mengeluarkan {formatRupiah(totals.expense)}.
          </p>
        )}
      </div>

      <BalanceHero totalBalance={totalBalance} series={balanceSeries} net={totals.net} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Pemasukan" value={totals.income} tone="sage" sub="Sepanjang waktu" />
        <StatCard label="Total Pengeluaran" value={totals.expense} tone="terracotta" sub="Sepanjang waktu" />
        <StatCard label="Selisih (Net)" value={totals.net} tone="gold" sub="Pemasukan − Pengeluaran" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard label="Pemasukan Bulan Ini" value={monthNow.income} tone="sage" />
        <StatCard label="Pengeluaran Bulan Ini" value={monthNow.expense} tone="terracotta" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AccountBalances accounts={accounts} accountBalances={accountBalances} />
        <IncomeExpenseChart monthlyTotals={monthlyTotals} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <FixedExpenseChecklist fixedExpenses={fixedExpenses} />
        <UpcomingDebtsWidget upcomingDebts={upcomingDebts} />
      </div>

      <RecentTransactions transactions={transactions} categories={categories} accounts={accounts} />
    </div>
  )
}
