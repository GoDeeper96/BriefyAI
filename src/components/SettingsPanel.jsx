import React, { useState, useEffect } from 'react'
import {
  makeStyles, tokens,
  OverlayDrawer, DrawerHeader, DrawerHeaderTitle, DrawerBody,
  Button, Input, Select, Field, Text, Divider, Spinner,
} from '@fluentui/react-components'
import { DismissRegular, FolderOpenRegular, DocumentRegular } from '@fluentui/react-icons'

const useStyles = makeStyles({
  drawerBody: {
    padding: '0',
    display: 'flex',
    flexDirection: 'column',
    gap: '0',
    overflowY: 'auto',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    padding: '18px 20px',
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  sectionLabel: {
    fontSize: '10px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    color: tokens.colorNeutralForeground3,
    marginBottom: '2px',
  },
  hint: {
    fontSize: '11px',
    color: tokens.colorNeutralForeground4,
    lineHeight: '1.4',
  },
  pathText: {
    fontSize: '11px',
    color: tokens.colorBrandForeground1,
    fontFamily: 'Menlo, Consolas, monospace',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    flex: 1,
  },
  row: {
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
  },
  statusMsg: {
    fontSize: '11px',
    minHeight: '14px',
    color: tokens.colorNeutralForeground3,
  },
  statusSuccess: { color: '#22c55e' },
  statusError: { color: tokens.colorPaletteRedForeground1 },
})

function StatusText({ msg, kind }) {
  const styles = useStyles()
  if (!msg) return <span className={styles.statusMsg} />
  const cls = kind === 'success' ? `${styles.statusMsg} ${styles.statusSuccess}`
    : kind === 'error' ? `${styles.statusMsg} ${styles.statusError}`
    : styles.statusMsg
  return <span className={cls}>{msg}</span>
}

export default function SettingsPanel({
  open, onClose, profiles, appSettings, onSettingsChange, recordingsDir, onRecordingsDirChange,
}) {
  const styles = useStyles()
  const [dirStatus, setDirStatus] = useState({ msg: '', kind: '' })
  const [maxRecording, setMaxRecording] = useState('0')
  const [maxStatus, setMaxStatus] = useState({ msg: '', kind: '' })
  const [defaultProfile, setDefaultProfile] = useState('')
  const [profileStatus, setProfileStatus] = useState({ msg: '', kind: '' })
  const [logPath, setLogPath] = useState('')

  useEffect(() => {
    if (!open) return
    window.electronAPI.getSettings().then(s => {
      setMaxRecording(s.max_recording_minutes != null ? String(s.max_recording_minutes) : '0')
      setDefaultProfile(s.default_profile_id || '')
    })
    window.electronAPI.getLogPath().then(p => setLogPath(p))
  }, [open])

  async function pickDir() {
    const res = await window.electronAPI.pickRecordingsDir()
    if (!res.ok) return
    onRecordingsDirChange(res.path)
    setDirStatus({ msg: 'Carpeta actualizada.', kind: 'success' })
    setTimeout(() => setDirStatus({ msg: '', kind: '' }), 3000)
  }

  async function saveMaxRecording() {
    const minutes = parseInt(maxRecording, 10)
    const res = await window.electronAPI.saveSettings({ max_recording_minutes: minutes > 0 ? minutes : null })
    setMaxStatus(res.ok ? { msg: 'Guardado', kind: 'success' } : { msg: 'Error', kind: 'error' })
    setTimeout(() => setMaxStatus({ msg: '', kind: '' }), 2500)
  }

  async function saveDefaultProfile() {
    const res = await window.electronAPI.setDefaultProfile(defaultProfile || null)
    if (res.ok) {
      onSettingsChange({ ...appSettings, default_profile_id: defaultProfile })
      setProfileStatus({ msg: 'Perfil por defecto guardado.', kind: 'success' })
    } else {
      setProfileStatus({ msg: 'Error al guardar.', kind: 'error' })
    }
    setTimeout(() => setProfileStatus({ msg: '', kind: '' }), 3000)
  }

  async function openLog() {
    await window.electronAPI.openLogFile()
  }

  return (
    <OverlayDrawer
      open={open}
      onOpenChange={(_, { open: o }) => { if (!o) onClose() }}
      position="end"
      size="small"
    >
      <DrawerHeader>
        <DrawerHeaderTitle
          action={
            <Button appearance="subtle" icon={<DismissRegular />} onClick={onClose} />
          }
        >
          Configuración
        </DrawerHeaderTitle>
      </DrawerHeader>

      <DrawerBody className={styles.drawerBody}>

        {/* Recordings folder */}
        <div className={styles.section}>
          <div className={styles.sectionLabel}>Carpeta de grabaciones</div>
          <div className={styles.row}>
            <span className={styles.pathText}>{recordingsDir || 'Cargando...'}</span>
            <Button size="small" appearance="secondary" icon={<FolderOpenRegular />} onClick={pickDir}>
              Cambiar
            </Button>
          </div>
          <Text className={styles.hint}>Las nuevas grabaciones se guardarán en esta carpeta.</Text>
          <StatusText {...dirStatus} />
        </div>

        {/* Recording limit */}
        <div className={styles.section}>
          <div className={styles.sectionLabel}>Límite de grabación</div>
          <Field label="Detener grabación automáticamente después de">
            <Select
              value={maxRecording}
              onChange={(_, d) => setMaxRecording(d.value)}
            >
              <option value="0">Sin límite</option>
              <option value="60">1 hora</option>
              <option value="120">2 horas</option>
              <option value="180">3 horas</option>
              <option value="240">4 horas</option>
            </Select>
          </Field>
          <Button size="small" appearance="primary" onClick={saveMaxRecording}>
            Guardar límite
          </Button>
          <StatusText {...maxStatus} />
        </div>

        {/* Default profile */}
        <div className={styles.section}>
          <div className={styles.sectionLabel}>Perfil por defecto</div>
          <Field label="Perfil que se aplica automáticamente al grabar">
            <Select
              value={defaultProfile}
              onChange={(_, d) => setDefaultProfile(d.value)}
            >
              <option value="">Default (sin perfil)</option>
              {profiles.map(p => (
                <option key={p.id} value={p.id}>
                  {(p.track ? `[${p.track}] ` : '') + p.name}
                </option>
              ))}
            </Select>
          </Field>
          <Button size="small" appearance="primary" onClick={saveDefaultProfile}>
            Guardar perfil por defecto
          </Button>
          <StatusText {...profileStatus} />
        </div>

        {/* Diagnostics */}
        <div className={styles.section}>
          <div className={styles.sectionLabel}>Diagnóstico</div>
          <Text className={styles.hint} style={{ wordBreak: 'break-all' }}>{logPath}</Text>
          <Button
            size="small"
            appearance="secondary"
            icon={<DocumentRegular />}
            onClick={openLog}
          >
            Abrir archivo de log
          </Button>
        </div>

      </DrawerBody>
    </OverlayDrawer>
  )
}
