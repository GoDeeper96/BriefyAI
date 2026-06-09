import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  makeStyles, tokens,
  Button, Input, Select, Field, Text, Switch,
} from '@fluentui/react-components'
import { FolderOpenRegular, MicRegular, Speaker1Regular } from '@fluentui/react-icons'

const MIME_CANDIDATES = [
  'audio/webm;codecs=opus', 'audio/webm',
  'audio/mp4;codecs=mp4a.40.2', 'audio/mp4',
  'audio/ogg;codecs=opus',
]

function detectMimeType() {
  for (const m of MIME_CANDIDATES) {
    if (MediaRecorder.isTypeSupported(m)) return m
  }
  return ''
}

function formatTime(s) {
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

const useStyles = makeStyles({
  page: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px 24px 32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  card: {
    backgroundColor: tokens.colorNeutralBackground2,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusLarge,
    padding: '18px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
  },
  cardTitle: {
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.9px',
    color: tokens.colorNeutralForeground3,
  },
  pathRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    color: tokens.colorNeutralForeground3,
    fontSize: '11px',
  },
  pathText: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    maxWidth: '260px',
    fontFamily: 'Menlo, Consolas, monospace',
    fontSize: '11px',
  },
  openBtn: {
    background: 'none',
    border: 'none',
    color: tokens.colorBrandForeground1,
    fontSize: '11px',
    cursor: 'pointer',
    padding: '2px 4px',
    borderRadius: tokens.borderRadiusMedium,
    ':hover': { backgroundColor: tokens.colorBrandBackground2 },
  },
  audioSources: {
    display: 'flex',
    gap: '28px',
    justifyContent: 'center',
    padding: '4px 0',
  },
  sourceToggle: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    minWidth: '130px',
  },
  toggleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    color: tokens.colorNeutralForeground2,
  },
  meter: {
    width: '120px',
    height: '4px',
    backgroundColor: tokens.colorNeutralStroke2,
    borderRadius: '2px',
    overflow: 'hidden',
  },
  meterBar: {
    height: '100%',
    backgroundColor: '#22c55e',
    borderRadius: '2px',
    transition: 'width 0.05s linear',
  },
  preFields: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  fieldRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '2px 4px',
  },
  fieldLabel: {
    fontSize: '12px',
    fontWeight: '500',
    color: tokens.colorNeutralForeground3,
    width: '48px',
    flexShrink: 0,
  },
  recordCenter: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 0 4px',
  },
  timer: {
    fontSize: '28px',
    fontWeight: '700',
    letterSpacing: '3px',
    color: tokens.colorNeutralForeground1,
    fontVariantNumeric: 'tabular-nums',
  },
  timerLimit: {
    fontSize: '11px',
    color: tokens.colorNeutralForeground3,
    letterSpacing: '0.5px',
    fontVariantNumeric: 'tabular-nums',
  },
  recordBtnRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  recordBtn: {
    width: '72px',
    height: '72px',
    borderRadius: '50%',
    border: 'none',
    backgroundColor: '#ef4444',
    color: 'white',
    fontSize: '26px',
    cursor: 'pointer',
    transition: 'transform 0.15s, box-shadow 0.2s, background 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    ':hover': {
      transform: 'scale(1.06)',
      boxShadow: '0 0 22px rgba(239,68,68,0.4)',
    },
    ':disabled': { opacity: 0.4, cursor: 'not-allowed', transform: 'none' },
  },
  recordBtnRecording: {
    backgroundColor: tokens.colorNeutralBackground3,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground4,
      transform: 'scale(1.04)',
      boxShadow: 'none',
    },
  },
  recordBtnPaused: {
    backgroundColor: '#f59e0b',
    boxShadow: '0 0 18px rgba(245,158,11,0.4)',
  },
  pauseBtn: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    border: `2px solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorNeutralBackground3,
    color: tokens.colorNeutralForeground1,
    fontSize: '16px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
    ':hover': {
      borderColor: tokens.colorBrandStroke1,
      color: tokens.colorBrandForeground1,
      transform: 'scale(1.08)',
    },
  },
  statusText: {
    fontSize: '13px',
    color: tokens.colorNeutralForeground3,
  },
  hint: {
    fontSize: '11px',
    color: tokens.colorNeutralForeground4,
    textAlign: 'center',
    maxWidth: '340px',
    lineHeight: '1.4',
  },
})

export default function RecordPage({ profiles, appSettings, recordingsDir, onNavigate, onReviewTrigger }) {
  const styles = useStyles()

  // Recording state
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [useMic, setUseMic] = useState(true)
  const [useSystem, setUseSystem] = useState(true)
  const [recordingName, setRecordingName] = useState('')
  const [selectedProfile, setSelectedProfile] = useState(appSettings.default_profile_id || '')
  const [limitMinutes, setLimitMinutes] = useState('')
  const [seconds, setSeconds] = useState(0)
  const [maxSecs, setMaxSecs] = useState(null)
  const [status, setStatus] = useState('Listo para grabar')
  const [micLevel, setMicLevel] = useState(0)
  const [sysLevel, setSysLevel] = useState(0)

  // Refs for audio (non-reactive, mutation-only)
  const recorderRef = useRef(null)
  const audioCtxRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const secsRef = useRef(0)
  const maxSecsRef = useRef(null)
  const mimeRef = useRef('')
  const micGainRef = useRef(null)
  const sysGainRef = useRef(null)
  const micAnalRef = useRef(null)
  const sysAnalRef = useRef(null)
  const micFrameRef = useRef(null)
  const sysFrameRef = useRef(null)
  const previewCtxRef = useRef(null)
  const micBarRef = useRef(null)
  const sysBarRef = useRef(null)

  // Sync default profile from settings
  useEffect(() => {
    if (appSettings.default_profile_id) setSelectedProfile(appSettings.default_profile_id)
  }, [appSettings.default_profile_id])

  // Preview meters on mount
  useEffect(() => {
    startPreview()
    return () => stopPreview()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function animateMeter(analyser, barEl, setLevel) {
    const data = new Uint8Array(analyser.frequencyBinCount)
    function draw() {
      const frame = requestAnimationFrame(draw)
      if (barEl === micBarRef) micFrameRef.current = frame
      else sysFrameRef.current = frame
      analyser.getByteFrequencyData(data)
      const avg = data.reduce((a, b) => a + b, 0) / data.length
      const pct = Math.min(100, (avg / 128) * 100)
      if (barEl.current) barEl.current.style.width = pct + '%'
    }
    draw()
  }

  function stopMicMeter() {
    if (micFrameRef.current) { cancelAnimationFrame(micFrameRef.current); micFrameRef.current = null }
    if (micBarRef.current) micBarRef.current.style.width = '0%'
  }

  function stopSysMeter() {
    if (sysFrameRef.current) { cancelAnimationFrame(sysFrameRef.current); sysFrameRef.current = null }
    if (sysBarRef.current) sysBarRef.current.style.width = '0%'
  }

  async function startPreview() {
    if (previewCtxRef.current) return
    try {
      previewCtxRef.current = new AudioContext()
      if (useMic) {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
        micAnalRef.current = previewCtxRef.current.createAnalyser()
        micAnalRef.current.fftSize = 256
        previewCtxRef.current.createMediaStreamSource(s).connect(micAnalRef.current)
        animateMeter(micAnalRef.current, micBarRef, setMicLevel)
      }
      if (useSystem) {
        const sources = await window.electronAPI.getSources()
        const ds = await navigator.mediaDevices.getUserMedia({
          audio: { mandatory: { chromeMediaSource: 'desktop', chromeMediaSourceId: sources[0].id } },
          video: { mandatory: { chromeMediaSource: 'desktop', chromeMediaSourceId: sources[0].id, maxWidth: 1, maxHeight: 1, maxFrameRate: 1 } }
        })
        ds.getVideoTracks().forEach(t => t.stop())
        if (ds.getAudioTracks().length > 0) {
          sysAnalRef.current = previewCtxRef.current.createAnalyser()
          sysAnalRef.current.fftSize = 256
          previewCtxRef.current.createMediaStreamSource(new MediaStream(ds.getAudioTracks())).connect(sysAnalRef.current)
          animateMeter(sysAnalRef.current, sysBarRef, setSysLevel)
        }
      }
    } catch (err) {
      console.warn('[BriefyAI] Preview meters:', err.message)
    }
  }

  function stopPreview() {
    stopMicMeter()
    stopSysMeter()
    if (previewCtxRef.current) { previewCtxRef.current.close(); previewCtxRef.current = null }
    micAnalRef.current = null
    sysAnalRef.current = null
  }

  function startTimer(maxS) {
    secsRef.current = 0
    setSeconds(0)
    maxSecsRef.current = maxS
    setMaxSecs(maxS)
    timerRef.current = setInterval(() => {
      secsRef.current++
      setSeconds(secsRef.current)
      if (maxSecsRef.current && secsRef.current >= maxSecsRef.current) {
        stopRecording()
        setStatus('Grabación detenida automáticamente (límite alcanzado)')
      }
    }, 1000)
  }

  function stopTimer() {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    setSeconds(0)
    setMaxSecs(null)
  }

  async function getMixedStream() {
    if (!useMic && !useSystem) throw new Error('Activa al menos una fuente de audio.')
    stopPreview()
    audioCtxRef.current = new AudioContext()
    const dest = audioCtxRef.current.createMediaStreamDestination()

    if (useSystem) {
      const sources = await window.electronAPI.getSources()
      const ds = await navigator.mediaDevices.getUserMedia({
        audio: { mandatory: { chromeMediaSource: 'desktop', chromeMediaSourceId: sources[0].id } },
        video: { mandatory: { chromeMediaSource: 'desktop', chromeMediaSourceId: sources[0].id, maxWidth: 1, maxHeight: 1, maxFrameRate: 1 } }
      })
      ds.getVideoTracks().forEach(t => t.stop())
      const tracks = ds.getAudioTracks()
      if (!tracks.length) throw new Error('No se capturó audio del sistema.')
      const src = audioCtxRef.current.createMediaStreamSource(new MediaStream(tracks))
      sysAnalRef.current = audioCtxRef.current.createAnalyser(); sysAnalRef.current.fftSize = 256
      sysGainRef.current = audioCtxRef.current.createGain()
      src.connect(sysAnalRef.current)
      src.connect(sysGainRef.current)
      sysGainRef.current.connect(dest)
      animateMeter(sysAnalRef.current, sysBarRef, setSysLevel)
    }

    if (useMic) {
      try {
        const ms = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
        micAnalRef.current = audioCtxRef.current.createAnalyser(); micAnalRef.current.fftSize = 256
        micGainRef.current = audioCtxRef.current.createGain()
        const src = audioCtxRef.current.createMediaStreamSource(ms)
        src.connect(micAnalRef.current)
        src.connect(micGainRef.current)
        micGainRef.current.connect(dest)
        animateMeter(micAnalRef.current, micBarRef, setMicLevel)
      } catch (err) {
        console.warn('[BriefyAI] Mic unavailable:', err.message)
      }
    }

    return dest.stream
  }

  async function startRecording() {
    setStatus('Iniciando captura...')
    let stream
    try {
      stream = await getMixedStream()
    } catch (err) {
      setStatus(`No se pudo acceder al audio: ${err.message}`)
      startPreview()
      return
    }

    chunksRef.current = []
    mimeRef.current = detectMimeType()

    let recorder
    try {
      recorder = new MediaRecorder(stream, mimeRef.current ? { mimeType: mimeRef.current } : {})
    } catch (err) {
      setStatus(`Error al iniciar grabación: ${err.message}`)
      startPreview()
      return
    }

    recorder.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
    recorder.onstop = handleStop
    recorder.start(1000)
    recorderRef.current = recorder

    const perMin = limitMinutes ? parseInt(limitMinutes, 10) : null
    let maxS = perMin ? perMin * 60 : null
    if (!maxS && appSettings.max_recording_minutes) {
      maxS = appSettings.max_recording_minutes * 60
    }

    setIsRecording(true)
    setIsPaused(false)
    startTimer(maxS)
    setStatus(maxS ? `Grabando... (límite: ${formatTime(maxS)})` : 'Grabando...')
  }

  function pauseRecording() {
    if (!recorderRef.current || recorderRef.current.state !== 'recording') return
    recorderRef.current.pause()
    setIsPaused(true)
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    setStatus(`En pausa — ${formatTime(secsRef.current)} grabados`)
  }

  function resumeRecording() {
    if (!recorderRef.current || recorderRef.current.state !== 'paused') return
    recorderRef.current.resume()
    setIsPaused(false)
    timerRef.current = setInterval(() => {
      secsRef.current++
      setSeconds(secsRef.current)
      if (maxSecsRef.current && secsRef.current >= maxSecsRef.current) {
        stopRecording()
        setStatus('Grabación detenida automáticamente (límite alcanzado)')
      }
    }, 1000)
    setStatus('Grabando...')
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop()
      recorderRef.current.stream.getTracks().forEach(t => t.stop())
    }
    stopMicMeter()
    stopSysMeter()
    if (audioCtxRef.current) { audioCtxRef.current.close(); audioCtxRef.current = null }
    micGainRef.current = null
    sysGainRef.current = null
    stopTimer()
    setIsRecording(false)
    setIsPaused(false)
    setStatus('Procesando...')
  }

  async function handleStop() {
    const mime = mimeRef.current || 'audio/webm'
    const blob = new Blob(chunksRef.current, { type: mime })
    const elapsed = secsRef.current
    setStatus('Guardando y enviando a transcripción...')

    if (elapsed >= 600) {
      window.electronAPI.markReviewTriggered().then(async () => {
        const s = await window.electronAPI.getReviewStatus()
        if (s.ok && s.triggered && !s.submitted) onReviewTrigger?.()
      })
    }

    const name = recordingName.trim()
    setRecordingName('')
    setLimitMinutes('')

    const buf = await blob.arrayBuffer()
    const res = await window.electronAPI.transcribeAudio(buf, selectedProfile || null, mime)

    if (!res.ok) {
      setStatus(`Error: ${res.error}`)
      startPreview()
      return
    }

    setStatus('Transcripción en cola — puedes grabar otra reunión.')
    setTimeout(() => setStatus('Listo para grabar'), 5000)
    startPreview()
  }

  function toggleMicSource(checked) {
    setUseMic(checked)
    if (isRecording && micGainRef.current) {
      micGainRef.current.gain.value = checked ? 1 : 0
      return
    }
    stopPreview()
    if (!isRecording) setTimeout(startPreview, 100)
  }

  function toggleSysSource(checked) {
    setUseSystem(checked)
    if (isRecording && sysGainRef.current) {
      sysGainRef.current.gain.value = checked ? 1 : 0
      return
    }
    stopPreview()
    if (!isRecording) setTimeout(startPreview, 100)
  }

  const recordBtnClass = [
    styles.recordBtn,
    isRecording && !isPaused && styles.recordBtnRecording,
    isPaused && styles.recordBtnPaused,
  ].filter(Boolean).join(' ')

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h2 className={styles.cardTitle}>Nueva grabación</h2>
          <div className={styles.pathRow}>
            <FolderOpenRegular style={{ fontSize: '12px' }} />
            <span className={styles.pathText}>{recordingsDir || 'Cargando...'}</span>
            <button
              className={styles.openBtn}
              onClick={() => window.electronAPI.openRecordingsFolder()}
            >
              Abrir ↗
            </button>
          </div>
        </div>

        {/* Audio sources */}
        <div className={styles.audioSources}>
          <div className={styles.sourceToggle}>
            <div className={styles.toggleRow}>
              <MicRegular style={{ fontSize: '14px' }} />
              <Switch
                checked={useMic}
                onChange={(_, d) => toggleMicSource(d.checked)}
                label="Micrófono"
              />
            </div>
            <div className={styles.meter}>
              <div ref={micBarRef} className={styles.meterBar} style={{ width: '0%' }} />
            </div>
          </div>
          <div className={styles.sourceToggle}>
            <div className={styles.toggleRow}>
              <Speaker1Regular style={{ fontSize: '14px' }} />
              <Switch
                checked={useSystem}
                onChange={(_, d) => toggleSysSource(d.checked)}
                label="Sistema"
              />
            </div>
            <div className={styles.meter}>
              <div ref={sysBarRef} className={styles.meterBar} style={{ width: '0%' }} />
            </div>
          </div>
        </div>

        {/* Pre-recording fields */}
        {!isRecording && (
          <div className={styles.preFields}>
            <div className={styles.fieldRow}>
              <span className={styles.fieldLabel}>Nombre</span>
              <Input
                style={{ flex: 1, fontSize: '12px' }}
                placeholder="Ej: Reunión de producto (opcional)"
                value={recordingName}
                onChange={(_, d) => setRecordingName(d.value)}
                maxLength={80}
              />
            </div>
            <div className={styles.fieldRow}>
              <span className={styles.fieldLabel}>Perfil</span>
              <Select
                style={{ flex: 1, fontSize: '12px' }}
                value={selectedProfile}
                onChange={(_, d) => setSelectedProfile(d.value)}
              >
                <option value="">Default (sin perfil)</option>
                {profiles.map(p => (
                  <option key={p.id} value={p.id}>
                    {(p.track ? `[${p.track}] ` : '') + p.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className={styles.fieldRow}>
              <span className={styles.fieldLabel}>Límite</span>
              <Select
                style={{ flex: 1, fontSize: '12px' }}
                value={limitMinutes}
                onChange={(_, d) => setLimitMinutes(d.value)}
              >
                <option value="">Sin límite (usar configuración)</option>
                <option value="30">30 minutos</option>
                <option value="60">1 hora</option>
                <option value="90">1 hora 30 min</option>
                <option value="120">2 horas</option>
                <option value="180">3 horas</option>
                <option value="240">4 horas</option>
              </Select>
            </div>
          </div>
        )}

        {/* Record center */}
        <div className={styles.recordCenter}>
          {isRecording && (
            <>
              <div className={styles.timer}>{formatTime(seconds)}</div>
              {maxSecs && (
                <div className={styles.timerLimit}>
                  -{formatTime(maxSecs - seconds)} restantes
                </div>
              )}
            </>
          )}

          <div className={styles.recordBtnRow}>
            <button
              className={recordBtnClass}
              onClick={() => isRecording ? stopRecording() : startRecording()}
            >
              {isRecording ? '■' : '●'}
            </button>
            {isRecording && (
              <button
                className={styles.pauseBtn}
                onClick={() => isPaused ? resumeRecording() : pauseRecording()}
                title={isPaused ? 'Reanudar' : 'Pausar'}
              >
                {isPaused ? '▶' : '⏸'}
              </button>
            )}
          </div>

          <span className={styles.statusText}>{status}</span>
          <span className={styles.hint}>
            Solo una grabación a la vez — múltiples transcripciones en paralelo.
          </span>
        </div>
      </div>
    </div>
  )
}
