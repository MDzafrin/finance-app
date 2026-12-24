import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function Login() {
  const [mode, setMode] = useState('signin') // signin | signup
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    setBusy(true)
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        setInfo('Akun dibuat. Silakan cek email untuk verifikasi, lalu masuk.')
        setMode('signin')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl text-[var(--ink)] tracking-tight">Wealthline</h1>
          <p className="text-[var(--ink-muted)] text-sm mt-2">Pusat perencanaan keuangan pribadimu.</p>
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="flex gap-1 mb-6 rounded-lg bg-black/20 p-1">
            <button
              onClick={() => setMode('signin')}
              className={`flex-1 text-sm py-2 rounded-md transition ${mode === 'signin' ? 'bg-[var(--gold)] text-black font-medium' : 'text-[var(--ink-muted)]'}`}
            >
              Masuk
            </button>
            <button
              onClick={() => setMode('signup')}
              className={`flex-1 text-sm py-2 rounded-md transition ${mode === 'signup' ? 'bg-[var(--gold)] text-black font-medium' : 'text-[var(--ink-muted)]'}`}
            >
              Daftar
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--gold)] transition"
                placeholder="kamu@email.com"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--ink-muted)] block mb-1.5">Kata sandi</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black/20 border border-[var(--surface-border)] rounded-lg px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--gold)] transition"
                placeholder="••••••••"
              />
            </div>

            {error && <p className="text-[var(--terracotta)] text-xs">{error}</p>}
            {info && <p className="text-[var(--sage)] text-xs">{info}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-[var(--gold)] text-black font-medium text-sm py-2.5 rounded-lg hover:bg-[var(--gold-soft)] transition disabled:opacity-50"
            >
              {busy ? 'Memproses…' : mode === 'signin' ? 'Masuk' : 'Buat Akun'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
