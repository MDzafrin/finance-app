import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useFinance } from '../context/FinanceContext'
import { formatRupiah } from '../lib/format'
import ProjectModal from '../components/ProjectModal'
import ProjectItemModal from '../components/ProjectItemModal'
import BuyItemModal from '../components/BuyItemModal'

const priorityLabel = { low: 'Rendah', medium: 'Sedang', high: 'Tinggi' }
const priorityColor = { low: 'text-[var(--ink-faint)]', medium: 'text-[var(--gold-soft)]', high: 'text-[var(--terracotta)]' }

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { projectsWithProgress, deleteProject, deleteProjectItem, unbuyProjectItem, loading } = useFinance()

  const [editProjectOpen, setEditProjectOpen] = useState(false)
  const [itemModalOpen, setItemModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [buyItem, setBuyItem] = useState(null)
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null)
  const [confirmDeleteProject, setConfirmDeleteProject] = useState(false)

  if (loading) {
    return <div className="p-8 text-[var(--ink-muted)] text-sm">Memuat data…</div>
  }

  const project = projectsWithProgress.find((p) => p.id === id)

  if (!project) {
    return (
      <div className="p-8">
        <p className="text-[var(--ink-muted)] text-sm">Project tidak ditemukan.</p>
        <Link to="/projects" className="text-xs text-[var(--gold-soft)]">
          ← Kembali ke daftar project
        </Link>
      </div>
    )
  }

  const sortedItems = [...project.items].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'bought' ? 1 : -1
    const order = { high: 0, medium: 1, low: 2 }
    return order[a.priority] - order[b.priority]
  })

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <Link to="/projects" className="text-xs text-[var(--ink-faint)] hover:text-[var(--ink)] transition">
          ← Semua Project
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3 mt-2">
          <h1 className="font-display text-2xl text-[var(--ink)]">{project.name}</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setEditProjectOpen(true)}
              className="text-xs px-3 py-2 rounded-lg border border-[var(--surface-border)] text-[var(--ink-muted)] hover:bg-white/5 transition"
            >
              Edit Nama
            </button>
            <button
              onClick={() => setConfirmDeleteProject(true)}
              className="text-xs px-3 py-2 rounded-lg border border-[var(--surface-border)] text-[var(--terracotta)] hover:bg-white/5 transition"
            >
              Hapus Project
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-widest text-[var(--ink-faint)] mb-1.5">Total Biaya</p>
          <p className="font-mono text-base sm:text-lg text-[var(--ink)] break-all">{formatRupiah(project.totalCost)}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-widest text-[var(--ink-faint)] mb-1.5">Sudah Dibeli</p>
          <p className="font-mono text-base sm:text-lg text-[var(--sage)] break-all">{formatRupiah(project.boughtCost)}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-widest text-[var(--ink-faint)] mb-1.5">Masih Dibutuhkan</p>
          <p className="font-mono text-base sm:text-lg text-[var(--terracotta)] break-all">{formatRupiah(project.remainingNeeded)}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-[11px] uppercase tracking-widest text-[var(--ink-faint)] mb-1.5">Progress Dana</p>
          <p className="font-mono text-base sm:text-lg text-[var(--gold-soft)]">{project.fundingPct.toFixed(0)}%</p>
        </div>
      </div>

      <div className="glass rounded-2xl p-5">
        <div className="flex justify-between text-xs mb-2">
          <span className="text-[var(--ink-muted)]">Progress Pembelian ({project.boughtCount}/{project.totalCount} barang)</span>
          <span className="text-[var(--gold-soft)] font-mono">{project.itemProgressPct.toFixed(0)}%</span>
        </div>
        <div className="h-2 rounded-full bg-black/30 overflow-hidden">
          <div
            className="h-full bg-[var(--gold)] rounded-full transition-all"
            style={{ width: `${project.itemProgressPct}%` }}
          />
        </div>
        <p className="text-xs text-[var(--ink-faint)] mt-3">
          Progress dana dihitung dari total saldo kamu saat ini dibanding total biaya project ini — otomatis
          berubah ketika saldo tabunganmu bertambah atau berkurang.
        </p>
      </div>

      {/* Items */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg text-[var(--ink)]">Daftar Barang</h2>
        <button
          onClick={() => {
            setEditingItem(null)
            setItemModalOpen(true)
          }}
          className="text-xs px-4 py-2 rounded-lg bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition"
        >
          + Tambah Barang
        </button>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        {sortedItems.length === 0 ? (
          <div className="p-10 text-center text-[var(--ink-faint)] text-sm">
            Belum ada barang di project ini.
          </div>
        ) : (
          <ul className="divide-y divide-[var(--surface-border)]">
            {sortedItems.map((item) => (
              <li key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p
                      className={`text-sm ${
                        item.status === 'bought' ? 'text-[var(--ink-faint)] line-through' : 'text-[var(--ink)]'
                      }`}
                    >
                      {item.name}
                    </p>
                    <span className={`text-[10px] uppercase tracking-wide ${priorityColor[item.priority]}`}>
                      {priorityLabel[item.priority]}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-faint)] mt-1 font-mono">
                    {formatRupiah(item.estimated_price)}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap sm:shrink-0">
                  {item.status === 'bought' ? (
                    <>
                      <span className="text-xs text-[var(--sage)]">✓ Sudah dibeli</span>
                      <button
                        onClick={() => unbuyProjectItem(item.id)}
                        className="text-xs text-[var(--ink-faint)] hover:text-[var(--ink)] transition"
                      >
                        Batalkan
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setBuyItem(item)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-[var(--sage)] text-black font-medium hover:opacity-90 transition"
                    >
                      Tandai Dibeli
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setEditingItem(item)
                      setItemModalOpen(true)
                    }}
                    className="text-xs text-[var(--gold-soft)] hover:opacity-80 transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setConfirmDeleteItem(item)}
                    className="text-xs text-[var(--terracotta)] hover:opacity-80 transition"
                  >
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ProjectModal open={editProjectOpen} onClose={() => setEditProjectOpen(false)} editing={project} />
      <ProjectItemModal
        open={itemModalOpen}
        onClose={() => setItemModalOpen(false)}
        projectId={project.id}
        editing={editingItem}
      />
      <BuyItemModal open={!!buyItem} onClose={() => setBuyItem(null)} item={buyItem} />

      {confirmDeleteItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-6">
          <div className="rounded-2xl p-6 w-full max-w-sm bg-[var(--bg-elevated)] border border-[var(--surface-border)] shadow-2xl">
            <h3 className="font-display text-lg text-[var(--ink)] mb-2">Hapus Barang?</h3>
            <p className="text-sm text-[var(--ink-muted)] mb-5">
              "{confirmDeleteItem.name}" akan dihapus dari project ini.
              {confirmDeleteItem.status === 'bought' && (
                <> Transaksi pengeluarannya juga akan ikut terhapus dan saldo akun akan otomatis kembali.</>
              )}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmDeleteItem(null)}
                className="flex-1 py-2.5 rounded-lg text-sm text-[var(--ink-muted)] border border-[var(--surface-border)] hover:bg-white/5 transition"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await deleteProjectItem(confirmDeleteItem.id)
                  setConfirmDeleteItem(null)
                }}
                className="flex-1 py-2.5 rounded-lg text-sm bg-[var(--terracotta)] text-black font-medium hover:opacity-90 transition"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-6">
          <div className="rounded-2xl p-6 w-full max-w-sm bg-[var(--bg-elevated)] border border-[var(--surface-border)] shadow-2xl">
            <h3 className="font-display text-lg text-[var(--ink)] mb-2">Hapus Project?</h3>
            <p className="text-sm text-[var(--ink-muted)] mb-5">
              Seluruh barang di project "{project.name}" akan ikut terhapus. Transaksi yang sudah tercatat tidak
              akan terhapus.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmDeleteProject(false)}
                className="flex-1 py-2.5 rounded-lg text-sm text-[var(--ink-muted)] border border-[var(--surface-border)] hover:bg-white/5 transition"
              >
                Batal
              </button>
              <button
                onClick={async () => {
                  await deleteProject(project.id)
                  navigate('/projects')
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
