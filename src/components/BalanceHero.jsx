import { AreaChart, Area, ResponsiveContainer, YAxis, Tooltip } from 'recharts'
import { formatRupiah, formatDate } from '../lib/format'

export default function BalanceHero({ totalBalance, series, net }) {
  const isPositiveTrend = net >= 0

  return (
    <div className="glass rounded-2xl p-6 md:p-8 relative overflow-hidden">
      <div className="relative z-10">
        <p className="text-[11px] uppercase tracking-widest text-[var(--ink-faint)] mb-3">Total Saldo</p>
        <h2 className="font-display text-4xl md:text-5xl text-[var(--ink)] tracking-tight">
          {formatRupiah(totalBalance)}
        </h2>
        <p className={`text-sm mt-2 ${isPositiveTrend ? 'text-[var(--sage)]' : 'text-[var(--terracotta)]'}`}>
          {isPositiveTrend ? '▲' : '▼'} {formatRupiah(Math.abs(net))} selisih pemasukan &amp; pengeluaran
        </p>
      </div>

      <div className="h-40 md:h-48 mt-6 -mx-2">
        {series.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 5, right: 8, left: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="goldFade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d4af37" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#d4af37" stopOpacity={0} />
                </linearGradient>
              </defs>
              <YAxis hide domain={['auto', 'auto']} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null
                  const p = payload[0].payload
                  return (
                    <div className="glass rounded-lg px-3 py-2 text-xs">
                      <p className="text-[var(--ink-faint)]">{formatDate(p.date)}</p>
                      <p className="font-mono text-[var(--gold-soft)]">{formatRupiah(p.balance)}</p>
                    </div>
                  )
                }}
              />
              <Area
                type="monotone"
                dataKey="balance"
                stroke="#d4af37"
                strokeWidth={2}
                fill="url(#goldFade)"
                className="wealth-line"
                isAnimationActive={true}
                animationDuration={1400}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-[var(--ink-faint)] text-sm">
            Belum ada cukup data transaksi untuk menampilkan grafik.
          </div>
        )}
      </div>
    </div>
  )
}
