export default function ReceiptScanFAB({ onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="Scan struk belanja"
      className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[var(--gold)] text-black shadow-2xl flex items-center justify-center hover:bg-[var(--gold-soft)] active:scale-95 transition"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6">
        <path
          d="M4 8V6a2 2 0 012-2h2M4 16v2a2 2 0 002 2h2M20 8V6a2 2 0 00-2-2h-2M20 16v2a2 2 0 01-2 2h-2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="7" y="8" width="10" height="8" rx="2" strokeLinejoin="round" />
        <circle cx="12" cy="12" r="2" />
      </svg>
    </button>
  )
}
