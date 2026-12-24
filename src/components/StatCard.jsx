import { formatRupiah } from '../lib/format'

export default function StatCard({ label, value, tone = 'neutral', sub }) {
  const toneColor = {
    neutral: 'text-[var(--ink)]',
    gold: 'text-[var(--gold-soft)]',
    sage: 'text-[var(--sage)]',
    terracotta: 'text-[var(--terracotta)]',
  }[tone]

  return (
    <div className="glass rounded-2xl p-5">
      <p className="text-[11px] uppercase tracking-widest text-[var(--ink-faint)] mb-2">{label}</p>
      <p className={`font-mono text-2xl font-medium ${toneColor}`}>{formatRupiah(value)}</p>
      {sub && <p className="text-xs text-[var(--ink-muted)] mt-1.5">{sub}</p>}
    </div>
  )
}
