import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { formatRupiah } from '../lib/format'

export default function BudgetChart({ income, totalFixed, remaining }) {
  const overBudget = remaining < 0

  const data = overBudget
    ? [
        { name: 'Pengeluaran Tetap (dalam pendapatan)', value: income, color: '#d4af37' },
        { name: 'Kekurangan', value: Math.abs(remaining), color: '#c7674c' },
      ]
    : [
        { name: 'Pengeluaran Tetap', value: totalFixed, color: '#d4af37' },
        { name: 'Sisa', value: remaining, color: '#7fae8e' },
      ]

  const pct = income > 0 ? Math.min(999, (totalFixed / income) * 100) : 0

  return (
    <div className="glass rounded-2xl p-6">
      <p className="text-[11px] uppercase tracking-widest text-[var(--ink-faint)] mb-4">
        Porsi Pendapatan vs Pengeluaran Tetap
      </p>

      {income <= 0 ? (
        <div className="h-56 flex items-center justify-center text-[var(--ink-faint)] text-sm text-center px-4">
          Masukkan pendapatan bulan ini dulu untuk melihat diagramnya.
        </div>
      ) : (
        <div className="relative h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                innerRadius="65%"
                outerRadius="90%"
                paddingAngle={2}
                startAngle={90}
                endAngle={-270}
              >
                {data.map((d, i) => (
                  <Cell key={i} fill={d.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const p = payload[0]
                  return (
                    <div className="glass rounded-lg px-3 py-2 text-xs">
                      <p style={{ color: p.payload.color }}>{p.name}</p>
                      <p className="font-mono text-[var(--ink)]">{formatRupiah(p.value)}</p>
                    </div>
                  )
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <p className={`font-display text-3xl ${overBudget ? 'text-[var(--terracotta)]' : 'text-[var(--ink)]'}`}>
              {pct.toFixed(0)}%
            </p>
            <p className="text-[10px] text-[var(--ink-faint)] uppercase tracking-widest">dari pendapatan</p>
          </div>
        </div>
      )}

      <div className="flex justify-center gap-6 mt-2 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--gold)]" /> Pengeluaran Tetap
        </span>
        <span className="flex items-center gap-1.5">
          <span className={`w-2.5 h-2.5 rounded-full ${overBudget ? 'bg-[var(--terracotta)]' : 'bg-[var(--sage)]'}`} />
          {overBudget ? 'Kekurangan' : 'Sisa'}
        </span>
      </div>

      {overBudget && (
        <p className="text-xs text-[var(--terracotta)] text-center mt-3">
          ⚠ Pengeluaran tetap melebihi pendapatan bulan ini sebesar {formatRupiah(Math.abs(remaining))}.
        </p>
      )}
    </div>
  )
}
