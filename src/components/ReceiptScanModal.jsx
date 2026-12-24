import { useRef, useState } from 'react'
import { useFinance } from '../context/FinanceContext'
import { compressImage } from '../lib/imageUtils'
import { formatRupiah } from '../lib/format'

const emptyReview = null

export default function ReceiptScanModal({ open, onClose }) {
  const { accounts, categories, scanReceipt, saveReceiptItems } = useFinance()
  const cameraInputRef = useRef(null)
  const galleryInputRef = useRef(null)

  const [stage, setStage] = useState('capture') // capture | processing | review | error | success
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null) // object URL for the captured photo
  const [review, setReview] = useState(emptyReview) // { merchant, date, items: [...] }
  const [accountId, setAccountId] = useState('')
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState(null)

  const reset = () => {
    setStage('capture')
    setError('')
    setPreview(null)
    setReview(null)
    setResult(null)
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  const handleFile = async (file) => {
    if (!file) return
    setError('')
    setStage('processing')
    setPreview(URL.createObjectURL(file))
    try {
      const { base64, mediaType } = await compressImage(file)
      const data = await scanReceipt(base64, mediaType)
      const items = (data.items || []).map((it) => ({
        name: it.name || 'Item',
        price: Number(it.price) || 0,
        category: it.category_guess || 'Lainnya',
        include: true,
      }))
      setReview({
        merchant: data.merchant || '',
        date: data.date || new Date().toISOString().slice(0, 10),
        items,
      })
      setAccountId(accounts[0]?.id || '')
      setStage('review')
    } catch (err) {
      setError(err.message || 'Gagal membaca struk. Coba foto ulang dengan pencahayaan lebih baik.')
      setStage('error')
    }
  }

  const updateItem = (idx, patch) => {
    setReview((r) => ({ ...r, items: r.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)) }))
  }

  const removeItem = (idx) => {
    setReview((r) => ({ ...r, items: r.items.filter((_, i) => i !== idx) }))
  }

  const includedItems = review?.items?.filter((it) => it.include) || []
  const includedTotal = includedItems.reduce((a, it) => a + Number(it.price || 0), 0)

  const handleSave = async () => {
    if (!accountId) {
      setError('Pilih akun yang digunakan untuk membayar.')
      return
    }
    if (includedItems.length === 0) {
      setError('Tidak ada barang yang dipilih untuk disimpan.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const res = await saveReceiptItems(includedItems, accountId, review.date, review.merchant)
      setResult(res)
      setStage('success')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-6">
      <div className="rounded-2xl w-full max-w-lg bg-[var(--bg-elevated)] border border-[var(--surface-border)] shadow-2xl max-h-[88vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg text-[var(--ink)]">Scan Struk Belanja</h3>
            <button onClick={handleClose} className="text-[var(--ink-muted)] hover:text-[var(--ink)] transition">
              ✕
            </button>
          </div>

          {/* Stage: capture */}
          {stage === 'capture' && (
            <div className="space-y-3">
              <p className="text-sm text-[var(--ink-muted)]">
                Foto struk belanjamu, AI akan membaca daftar barang dan harganya secara otomatis.
              </p>
              <button
                onClick={() => cameraInputRef.current?.click()}
                className="w-full py-3 rounded-lg bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition"
              >
                📷 Ambil Foto
              </button>
              <button
                onClick={() => galleryInputRef.current?.click()}
                className="w-full py-3 rounded-lg border border-[var(--surface-border)] text-[var(--ink-muted)] hover:bg-white/5 transition"
              >
                Pilih dari Galeri
              </button>
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </div>
          )}

          {/* Stage: processing */}
          {stage === 'processing' && (
            <div className="text-center py-8">
              {preview && (
                <img src={preview} alt="Struk" className="max-h-48 mx-auto rounded-lg mb-4 opacity-70" />
              )}
              <p className="text-sm text-[var(--ink-muted)] animate-pulse">Membaca struk…</p>
            </div>
          )}

          {/* Stage: error */}
          {stage === 'error' && (
            <div className="space-y-3">
              <p className="text-sm text-[var(--terracotta)]">{error}</p>
              <button
                onClick={reset}
                className="w-full py-2.5 rounded-lg bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {/* Stage: review */}
          {stage === 'review' && review && (
            <div className="space-y-4">
              {review.merchant && <p className="text-sm text-[var(--ink)]">{review.merchant}</p>}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Tanggal</label>
                  <input
                    type="date"
                    value={review.date}
                    onChange={(e) => setReview((r) => ({ ...r, date: e.target.value }))}
                    className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
                  />
                </div>
                <div>
                  <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Bayar dari akun</label>
                  <select
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--gold)] transition"
                  >
                    <option value="">— Pilih —</option>
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <p className="text-xs text-[var(--ink-muted)] mb-2">
                  Periksa &amp; edit dulu sebelum disimpan ({includedItems.length} barang dipilih)
                </p>
                <ul className="space-y-2 max-h-64 overflow-y-auto">
                  {review.items.map((item, idx) => (
                    <li
                      key={idx}
                      className={`flex items-center gap-2 rounded-lg border border-[var(--surface-border)] p-2 ${
                        !item.include ? 'opacity-40' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={item.include}
                        onChange={(e) => updateItem(idx, { include: e.target.checked })}
                        className="shrink-0"
                      />
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => updateItem(idx, { name: e.target.value })}
                        className="flex-1 min-w-0 bg-black/20 border border-[var(--surface-border)] rounded-md px-2 py-1.5 text-xs outline-none focus:border-[var(--gold)] transition"
                      />
                      <input
                        type="text"
                        value={item.category}
                        onChange={(e) => updateItem(idx, { category: e.target.value })}
                        list="receipt-categories"
                        className="w-24 shrink-0 bg-black/20 border border-[var(--surface-border)] rounded-md px-2 py-1.5 text-xs outline-none focus:border-[var(--gold)] transition"
                      />
                      <input
                        type="number"
                        value={item.price}
                        onChange={(e) => updateItem(idx, { price: e.target.value })}
                        className="w-24 shrink-0 bg-black/20 border border-[var(--surface-border)] rounded-md px-2 py-1.5 text-xs outline-none focus:border-[var(--gold)] transition font-mono"
                      />
                      <button
                        onClick={() => removeItem(idx)}
                        className="shrink-0 text-[var(--terracotta)] text-xs px-1"
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
                <datalist id="receipt-categories">
                  {categories
                    .filter((c) => c.type === 'expense')
                    .map((c) => (
                      <option key={c.id} value={c.name} />
                    ))}
                </datalist>
              </div>

              <div className="flex justify-between text-sm border-t border-[var(--surface-border)] pt-3">
                <span className="text-[var(--ink-muted)]">Total dipilih</span>
                <span className="font-mono text-[var(--gold-soft)]">{formatRupiah(includedTotal)}</span>
              </div>

              {error && <p className="text-[var(--terracotta)] text-xs">{error}</p>}

              <div className="flex gap-2">
                <button
                  onClick={reset}
                  className="flex-1 py-2.5 rounded-lg text-sm text-[var(--ink-muted)] border border-[var(--surface-border)] hover:bg-white/5 transition"
                >
                  Foto Ulang
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-lg text-sm bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition disabled:opacity-50"
                >
                  {saving ? 'Menyimpan…' : `Simpan ${includedItems.length} Transaksi`}
                </button>
              </div>
            </div>
          )}

          {/* Stage: success */}
          {stage === 'success' && result && (
            <div className="text-center py-6 space-y-4">
              <p className="text-[var(--sage)] text-2xl">✓</p>
              <p className="text-sm text-[var(--ink)]">
                {result.inserted} transaksi berhasil disimpan dari struk ini.
              </p>
              <button
                onClick={handleClose}
                className="w-full py-2.5 rounded-lg bg-[var(--gold)] text-black font-medium hover:bg-[var(--gold-soft)] transition"
              >
                Selesai
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
