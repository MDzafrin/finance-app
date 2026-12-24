import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts'
import { formatRupiah, monthLabel } from '../lib/format'

export default function IncomeExpenseChart({ monthlyTotals }) {
  const data = Object.entries(monthlyTotals)
    .sort(([a], [b]) => (a > b ? 1 : -1))
    .slice(-6)
    .map(([key, val]) => ({
      month: monthLabel(key),
      Pemasukan: val.income,
      Pengeluaran: val.expense,
    }))

  return (
    <div className="glass rounded-2xl p-6">
      <p className="text-[11px] uppercase tracking-widest text-[var(--ink-faint)] mb-4">
        Pemasukan vs Pengeluaran — 6 Bulan Terakhir
      </p>
      {data.length === 0 ? (
        <div className="h-56 flex items-center justify-center text-[var(--ink-faint)] text-sm">
          Belum ada data transaksi.
        </div>
      ) : (
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#9a9ba3', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null
                  return (
                    <div className="glass rounded-lg px-3 py-2 text-xs space-y-1">
                      <p className="text-[var(--ink-faint)]">{label}</p>
                      {payload.map((p) => (
                        <p key={p.dataKey} className="font-mono" style={{ color: p.fill }}>
                          {p.dataKey}: {formatRupiah(p.value)}
                        </p>
                      ))}
                    </div>
                  )
                }}
              />
              <Bar dataKey="Pemasukan" fill="#7fae8e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Pengeluaran" fill="#c7674c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
