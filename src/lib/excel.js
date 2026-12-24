import * as XLSX from 'xlsx'

const TX_HEADERS = ['Tanggal', 'Jenis', 'Nominal', 'Kategori', 'Akun', 'Catatan']

// ---- EXPORT ----

export function exportToExcel({ transactions, accounts, categories, projects, projectItems }) {
  const wb = XLSX.utils.book_new()

  const catName = (id) => categories.find((c) => c.id === id)?.name || ''
  const accName = (id) => accounts.find((a) => a.id === id)?.name || ''
  const projName = (id) => projects.find((p) => p.id === id)?.name || ''

  // Transactions sheet — human-readable, matches the import template exactly
  const txRows = [...transactions]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((tx) => ({
      Tanggal: tx.date,
      Jenis: tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      Nominal: Number(tx.amount),
      Kategori: catName(tx.category_id),
      Akun: accName(tx.account_id),
      Catatan: tx.note || '',
    }))
  const txSheet = XLSX.utils.json_to_sheet(txRows, { header: TX_HEADERS })
  txSheet['!cols'] = [{ wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 16 }, { wch: 14 }, { wch: 30 }]
  XLSX.utils.book_append_sheet(wb, txSheet, 'Transaksi')

  // Accounts sheet
  const accRows = accounts.map((a) => ({
    Nama: a.name,
    Jenis: a.type,
    'Saldo Awal': Number(a.initial_balance || 0),
  }))
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(accRows), 'Akun')

  // Categories sheet
  const catRows = categories.map((c) => ({
    Nama: c.name,
    Jenis: c.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
  }))
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(catRows), 'Kategori')

  // Projects sheet
  const projRows = projects.map((p) => ({ Nama: p.name }))
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(projRows), 'Project')

  // Project items sheet
  const itemRows = projectItems.map((it) => ({
    Project: projName(it.project_id),
    Barang: it.name,
    'Estimasi Harga': Number(it.estimated_price || 0),
    Prioritas: it.priority,
    Status: it.status === 'bought' ? 'Sudah Dibeli' : 'Belum Dibeli',
  }))
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(itemRows), 'Barang Project')

  const filename = `wealthline-export-${new Date().toISOString().slice(0, 10)}.xlsx`
  XLSX.writeFile(wb, filename)
}

export function downloadImportTemplate() {
  const wb = XLSX.utils.book_new()
  const example = [
    {
      Tanggal: '2026-07-01',
      Jenis: 'Pemasukan',
      Nominal: 5000000,
      Kategori: 'Gaji',
      Akun: 'BCA',
      Catatan: 'Gaji bulan Juli',
    },
    {
      Tanggal: '2026-07-03',
      Jenis: 'Pengeluaran',
      Nominal: 50000,
      Kategori: 'Makanan',
      Akun: 'Tunai',
      Catatan: 'Makan siang',
    },
  ]
  const sheet = XLSX.utils.json_to_sheet(example, { header: TX_HEADERS })
  sheet['!cols'] = [{ wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 16 }, { wch: 14 }, { wch: 30 }]
  XLSX.utils.book_append_sheet(wb, sheet, 'Transaksi')
  XLSX.writeFile(wb, 'wealthline-template-import.xlsx')
}

// ---- IMPORT ----

// Parses an uploaded workbook's "Transaksi" sheet (or first sheet if not found)
// into normalized rows + validation errors, without touching the database yet.
export async function parseImportFile(file) {
  const buffer = await file.arrayBuffer()
  const wb = XLSX.read(buffer, { type: 'array', cellDates: false })

  const sheetName = wb.SheetNames.find((n) => n.toLowerCase().includes('transaksi')) || wb.SheetNames[0]
  const sheet = wb.Sheets[sheetName]
  const raw = XLSX.utils.sheet_to_json(sheet, { defval: '' })

  const rows = []
  const errors = []

  raw.forEach((r, idx) => {
    const rowNum = idx + 2 // account for header row
    const dateRaw = r['Tanggal']
    const jenisRaw = String(r['Jenis'] || '').trim().toLowerCase()
    const nominalRaw = r['Nominal']
    const kategori = String(r['Kategori'] || '').trim()
    const akun = String(r['Akun'] || '').trim()
    const catatan = String(r['Catatan'] || '').trim()

    const rowErrors = []

    let date = normalizeDate(dateRaw)
    if (!date) rowErrors.push('Tanggal tidak valid')

    let type = null
    if (jenisRaw.startsWith('pemasukan') || jenisRaw === 'income') type = 'income'
    else if (jenisRaw.startsWith('pengeluaran') || jenisRaw === 'expense') type = 'expense'
    else rowErrors.push('Jenis harus "Pemasukan" atau "Pengeluaran"')

    const amount = Number(nominalRaw)
    if (!amount || amount <= 0) rowErrors.push('Nominal harus angka lebih besar dari 0')

    if (!akun) rowErrors.push('Akun wajib diisi')

    if (rowErrors.length > 0) {
      errors.push({ row: rowNum, messages: rowErrors })
    } else {
      rows.push({ date, type, amount, category: kategori || null, account: akun, note: catatan || null })
    }
  })

  return { rows, errors, totalRows: raw.length, sheetName }
}

function normalizeDate(value) {
  if (!value) return null
  if (typeof value === 'string') {
    // Accept YYYY-MM-DD directly
    if (/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) return value.trim()
    const parsed = new Date(value)
    if (!isNaN(parsed)) return parsed.toISOString().slice(0, 10)
    return null
  }
  if (typeof value === 'number') {
    // Excel serial date
    const parsed = XLSX.SSF.parse_date_code(value)
    if (!parsed) return null
    const mm = String(parsed.m).padStart(2, '0')
    const dd = String(parsed.d).padStart(2, '0')
    return `${parsed.y}-${mm}-${dd}`
  }
  return null
}
