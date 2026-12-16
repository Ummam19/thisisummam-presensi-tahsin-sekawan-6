import { useState } from 'react'
import { REFRESH_MINUTES, useAttendance } from './useAttendance'
import { AttendanceTable } from './components/AttendanceTable'
import { RecapGrid } from './components/RecapGrid'

const formatTime = (d: Date) =>
  d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' })

function useTheme() {
  const [light, setLight] = useState(() => document.documentElement.classList.contains('light'))
  const set = (value: boolean) => {
    document.documentElement.classList.toggle('light', value)
    try { localStorage.setItem('theme', value ? 'light' : 'dark') } catch { /* diblokir */ }
    setLight(value)
  }
  return [light, set] as const
}

export default function App() {
  const { data, updatedAt, error, loading, refresh } = useAttendance()
  const [light, setLight] = useTheme()

  return (
    <main className="app">
      <header className="topbar">
        <div>
          <h1 className="brand-name">Presensi Tahsin Sekawan 6</h1>
          <p className="brand-sub" role="status">
            {updatedAt ? `Terakhir diperbarui: ${formatTime(updatedAt)}` : 'Belum ada data yang berhasil dimuat'}
          </p>
        </div>
        <div className="controls">
          <button className="format-btn" onClick={refresh} disabled={loading}>
            <span className={loading ? 'spin' : undefined} aria-hidden="true">↻</span>{' '}
            {loading ? 'Memuat…' : 'Refresh'}
          </button>
          <div className="theme-switch" role="group" aria-label="Tema">
            <button className={`theme-btn ${!light ? 'is-active' : ''}`} onClick={() => setLight(false)} aria-pressed={!light} aria-label="Mode gelap">☾</button>
            <button className={`theme-btn ${light ? 'is-active' : ''}`} onClick={() => setLight(true)} aria-pressed={light} aria-label="Mode terang">☀</button>
          </div>
        </div>
      </header>

      {error && (
        <section className="panel notice is-error" role="alert">
          <h2>{data ? 'Data belum berhasil diperbarui' : 'Data tidak dapat ditampilkan'}</h2>
          <p>{error}</p>
          {data && updatedAt && <p>Yang tampil di bawah adalah data lama per {formatTime(updatedAt)}.</p>}
          <button className="action" onClick={refresh} disabled={loading}>Coba lagi</button>
        </section>
      )}

      {!data && loading && !error && <section className="panel notice">Mengambil dokumen…</section>}

      {data && (
        <>
          {data.warnings.length > 0 && (
            <section className="panel notice">
              <h2>Perlu diperiksa</h2>
              <ul>{data.warnings.map((w, i) => <li key={i}>{w}</li>)}</ul>
            </section>
          )}
          <section className="panel">
            {data.titles.map((t, i) => <p className="doc-title" key={i}>{t}</p>)}
            <AttendanceTable data={data} />
          </section>
          <section>
            <h2 className="section-title">Rekapitulasi Kehadiran</h2>
            <p className="hint">
              {data.recaps.length} peserta · {data.sessions} kolom presensi per peserta · setiap kolom dihitung satu kali
            </p>
            <RecapGrid recaps={data.recaps} />
          </section>
        </>
      )}

     export default function App() {
  const { data, docUrl, updatedAt, error, loading, refresh } = useAttendance()
  const [light, setLight] = useTheme()

  // ... (bagian header dan section lainnya tetap sama) ...

      <footer className="hint">
        <p style={{ margin: '0 0 4px' }}>
          Sumber data: Google Docs (hanya baca). Diperiksa otomatis tiap {REFRESH_MINUTES} menit; perubahan di dokumen bisa memerlukan waktu untuk muncul.
        </p>
        {docUrl && (
          <p style={{ margin: 0 }}>
            Sumber dokumen{' '}
            <a
              href={docUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="doc-link"
            >
              klik di sini
            </a>
          </p>
        )}
      </footer>
    </main>
  )
}
