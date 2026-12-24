import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFinance } from '../context/FinanceContext'
import ProjectModal from '../components/ProjectModal'
import { formatRupiah } from '../lib/format'

export default function Projects() {
  const { projectsWithProgress, loading } = useFinance()
  const [modalOpen, setModalOpen] = useState(false)

  if (loading) {
    return <div className="p-8 text-[var(--ink-muted)] text-sm">Memuat data…</div>
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl text-[var(--ink)]">Project</h1>
          <p className="text-sm text-[var(--ink-muted)] mt-1">
            Target-target yang ingin kamu capai, terhubung otomatis ke saldo tabunganmu.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="text-xs px-4 py-2 rounded-lg bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition"
        >
          + Project Baru
        </button>
      </div>

      {projectsWithProgress.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center">
          <p className="text-[var(--ink-muted)] text-sm">
            Belum ada project. Mulai buat target pertamamu, misalnya "Kamar" atau "Laptop Baru".
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="mt-4 text-xs px-4 py-2 rounded-lg bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition"
          >
            Buat Project Pertama
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projectsWithProgress.map((proj) => (
            <Link
              key={proj.id}
              to={`/projects/${proj.id}`}
              className="glass rounded-2xl p-5 hover:border-[var(--gold)]/40 transition block"
            >
              <h3 className="font-display text-lg text-[var(--ink)] mb-1">{proj.name}</h3>
              <p className="text-xs text-[var(--ink-faint)] mb-4">
                {proj.boughtCount} / {proj.totalCount} barang dibeli
              </p>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[var(--ink-muted)]">Progress Pembelian</span>
                    <span className="text-[var(--gold-soft)] font-mono">{proj.itemProgressPct.toFixed(0)}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-black/30 overflow-hidden">
                    <div
                      className="h-full bg-[var(--gold)] rounded-full transition-all"
                      style={{ width: `${proj.itemProgressPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[var(--ink-muted)]">Progress Dana</span>
                    <span className="text-[var(--sage)] font-mono">{proj.fundingPct.toFixed(0)}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-black/30 overflow-hidden">
                    <div
                      className="h-full bg-[var(--sage)] rounded-full transition-all"
                      style={{ width: `${proj.fundingPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-between mt-4 pt-4 border-t border-[var(--surface-border)] text-xs">
                <span className="text-[var(--ink-faint)]">Total biaya</span>
                <span className="font-mono text-[var(--ink)]">{formatRupiah(proj.totalCost)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <ProjectModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
