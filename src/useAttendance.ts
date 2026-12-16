export function useAttendance() {
  const [data, setData] = useState<Attendance | null>(null)
  const [docUrl, setDocUrl] = useState<string | null>(null)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const busy = useRef(false)
  const lastTry = useRef(0)

  const refresh = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    lastTry.current = Date.now()
    setLoading(true)
    try {
      if (!navigator.onLine) throw new Error('Koneksi internet terputus.')
      let res: Response
      let bytes: ArrayBuffer
      try {
        res = await fetch(`/api/document?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(30000) })
        bytes = await res.arrayBuffer()
      } catch {
        throw new Error('Server tidak dapat dihubungi. Periksa koneksi internet Anda.')
      }
      if (!res.ok) {
        let code = ''
        try { code = JSON.parse(new TextDecoder().decode(bytes)).code } catch { /* bukan JSON */ }
        throw new Error(MESSAGES[code] ?? `Gagal mengambil dokumen (HTTP ${res.status}). Pastikan /api/document sudah aktif.`)
      }
      const head = new Uint8Array(bytes.slice(0, 2))
      if (head[0] !== 0x50 || head[1] !== 0x4b)
        throw new Error('Server tidak mengirim dokumen. Pastikan /api/document sudah aktif di hosting.')
      const parsed = await parseDocx(bytes)
      setData(parsed)
      setDocUrl(res.headers.get('X-Doc-Url'))
      setUpdatedAt(new Date())
      setError(null)
    } catch (e) {
      // Struktur gagal dibaca: buang data lama agar tidak dianggap masih sah.
      if (e instanceof TableError) {
        setData(null)
        setUpdatedAt(null)
      }
      setError(e instanceof Error ? e.message : 'Terjadi kesalahan tak terduga.')
    } finally {
      busy.current = false
      setLoading(false)
    }
  }, [])

  // ... (useEffect tetap sama) ...

  return { data, docUrl, updatedAt, error, loading, refresh }
}
