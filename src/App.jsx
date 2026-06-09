import React, { useState, useEffect, useCallback } from 'react'
import { FluentProvider, makeStyles, tokens } from '@fluentui/react-components'
import { briefyTheme } from './theme'
import AppHeader from './components/AppHeader'
import SettingsPanel from './components/SettingsPanel'
import ReviewModal from './components/ReviewModal'
import RecordPage from './pages/RecordPage'
import TranscriptionsPage from './pages/TranscriptionsPage'
import ProfilesPage from './pages/ProfilesPage'

const useStyles = makeStyles({
  shell: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    overflow: 'hidden',
    backgroundColor: tokens.colorNeutralBackground1,
    color: tokens.colorNeutralForeground1,
    fontFamily: tokens.fontFamilyBase,
    fontSize: '14px',
  },
  content: {
    flex: 1,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  footer: {
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    padding: '5px 0',
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    fontSize: '10px',
    color: tokens.colorNeutralForeground4,
    letterSpacing: '0.3px',
    opacity: 0.75,
  },
  footerBrand: {
    color: tokens.colorBrandForeground1,
    fontWeight: '600',
  },
  reviewBtn: {
    background: 'none',
    border: 'none',
    color: tokens.colorBrandForeground1,
    fontSize: '10px',
    cursor: 'pointer',
    padding: '0',
    opacity: 0.9,
    letterSpacing: '0.3px',
    ':hover': { opacity: 1, textDecoration: 'underline' },
  },
})

export default function App() {
  const styles = useStyles()
  const [page, setPage] = useState('record')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [showReviewBtn, setShowReviewBtn] = useState(false)
  const [profiles, setProfiles] = useState([])
  const [appSettings, setAppSettings] = useState({})
  const [recordingsDir, setRecordingsDir] = useState('')
  const [runningCount, setRunningCount] = useState(0)

  const loadProfiles = useCallback(async () => {
    const res = await window.electronAPI.getProfiles()
    if (res.ok) setProfiles(res.data)
  }, [])

  useEffect(() => {
    async function init() {
      const dirRes = await window.electronAPI.getRecordingsDir()
      if (dirRes.ok) setRecordingsDir(dirRes.path)
      const settings = await window.electronAPI.getSettings()
      setAppSettings(settings)
      await loadProfiles()
      const reviewStatus = await window.electronAPI.getReviewStatus()
      if (reviewStatus.ok && reviewStatus.triggered && !reviewStatus.submitted) {
        setShowReviewBtn(true)
      }
    }
    init()
    window.electronAPI.onApiReady(() => {
      window.electronAPI.getReviewStatus().then(s => {
        if (s.ok && s.triggered && !s.submitted) setShowReviewBtn(true)
      })
    })
  }, [loadProfiles])

  return (
    <FluentProvider theme={briefyTheme}>
      <div className={styles.shell}>
        <AppHeader
          page={page}
          onPageChange={setPage}
          runningCount={runningCount}
          onSettingsClick={() => setSettingsOpen(true)}
        />
        <div className={styles.content}>
          {page === 'record' && (
            <RecordPage
              profiles={profiles}
              appSettings={appSettings}
              recordingsDir={recordingsDir}
              onNavigate={setPage}
              onReviewTrigger={() => setShowReviewBtn(true)}
            />
          )}
          {page === 'transcriptions' && (
            <TranscriptionsPage
              profiles={profiles}
              appSettings={appSettings}
              onRunningCountChange={setRunningCount}
              onNavigate={setPage}
            />
          )}
          {page === 'profiles' && (
            <ProfilesPage
              profiles={profiles}
              onProfilesChange={setProfiles}
              appSettings={appSettings}
            />
          )}
        </div>
        <footer className={styles.footer}>
          {showReviewBtn && (
            <button className={styles.reviewBtn} onClick={() => setReviewOpen(true)}>
              Calificar BriefyAI
            </button>
          )}
          <span>Powered by <strong className={styles.footerBrand}>BriefyAI</strong></span>
        </footer>
        <SettingsPanel
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          profiles={profiles}
          appSettings={appSettings}
          onSettingsChange={setAppSettings}
          recordingsDir={recordingsDir}
          onRecordingsDirChange={setRecordingsDir}
        />
        <ReviewModal
          open={reviewOpen}
          onClose={() => setReviewOpen(false)}
          onSubmitted={() => setShowReviewBtn(false)}
        />
      </div>
    </FluentProvider>
  )
}
