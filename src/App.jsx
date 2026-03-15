import { useState, useEffect, useRef } from 'react'

const API = import.meta.env.VITE_API_URL || ''

function formatDuration(sec) {
  if (!sec) return ''
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

// ── Spinner ──────────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <div style={{
      width: 20, height: 20,
      border: '2px solid rgba(233,69,96,0.3)',
      borderTop: '2px solid #E94560',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
      display: 'inline-block',
      flexShrink: 0,
    }} />
  )
}

// ── Progress bar ─────────────────────────────────────────────────────────────
function ProgressBar({ value }) {
  return (
    <div style={{
      width: '100%',
      height: 6,
      background: 'rgba(255,255,255,0.07)',
      borderRadius: 999,
      overflow: 'hidden',
    }}>
      <div style={{
        height: '100%',
        width: `${value}%`,
        borderRadius: 999,
        background: 'linear-gradient(90deg, #E94560, #00D2FF, #E94560)',
        backgroundSize: '200% auto',
        animation: 'progress-shimmer 2s linear infinite',
        transition: 'width 0.3s ease',
      }} />
    </div>
  )
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [url, setUrl] = useState('')
  const [info, setInfo] = useState(null)
  const [loadingInfo, setLoadingInfo] = useState(false)
  const [infoError, setInfoError] = useState('')

  const [jobId, setJobId] = useState(null)
  const [jobStatus, setJobStatus] = useState(null)
  const pollRef = useRef(null)

  // Poll job status
  useEffect(() => {
    if (!jobId) return
    pollRef.current = setInterval(async () => {
      const res = await fetch(`${API}/status/${jobId}`)
      const data = await res.json()
      setJobStatus(data)
      if (data.status === 'done' || data.status === 'error') {
        clearInterval(pollRef.current)
      }
    }, 800)
    return () => clearInterval(pollRef.current)
  }, [jobId])

  async function handleSearch() {
    if (!url.trim()) return
    setInfo(null)
    setInfoError('')
    setJobId(null)
    setJobStatus(null)
    setLoadingInfo(true)
    try {
      const res = await fetch(`${API}/info`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      const data = await res.json()
      if (data.error) { setInfoError(data.error); return }
      setInfo(data)
    } catch (e) {
      setInfoError('Erro ao conectar com o servidor.')
    } finally {
      setLoadingInfo(false)
    }
  }

  async function handleDownload(tipo) {
    setJobId(null)
    setJobStatus(null)
    const res = await fetch(`${API}/download`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, tipo }),
    })
    const data = await res.json()
    setJobId(data.job_id)
    setJobStatus({ status: 'pending', progress: 0 })
  }

  const isDownloading = jobStatus && (jobStatus.status === 'pending' || jobStatus.status === 'downloading')
  const isDone = jobStatus?.status === 'done'
  const isError = jobStatus?.status === 'error'

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '40px 16px 80px',
      gap: 32,
    }}>

      {/* ── Header ── */}
      <header style={{
        textAlign: 'center',
        animation: 'fadeUp 0.6s ease both',
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 8,
        }}>
          {/* Logo icon */}
          <div style={{
            width: 44,
            height: 44,
            background: 'linear-gradient(135deg, #E94560, #c0304a)',
            borderRadius: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 22,
            boxShadow: '0 0 24px rgba(233,69,96,0.5)',
          }}>⚡</div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(28px, 5vw, 44px)',
            fontWeight: 900,
            letterSpacing: '0.06em',
            background: 'linear-gradient(90deg, #E94560 0%, #ff8fa0 50%, #00D2FF 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>WARPLOAD</h1>
        </div>
        <p style={{
          color: 'var(--text-muted)',
          fontSize: 14,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          fontWeight: 300,
        }}>Capturador do Cosmos</p>
      </header>

      {/* ── Search card ── */}
      <div style={{
        width: '100%',
        maxWidth: 680,
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: 'clamp(20px, 4vw, 40px)',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 0 40px rgba(233,69,96,0.08), 0 1px 0 rgba(255,255,255,0.04) inset',
        animation: 'fadeUp 0.6s ease 0.1s both',
      }}>
        <label style={{
          display: 'block',
          fontSize: 11,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
          marginBottom: 10,
          fontWeight: 500,
        }}>URL do Vídeo</label>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            value={url}
            onChange={e => setUrl(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="https://youtube.com/watch?v=..."
            style={{
              flex: 1,
              minWidth: 0,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(233,69,96,0.3)',
              borderRadius: 8,
              padding: '12px 16px',
              color: 'var(--text)',
              fontSize: 14,
              fontFamily: 'var(--font-body)',
              outline: 'none',
              transition: 'border-color 0.2s',
            }}
            onFocus={e => e.target.style.borderColor = '#E94560'}
            onBlur={e => e.target.style.borderColor = 'rgba(233,69,96,0.3)'}
          />
          <button
            onClick={handleSearch}
            disabled={loadingInfo || !url.trim()}
            style={{
              background: loadingInfo ? 'var(--red-dim)' : 'var(--red)',
              border: 'none',
              borderRadius: 8,
              padding: '12px 24px',
              color: '#fff',
              fontFamily: 'var(--font-display)',
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.1em',
              cursor: loadingInfo || !url.trim() ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              whiteSpace: 'nowrap',
              opacity: !url.trim() ? 0.5 : 1,
              transition: 'all 0.2s',
              boxShadow: '0 0 20px rgba(233,69,96,0.3)',
            }}
          >
            {loadingInfo ? <Spinner /> : '⬡'}
            BUSCAR
          </button>
        </div>

        {infoError && (
          <p style={{
            marginTop: 12,
            color: '#ff6b6b',
            fontSize: 13,
            padding: '10px 14px',
            background: 'rgba(255,107,107,0.1)',
            borderRadius: 6,
            border: '1px solid rgba(255,107,107,0.2)',
          }}>⚠ {infoError}</p>
        )}
      </div>

      {/* ── Video info card ── */}
      {info && (
        <div style={{
          width: '100%',
          maxWidth: 680,
          background: 'var(--surface)',
          border: '1px solid rgba(0,210,255,0.2)',
          borderRadius: 16,
          overflow: 'hidden',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 0 40px rgba(0,210,255,0.05)',
          animation: 'fadeUp 0.4s ease both',
        }}>
          {/* Thumbnail */}
          {info.thumbnail && (
            <div style={{ position: 'relative', width: '100%', paddingTop: '42%', overflow: 'hidden' }}>
              <img
                src={info.thumbnail}
                alt=""
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
              {/* Gradient overlay */}
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to bottom, transparent 50%, rgba(10,10,20,0.9) 100%)',
              }} />
              {info.duration && (
                <span style={{
                  position: 'absolute',
                  bottom: 12,
                  right: 12,
                  background: 'rgba(0,0,0,0.7)',
                  color: '#fff',
                  fontSize: 12,
                  fontFamily: 'var(--font-display)',
                  padding: '3px 8px',
                  borderRadius: 4,
                  letterSpacing: '0.05em',
                }}>{formatDuration(info.duration)}</span>
              )}
            </div>
          )}

          <div style={{ padding: '20px 24px 24px' }}>
            <h2 style={{
              fontSize: 'clamp(14px, 2.5vw, 18px)',
              fontWeight: 500,
              marginBottom: 6,
              lineHeight: 1.4,
            }}>{info.title}</h2>
            {info.uploader && (
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 20 }}>
                {info.uploader}
              </p>
            )}

            {/* Download buttons */}
            {!isDownloading && !isDone && (
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <button
                  onClick={() => handleDownload('video')}
                  style={{
                    flex: 1,
                    minWidth: 140,
                    background: 'linear-gradient(135deg, rgba(233,69,96,0.15), rgba(233,69,96,0.05))',
                    border: '1px solid rgba(233,69,96,0.4)',
                    borderRadius: 8,
                    padding: '13px 20px',
                    color: '#E94560',
                    fontFamily: 'var(--font-display)',
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(233,69,96,0.2)'; e.currentTarget.style.boxShadow = '0 0 20px rgba(233,69,96,0.2)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'linear-gradient(135deg, rgba(233,69,96,0.15), rgba(233,69,96,0.05))'; e.currentTarget.style.boxShadow = 'none' }}
                >
                  🎬 VÍDEO (MP4)
                </button>
                <button
                  onClick={() => handleDownload('audio')}
                  style={{
                    flex: 1,
                    minWidth: 140,
                    background: 'linear-gradient(135deg, rgba(0,210,255,0.15), rgba(0,210,255,0.05))',
                    border: '1px solid rgba(0,210,255,0.4)',
                    borderRadius: 8,
                    padding: '13px 20px',
                    color: '#00D2FF',
                    fontFamily: 'var(--font-display)',
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,210,255,0.2)'; e.currentTarget.style.boxShadow = '0 0 20px rgba(0,210,255,0.2)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'linear-gradient(135deg, rgba(0,210,255,0.15), rgba(0,210,255,0.05))'; e.currentTarget.style.boxShadow = 'none' }}
                >
                  🎵 ÁUDIO (MP3)
                </button>
              </div>
            )}

            {/* Progress */}
            {isDownloading && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: 13 }}>
                    <Spinner />
                    Capturando do cosmos...
                  </div>
                  <span style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 12,
                    color: '#E94560',
                    letterSpacing: '0.05em',
                  }}>
                    {Math.round(jobStatus.progress || 0)}%
                  </span>
                </div>
                <ProgressBar value={jobStatus.progress || 0} />
              </div>
            )}

            {/* Done */}
            {isDone && (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                padding: '16px',
                background: 'rgba(0,210,255,0.06)',
                border: '1px solid rgba(0,210,255,0.2)',
                borderRadius: 8,
              }}>
                <p style={{ color: '#00D2FF', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  ✦ Download concluído com êxito!
                </p>
                <a
                  href={`${API}${jobStatus.download_url}`}
                  download
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    background: 'linear-gradient(135deg, #00D2FF, #0099cc)',
                    color: '#0a0a14',
                    fontFamily: 'var(--font-display)',
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    padding: '13px 24px',
                    borderRadius: 8,
                    textDecoration: 'none',
                    boxShadow: '0 0 24px rgba(0,210,255,0.4)',
                    transition: 'all 0.2s',
                    alignSelf: 'flex-start',
                  }}
                >
                  ↓ BAIXAR ARQUIVO
                </a>
                <button
                  onClick={() => { setJobId(null); setJobStatus(null) }}
                  style={{
                    background: 'none',
                    border: '1px solid var(--border)',
                    borderRadius: 6,
                    padding: '8px 16px',
                    color: 'var(--text-muted)',
                    fontSize: 12,
                    cursor: 'pointer',
                    alignSelf: 'flex-start',
                    fontFamily: 'var(--font-body)',
                    letterSpacing: '0.05em',
                  }}
                >
                  ← Baixar em outro formato
                </button>
              </div>
            )}

            {/* Error */}
            {isError && (
              <div style={{
                padding: '14px 16px',
                background: 'rgba(255,80,80,0.08)',
                border: '1px solid rgba(255,80,80,0.25)',
                borderRadius: 8,
                color: '#ff6b6b',
                fontSize: 13,
              }}>
                ⚠ {jobStatus.error || 'Erro desconhecido.'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Footer ── */}
      <footer style={{
        marginTop: 'auto',
        color: 'var(--text-muted)',
        fontSize: 12,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        opacity: 0.5,
      }}>
        Warpload · {new Date().getFullYear()}
      </footer>
    </div>
  )
}