import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  makeStyles, tokens,
  Button, Input, Select, Textarea, Tab, TabList, Spinner, Text,
} from '@fluentui/react-components'
import {
  ArrowUploadRegular, AddRegular, DeleteRegular,
  ArrowCounterclockwiseRegular, SaveRegular, CopyRegular,
  ArrowDownloadRegular, SendRegular,
} from '@fluentui/react-icons'

const useStyles = makeStyles({
  layout: {
    display: 'grid',
    gridTemplateColumns: '240px 1fr',
    height: '100%',
    overflow: 'hidden',
  },
  sidebar: {
    borderRight: `1px solid ${tokens.colorNeutralStroke2}`,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    backgroundColor: tokens.colorNeutralBackground1,
  },
  sidebarHeader: {
    padding: '12px 14px 10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    flexShrink: 0,
  },
  sidebarTitle: {
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.9px',
    color: tokens.colorNeutralForeground3,
  },
  sidebarActions: {
    display: 'flex',
    gap: '4px',
    alignItems: 'center',
  },
  jobList: {
    flex: 1,
    overflowY: 'auto',
    padding: '8px',
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
  },
  emptyMsg: {
    fontSize: '12px',
    color: tokens.colorNeutralForeground4,
    textAlign: 'center',
    padding: '24px 12px',
    lineHeight: '1.6',
  },
  jobItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 10px',
    borderRadius: tokens.borderRadiusMedium,
    cursor: 'pointer',
    transition: 'background 0.12s',
    border: '1px solid transparent',
    ':hover': { backgroundColor: tokens.colorNeutralBackground2 },
  },
  jobItemSelected: {
    backgroundColor: tokens.colorBrandBackground2,
    borderColor: tokens.colorBrandStroke2,
    ':hover': { backgroundColor: tokens.colorBrandBackground2 },
  },
  jobDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    flexShrink: 0,
  },
  dotRunning: {
    backgroundColor: '#f59e0b',
    animationName: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.3 } },
    animationDuration: '1.4s',
    animationIterationCount: 'infinite',
  },
  dotDone: { backgroundColor: '#22c55e' },
  dotError: { backgroundColor: '#ef4444' },
  jobBody: { flex: 1, minWidth: 0 },
  jobName: {
    fontSize: '12px',
    fontWeight: '500',
    color: tokens.colorNeutralForeground1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  jobMeta: {
    fontSize: '10px',
    color: tokens.colorNeutralForeground3,
    marginTop: '2px',
  },
  detailArea: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    backgroundColor: tokens.colorNeutralBackground1,
  },
  emptyDetail: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '14px',
    color: tokens.colorNeutralForeground4,
    fontSize: '13px',
  },
  detailContent: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
    padding: '14px 16px',
    gap: '10px',
  },
  nameHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexShrink: 0,
  },
  titleInput: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    borderBottom: `1px solid transparent`,
    color: tokens.colorNeutralForeground1,
    fontSize: '14px',
    fontWeight: '600',
    padding: '3px 2px',
    outline: 'none',
    fontFamily: 'inherit',
    minWidth: 0,
    transition: 'border-color 0.15s',
    ':hover': { borderBottomColor: tokens.colorNeutralStroke1 },
    ':focus': { borderBottomColor: tokens.colorBrandStroke1 },
  },
  titleDate: {
    fontSize: '11px',
    color: tokens.colorNeutralForeground3,
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },
  contextBar: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    flexShrink: 0,
  },
  tabsCard: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    backgroundColor: tokens.colorNeutralBackground2,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusLarge,
  },
  tabsBar: {
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    flexShrink: 0,
  },
  tabPane: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '12px 14px',
    overflowY: 'auto',
  },
  toolbar: {
    display: 'flex',
    gap: '4px',
    justifyContent: 'flex-end',
    flexShrink: 0,
  },
  outputBox: {
    flex: 1,
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    padding: '12px 14px',
    fontSize: '13px',
    lineHeight: '1.75',
    whiteSpace: 'pre-wrap',
    overflowY: 'auto',
    color: tokens.colorNeutralForeground2,
    minHeight: '80px',
  },
  outputLoading: {
    color: tokens.colorNeutralForeground4,
    fontStyle: 'italic',
  },
  actaEmpty: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '14px',
    padding: '20px',
  },
  actaEmptyText: {
    fontSize: '13px',
    color: tokens.colorNeutralForeground3,
    textAlign: 'center',
  },
  actaModeBadge: {
    fontSize: '11px',
    padding: '2px 8px',
    borderRadius: '10px',
    backgroundColor: tokens.colorNeutralBackground3,
    color: tokens.colorNeutralForeground3,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    marginRight: 'auto',
  },
  actaModeBadgeFreeform: {
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground1,
    borderColor: tokens.colorBrandStroke2,
  },
  chatMessages: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    overflowY: 'auto',
    minHeight: 0,
  },
  chatEmpty: {
    fontSize: '13px',
    color: tokens.colorNeutralForeground4,
    textAlign: 'center',
    padding: '24px 0',
    fontStyle: 'italic',
  },
  chatBubble: { display: 'flex', flexDirection: 'column', gap: '3px', maxWidth: '88%' },
  chatUser: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  chatModel: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  chatLabel: {
    fontSize: '10px',
    fontWeight: '600',
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
    color: tokens.colorNeutralForeground3,
  },
  chatText: {
    backgroundColor: tokens.colorNeutralBackground3,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: '10px',
    padding: '9px 13px',
    fontSize: '13px',
    lineHeight: '1.6',
    color: tokens.colorNeutralForeground1,
    whiteSpace: 'pre-wrap',
  },
  chatTextUser: {
    backgroundColor: tokens.colorBrandBackground2,
    borderColor: tokens.colorBrandStroke2,
  },
  chatInputRow: {
    display: 'flex',
    gap: '8px',
    alignItems: 'flex-end',
    marginTop: '4px',
    flexShrink: 0,
  },
})

function formatRelTime(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr.replace(' ', 'T'))
  const diffMin = Math.floor((Date.now() - d) / 60000)
  if (diffMin < 1) return 'ahora'
  if (diffMin < 60) return `hace ${diffMin}m`
  const diffH = Math.floor(diffMin / 60)
  if (diffH < 24) return `hace ${diffH}h`
  return d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' })
}

function formatDateTime(ts) {
  const d = typeof ts === 'string' ? new Date(ts.replace(' ', 'T')) : new Date(typeof ts === 'number' && ts < 1e12 ? ts * 1000 : ts)
  if (isNaN(d)) return ''
  const p = n => String(n).padStart(2, '0')
  return `${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()} · ${p(d.getHours())}:${p(d.getMinutes())}`
}

function formatMeetingAct(data) {
  const lines = ['ACTA DE REUNIÓN', `Reunión: ${data.nombre_reunion || '—'}`, `Fecha: ${data.fecha || '—'}`]
  if (data.participantes?.length) lines.push(`Participantes: ${data.participantes.join(', ')}`)
  lines.push('')
  if (data.resumen_ejecutivo) { lines.push('RESUMEN EJECUTIVO', data.resumen_ejecutivo, '') }
  if (data.temas?.length) {
    lines.push('TEMAS TRATADOS')
    data.temas.forEach((t, i) => {
      lines.push(`${i + 1}. ${t.titulo}`)
      t.avances?.forEach(a => lines.push(`  Avance: ${a}`))
      t.bloqueantes?.forEach(b => lines.push(`  Bloqueante: ${b}`))
    })
    lines.push('')
  }
  if (data.acuerdos?.length) {
    lines.push('ACUERDOS Y COMPROMISOS')
    data.acuerdos.forEach(a => lines.push(a.responsable ? `• ${a.responsable}: ${a.accion}` : `• ${a.accion}`))
    lines.push('')
  }
  if (data.riesgos?.length) {
    lines.push('RIESGOS IDENTIFICADOS')
    data.riesgos.forEach(r => lines.push(`• ${r}`))
    lines.push('')
  }
  if (data.proxima_reunion) lines.push(`PRÓXIMA REUNIÓN: ${data.proxima_reunion}`)
  return lines.join('\n').trim()
}

export default function TranscriptionsPage({ profiles, appSettings, onRunningCountChange, onNavigate }) {
  const styles = useStyles()

  const [jobs, setJobs] = useState({})
  const [selectedId, setSelectedId] = useState(null)
  const [transcript, setTranscript] = useState('')
  const [insights, setInsights] = useState('')
  const [insightsLoading, setInsightsLoading] = useState(false)
  const [actaData, setActaData] = useState(null)
  const [actaText, setActaText] = useState('')
  const [actaLoading, setActaLoading] = useState(false)
  const [chatHistory, setChatHistory] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState([])
  const [chatLoading, setChatLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('transcript')
  const [jobTitle, setJobTitle] = useState('')
  const [jobDate, setJobDate] = useState('')
  const [jobProfile, setJobProfile] = useState('')
  const [transcriptLoading, setTranscriptLoading] = useState(false)
  const [importing, setImporting] = useState(false)

  const insightsCacheRef = useRef({})
  const retryCountRef = useRef(0)
  const chatEndRef = useRef(null)

  // Job polling
  const pollRef = useRef({})

  const refreshJobs = useCallback(async () => {
    const res = await window.electronAPI.getAllJobs()
    if (!res.ok) {
      if (retryCountRef.current < 10) {
        retryCountRef.current++
        setTimeout(refreshJobs, 2000)
      }
      return
    }
    retryCountRef.current = 0
    const map = {}
    res.data.forEach(j => { map[j.id] = j })
    setJobs(map)
  }, [])

  useEffect(() => {
    refreshJobs()
    window.electronAPI.onApiReady(() => {
      retryCountRef.current = 0
      refreshJobs()
    })
    window.electronAPI.onJobUpdate(data => {
      const { job_id, ...fields } = data
      setJobs(prev => {
        const updated = { ...prev, [job_id]: { ...(prev[job_id] || { id: job_id }), ...fields } }
        return updated
      })
    })
  }, [refreshJobs])

  // Update running count for header badge
  useEffect(() => {
    const count = Object.values(jobs).filter(j => j.status === 'running').length
    onRunningCountChange?.(count)
  }, [jobs, onRunningCountChange])

  async function selectJob(id) {
    if (id === selectedId) return
    setSelectedId(id)
    setTranscript('')
    setInsights('')
    setActaData(null)
    setActaText('')
    setChatHistory([])
    setChatMessages([])
    setChatInput('')
    setActiveTab('transcript')

    const job = jobs[id]
    const profileId = job?.profile_id || appSettings.default_profile_id || ''
    setJobTitle(job?.file_name || `Grabación ${id}`)
    setJobDate(job?.created_at ? formatDateTime(job.created_at) : '')
    setJobProfile(profiles.find(p => p.id === profileId) ? profileId : '')

    await loadTranscript(id, job)
  }

  async function loadTranscript(id, job) {
    setTranscriptLoading(true)
    setTranscript('')
    setInsights('')

    if (job?.status === 'error') {
      setTranscriptLoading(false)
      setTranscript(`Transcripción fallida\n\nDetalle del error:\n${job.error || 'Error desconocido'}\n\n(El archivo está guardado — puedes reintentar)`)
      return
    }

    const res = await window.electronAPI.getJobText(id)
    setTranscriptLoading(false)
    if (!res.ok) {
      setTranscript(job?.status === 'running' ? '⏳ Transcripción en progreso...' : 'Sin transcripción disponible.')
      return
    }

    const text = res.text || ''
    setTranscript(text)
    if (text) await runInsights(text, id, false)
  }

  async function runInsights(text, id, force = false) {
    if (!text.trim() || text.trim().length < 300) {
      setInsights(text.trim() ? 'Grabación demasiado corta para generar insights.' : 'Sin texto en la transcripción.')
      return
    }
    if (!force && insightsCacheRef.current[id]) {
      setInsights(insightsCacheRef.current[id])
      return
    }
    setInsightsLoading(true)
    setInsights('')
    const profile = profiles.find(p => p.id === jobProfile)
    const context = profile?.context_for_insights || ''
    const res = await window.electronAPI.generateInsights(text, context, id)
    setInsightsLoading(false)
    if (!res.ok) { setInsights(`Error: ${res.error}`); return }
    const result = res.text || 'Sin insights.'
    setInsights(result)
    insightsCacheRef.current[id] = result
  }

  async function generateActa() {
    if (!transcript) return
    setActaLoading(true)
    setActaData(null)
    setActaText('')
    setActiveTab('acta')
    const profile = profiles.find(p => p.id === jobProfile)
    const context = profile?.context_for_insights || ''
    const template = profile?.acta_template || ''
    const res = await window.electronAPI.generateMeetingAct(transcript, context, template)
    setActaLoading(false)
    if (!res.ok) { setActaText(`Error: ${res.error}`); return }
    setActaData(res.data)
    setActaText(res.data.is_freeform ? (res.data.free_form_text || '') : formatMeetingAct(res.data))
  }

  async function downloadActa() {
    if (!actaData) return
    await window.electronAPI.downloadWord(actaData)
  }

  async function sendChat() {
    const msg = chatInput.trim()
    if (!msg || !transcript) return
    setChatInput('')
    setChatLoading(true)
    const newHistory = [...chatHistory]
    setChatMessages(prev => [
      ...prev,
      { role: 'user', text: msg },
      { role: 'model', text: '...', loading: true },
    ])
    const res = await window.electronAPI.chatMessage(transcript, newHistory, msg)
    setChatLoading(false)
    if (!res.ok) {
      setChatMessages(prev => {
        const msgs = [...prev]
        msgs[msgs.length - 1] = { role: 'model', text: `Error: ${res.error}` }
        return msgs
      })
      return
    }
    setChatMessages(prev => {
      const msgs = [...prev]
      msgs[msgs.length - 1] = { role: 'model', text: res.response }
      return msgs
    })
    setChatHistory(h => [
      ...h,
      { role: 'user', content: msg },
      { role: 'model', content: res.response },
    ])
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
  }

  async function commitRename() {
    const name = jobTitle.trim()
    if (!name || !selectedId) return
    if (name === jobs[selectedId]?.file_name) return
    const res = await window.electronAPI.renameJob(selectedId, name)
    if (res.ok) {
      setJobs(prev => ({ ...prev, [selectedId]: { ...prev[selectedId], file_name: name } }))
    } else {
      setJobTitle(jobs[selectedId]?.file_name || '')
    }
  }

  async function deleteJob() {
    if (!selectedId) return
    const name = jobs[selectedId]?.file_name || selectedId
    if (!confirm(`¿Eliminar la grabación "${name}"?\nEsta acción no se puede deshacer.`)) return
    const res = await window.electronAPI.deleteJob(selectedId)
    if (res.ok) {
      setJobs(prev => { const n = { ...prev }; delete n[selectedId]; return n })
      setSelectedId(null)
    }
  }

  async function retryJob(id, e) {
    e.stopPropagation()
    const res = await window.electronAPI.retryJob(id)
    if (res.ok) {
      setJobs(prev => ({ ...prev, [id]: { ...prev[id], status: 'running' } }))
      if (id === selectedId) setTranscript('⏳ Reintentando transcripción...')
    }
  }

  async function importRecording() {
    setImporting(true)
    const res = await window.electronAPI.importRecording()
    setImporting(false)
    if (!res.ok) return
    onNavigate?.('transcriptions')
    await refreshJobs()
  }

  async function copyText(text) {
    await navigator.clipboard.writeText(text)
  }

  async function saveTranscript() {
    if (!transcript) return
    await window.electronAPI.saveTranscript(transcript)
  }

  const sortedJobs = Object.values(jobs).sort((a, b) =>
    new Date(b.created_at) - new Date(a.created_at)
  )

  const hasDetail = selectedId && (jobs[selectedId]?.status === 'done' || jobs[selectedId]?.status === 'error')
  const activeProfile = profiles.find(p => p.id === jobProfile)
  const hasFreeformTemplate = !!activeProfile?.acta_template?.trim()
  const actaModeBadgeLabel = hasFreeformTemplate ? 'Plantilla personalizada' : 'Estructura inteligente'

  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <span className={styles.sidebarTitle}>Reuniones</span>
          <div className={styles.sidebarActions}>
            <Button
              size="small" appearance="transparent"
              icon={<ArrowUploadRegular />}
              disabled={importing}
              onClick={importRecording}
              title="Importar grabación"
            >
              {importing ? '...' : 'Importar'}
            </Button>
            <Button
              size="small" appearance="transparent"
              icon={<AddRegular />}
              onClick={() => onNavigate?.('record')}
            >
              Grabar
            </Button>
          </div>
        </div>

        <div className={styles.jobList}>
          {sortedJobs.length === 0 && (
            <div className={styles.emptyMsg}>
              Sin grabaciones aún.<br />Ve a <strong>Grabar</strong> para empezar.
            </div>
          )}
          {sortedJobs.map(job => {
            const dotClass = [
              styles.jobDot,
              job.status === 'running' && styles.dotRunning,
              job.status === 'done' && styles.dotDone,
              job.status === 'error' && styles.dotError,
            ].filter(Boolean).join(' ')
            const itemClass = [
              styles.jobItem,
              job.id === selectedId && styles.jobItemSelected,
            ].filter(Boolean).join(' ')
            const statusLabel = job.status === 'running'
              ? (job.total_chunks > 0 ? `${job.chunks_done}/${job.total_chunks} fragmentos` : 'Transcribiendo...')
              : job.status === 'done' ? 'Listo'
              : job.status === 'error' ? 'Error'
              : job.status

            return (
              <div
                key={job.id}
                className={itemClass}
                onClick={() => (job.status === 'done' || job.status === 'error') && selectJob(job.id)}
              >
                <span className={dotClass} />
                <div className={styles.jobBody}>
                  <div className={styles.jobName}>{job.file_name || `Grabación ${job.id}`}</div>
                  <div className={styles.jobMeta}>
                    {statusLabel}{job.created_at ? ' · ' + formatRelTime(job.created_at) : ''}
                  </div>
                </div>
                {job.status === 'error' && (
                  <Button
                    size="small" appearance="transparent"
                    icon={<ArrowCounterclockwiseRegular />}
                    title="Reintentar"
                    onClick={(e) => retryJob(job.id, e)}
                  />
                )}
              </div>
            )
          })}
        </div>
      </aside>

      {/* Detail */}
      <div className={styles.detailArea}>
        {!hasDetail && (
          <div className={styles.emptyDetail}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
            <p>Selecciona una reunión para ver su contenido</p>
          </div>
        )}

        {hasDetail && (
          <div className={styles.detailContent}>
            {/* Name header */}
            <div className={styles.nameHeader}>
              <input
                className={styles.titleInput}
                value={jobTitle}
                onChange={e => setJobTitle(e.target.value)}
                onBlur={commitRename}
                onKeyDown={e => {
                  if (e.key === 'Enter') e.target.blur()
                  if (e.key === 'Escape') { setJobTitle(jobs[selectedId]?.file_name || ''); e.target.blur() }
                }}
                placeholder="Nombre de la reunión"
              />
              <span className={styles.titleDate}>{jobDate}</span>
              <Button
                size="small" appearance="subtle"
                icon={<DeleteRegular />}
                title="Eliminar grabación"
                onClick={deleteJob}
              />
            </div>

            {/* Context bar */}
            <div className={styles.contextBar}>
              <Select
                style={{ flex: 1, fontSize: '12px' }}
                value={jobProfile}
                onChange={(_, d) => {
                  setJobProfile(d.value)
                  if (transcript) runInsights(transcript, selectedId, true)
                }}
              >
                <option value="">Default (sin perfil)</option>
                {profiles.map(p => (
                  <option key={p.id} value={p.id}>
                    {(p.track ? `[${p.track}] ` : '') + p.name}
                  </option>
                ))}
              </Select>
              <Button
                size="small" appearance="secondary"
                icon={<ArrowCounterclockwiseRegular />}
                onClick={() => transcript && runInsights(transcript, selectedId, true)}
                disabled={!transcript || insightsLoading}
              >
                Regenerar
              </Button>
            </div>

            {/* Sub-tabs */}
            <div className={styles.tabsCard}>
              <TabList
                className={styles.tabsBar}
                selectedValue={activeTab}
                onTabSelect={(_, d) => setActiveTab(d.value)}
                size="small"
              >
                <Tab value="transcript">Transcripción</Tab>
                <Tab value="insights">Insights</Tab>
                <Tab value="chat">Chat IA</Tab>
                <Tab value="acta">Acta</Tab>
              </TabList>

              {/* Transcript */}
              {activeTab === 'transcript' && (
                <div className={styles.tabPane}>
                  <div className={styles.toolbar}>
                    <Button size="small" appearance="subtle" icon={<SaveRegular />} onClick={saveTranscript}>
                      Guardar .txt
                    </Button>
                    <Button size="small" appearance="subtle" icon={<CopyRegular />} onClick={() => copyText(transcript)}>
                      Copiar
                    </Button>
                  </div>
                  <div className={`${styles.outputBox} ${transcriptLoading ? styles.outputLoading : ''}`}>
                    {transcriptLoading ? 'Cargando transcripción...' : (transcript || 'Sin texto disponible.')}
                  </div>
                </div>
              )}

              {/* Insights */}
              {activeTab === 'insights' && (
                <div className={styles.tabPane}>
                  <div className={styles.toolbar}>
                    <Button size="small" appearance="subtle" icon={<CopyRegular />} onClick={() => copyText(insights)}>
                      Copiar
                    </Button>
                  </div>
                  <div className={`${styles.outputBox} ${insightsLoading ? styles.outputLoading : ''}`}>
                    {insightsLoading ? 'Analizando con IA...' : (insights || 'Sin insights disponibles.')}
                  </div>
                </div>
              )}

              {/* Chat */}
              {activeTab === 'chat' && (
                <div className={styles.tabPane}>
                  <div className={styles.chatMessages}>
                    {chatMessages.length === 0 && (
                      <div className={styles.chatEmpty}>
                        Haz una pregunta sobre esta reunión para empezar.
                      </div>
                    )}
                    {chatMessages.map((msg, i) => (
                      <div
                        key={i}
                        className={`${styles.chatBubble} ${msg.role === 'user' ? styles.chatUser : styles.chatModel}`}
                      >
                        <span className={styles.chatLabel}>{msg.role === 'user' ? 'Tú' : 'IA'}</span>
                        <div className={`${styles.chatText} ${msg.role === 'user' ? styles.chatTextUser : ''}`}>
                          {msg.loading ? <Spinner size="tiny" /> : msg.text}
                        </div>
                      </div>
                    ))}
                    <div ref={chatEndRef} />
                  </div>
                  <div className={styles.chatInputRow}>
                    <Textarea
                      style={{ flex: 1 }}
                      rows={2}
                      placeholder="Pregunta algo sobre esta reunión..."
                      value={chatInput}
                      onChange={(_, d) => setChatInput(d.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat() }
                      }}
                    />
                    <Button
                      appearance="primary"
                      icon={<SendRegular />}
                      disabled={!chatInput.trim() || !transcript || chatLoading}
                      onClick={sendChat}
                    >
                      Enviar
                    </Button>
                  </div>
                </div>
              )}

              {/* Acta */}
              {activeTab === 'acta' && (
                <div className={styles.tabPane}>
                  {!actaData && !actaLoading && (
                    <div className={styles.actaEmpty}>
                      <Text className={styles.actaEmptyText}>
                        Genera el acta formal de esta reunión.
                      </Text>
                      <Text style={{ fontSize: '11px', color: tokens.colorNeutralForeground4 }}>
                        Modo: {actaModeBadgeLabel}
                      </Text>
                      <Button
                        appearance="outline"
                        disabled={!transcript}
                        onClick={generateActa}
                      >
                        Generar Acta de Reunión
                      </Button>
                    </div>
                  )}
                  {actaLoading && (
                    <div className={styles.actaEmpty}>
                      <Spinner size="medium" label="Generando acta..." />
                    </div>
                  )}
                  {actaData && !actaLoading && (
                    <>
                      <div className={styles.toolbar}>
                        <span className={`${styles.actaModeBadge} ${hasFreeformTemplate ? styles.actaModeBadgeFreeform : ''}`}>
                          {actaModeBadgeLabel}
                        </span>
                        <Button size="small" appearance="subtle" icon={<ArrowCounterclockwiseRegular />} onClick={generateActa}>
                          Regenerar
                        </Button>
                        <Button size="small" appearance="subtle" icon={<ArrowDownloadRegular />} onClick={downloadActa}>
                          Descargar .docx
                        </Button>
                      </div>
                      <div className={styles.outputBox}>{actaText}</div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
