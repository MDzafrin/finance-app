import { useRef, useState } from 'react'
import { useFinance } from '../context/FinanceContext'
import { exportToExcel, downloadImportTemplate, parseImportFile } from '../lib/excel'
import { formatRupiah, formatDate } from '../lib/format'

export default function DataExcel() {
  const {
    transactions,
    accounts,
    categories,
    projects,
    projectItems,
    importTransactionRows,
  } = useFinance()

  const fileInputRef = useRef(null)
  const [parsing, setParsing] = useState(false)
  const [preview, setPreview] = useState(null) // { rows, errors, totalRows, sheetName }
  const [importing, setImporting] = useState(false)
  const [importResult, setImportResult] = useState(null)
  const [importError, setImportError] = useState('')

  const handleExport = () => {
    exportToExcel({ transactions, accounts, categories, projects, projectItems })
  }

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImportError('')
    setImportResult(null)
    setParsing(true)
    try {
      const result = await parseImportFile(file)
      setPreview(result)
    } catch (err) {
      setImportError('Gagal membaca file. Pastikan formatnya .xlsx dan sesuai template.')
    } finally {
      setParsing(false)
      e.target.value = ''
    }
  }

  const handleConfirmImport = async () => {
    if (!preview?.rows?.length) return
    setImporting(true)
    setImportError('')
    try {
      const result = await importTransactionRows(preview.rows)
      setImportResult(result)
      setPreview(null)
    } catch (err) {
      setImportError(err.message)
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl text-[var(--ink)]">Data &amp; Excel</h1>
        <p className="text-sm text-[var(--ink-muted)] mt-1">
          Excel tetap jadi tempat penyimpanan/backup kamu — export kapan saja, atau import transaksi massal dari
          file yang sudah kamu isi.
        </p>
      </div>

      {/* Export */}
      <div className="glass rounded-2xl p-6">
        <h2 className="font-display text-lg text-[var(--ink)] mb-2">Export ke Excel</h2>
        <p className="text-sm text-[var(--ink-muted)] mb-4">
          Mengunduh seluruh data kamu (transaksi, akun, kategori, project, dan barang project) dalam satu file
          .xlsx dengan beberapa sheet.
        </p>
        <button
          onClick={handleExport}
          className="text-xs px-4 py-2.5 rounded-lg bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition"
        >
          ⬇ Export Semua Data
        </button>
      </div>

      {/* Import */}
      <div className="glass rounded-2xl p-6">
        <h2 className="font-display text-lg text-[var(--ink)] mb-2">Import dari Excel</h2>
        <p className="text-sm text-[var(--ink-muted)] mb-4">
          Upload file .xlsx berisi sheet "Transaksi" dengan kolom: Tanggal, Jenis, Nominal, Kategori, Akun,
          Catatan. Akun/kategori yang belum ada akan dibuat otomatis.
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={downloadImportTemplate}
            className="text-xs px-4 py-2.5 rounded-lg border border-[var(--surface-border)] text-[var(--ink-muted)] hover:bg-white/5 transition"
          >
            Download Template
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={parsing}
            className="text-xs px-4 py-2.5 rounded-lg bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition disabled:opacity-50"
          >
            {parsing ? 'Membaca file…' : '⬆ Upload File Excel'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        {importError && <p className="text-[var(--terracotta)] text-xs mb-3">{importError}</p>}

        {importResult && (
          <div className="rounded-lg bg-[var(--sage)]/10 border border-[var(--sage)]/30 p-4 text-sm">
            <p className="text-[var(--sage)] font-medium mb-1">Import berhasil ✓</p>
            <p className="text-[var(--ink-muted)]">
              {importResult.inserted} transaksi ditambahkan
              {importResult.newAccounts > 0 && `, ${importResult.newAccounts} akun baru dibuat`}
              {importResult.newCategories > 0 && `, ${importResult.newCategories} kategori baru dibuat`}.
            </p>
          </div>
        )}

        {/* Preview before confirming */}
        {preview && (
          <div className="mt-2 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <p className="text-[var(--ink-muted)]">
                {preview.rows.length} dari {preview.totalRows} baris valid dan siap diimport
                {preview.errors.length > 0 && (
                  <span className="text-[var(--terracotta)]"> · {preview.errors.length} baris bermasalah</span>
                )}
              </p>
            </div>

            {preview.errors.length > 0 && (
              <div className="rounded-lg bg-[var(--terracotta)]/10 border border-[var(--terracotta)]/30 p-3 text-xs max-h-32 overflow-y-auto">
                {preview.errors.map((e) => (
                  <p key={e.row} className="text-[var(--terracotta)]">
                    Baris {e.row}: {e.messages.join(', ')}
                  </p>
                ))}
              </div>
            )}

            {preview.rows.length > 0 && (
              <div className="glass rounded-xl overflow-hidden">
                <div className="overflow-x-auto max-h-72 overflow-y-auto">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-[var(--bg-elevated)]">
                      <tr className="text-left text-[10px] uppercase tracking-widest text-[var(--ink-faint)] border-b border-[var(--surface-border)]">
                        <th className="px-3 py-2 font-normal">Tanggal</th>
                        <th className="px-3 py-2 font-normal">Jenis</th>
                        <th className="px-3 py-2 font-normal">Kategori</th>
                        <th className="px-3 py-2 font-normal">Akun</th>
                        <th className="px-3 py-2 font-normal text-right">Nominal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--surface-border)]">
                      {preview.rows.slice(0, 50).map((r, i) => (
                        <tr key={i}>
                          <td className="px-3 py-1.5 whitespace-nowrap">{formatDate(r.date)}</td>
                          <td
                            className={r.type === 'income' ? 'px-3 py-1.5 text-[var(--sage)]' : 'px-3 py-1.5 text-[var(--terracotta)]'}
                          >
                            {r.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                          </td>
                          <td className="px-3 py-1.5">{r.category || '—'}</td>
                          <td className="px-3 py-1.5">{r.account}</td>
                          <td className="px-3 py-1.5 text-right font-mono">{formatRupiah(r.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {preview.rows.length > 50 && (
                  <p className="text-[10px] text-[var(--ink-faint)] px-3 py-2">
                    Menampilkan 50 dari {preview.rows.length} baris.
                  </p>
                )}
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => setPreview(null)}
                className="flex-1 py-2.5 rounded-lg text-sm text-[var(--ink-muted)] border border-[var(--surface-border)] hover:bg-white/5 transition"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmImport}
                disabled={importing || preview.rows.length === 0}
                className="flex-1 py-2.5 rounded-lg text-sm bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition disabled:opacity-50"
              >
                {importing ? 'Mengimpor…' : `Import ${preview.rows.length} Transaksi`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
