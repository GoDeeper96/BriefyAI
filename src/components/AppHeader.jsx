import React from 'react'
import { makeStyles, tokens, Tab, TabList, Badge } from '@fluentui/react-components'
import {
  MicRegular,
  DocumentTextRegular,
  PeopleRegular,
  SettingsRegular,
} from '@fluentui/react-icons'

const useStyles = makeStyles({
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 20px',
    height: '50px',
    flexShrink: 0,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    backgroundColor: tokens.colorNeutralBackground1,
    WebkitAppRegion: 'drag',
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  dot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    backgroundColor: tokens.colorNeutralForeground4,
    flexShrink: 0,
    transition: 'background 0.3s',
  },
  dotReady: { backgroundColor: '#22c55e' },
  dotRecording: {
    backgroundColor: '#ef4444',
    animationName: {
      '0%, 100%': { opacity: 1 },
      '50%': { opacity: 0.3 },
    },
    animationDuration: '1.4s',
    animationIterationCount: 'infinite',
  },
  appName: {
    fontSize: '15px',
    fontWeight: '700',
    letterSpacing: '-0.5px',
    color: tokens.colorNeutralForeground1,
    userSelect: 'none',
  },
  brandAccent: {
    color: tokens.colorBrandForeground1,
  },
  nav: {
    WebkitAppRegion: 'no-drag',
    display: 'flex',
    alignItems: 'center',
  },
  settingsBtn: {
    WebkitAppRegion: 'no-drag',
    background: 'none',
    border: `1px solid transparent`,
    color: tokens.colorNeutralForeground3,
    padding: '6px 8px',
    borderRadius: tokens.borderRadiusMedium,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    transition: 'all 0.15s',
    ':hover': {
      color: tokens.colorNeutralForeground1,
      borderColor: tokens.colorNeutralStroke1,
      backgroundColor: tokens.colorNeutralBackground3,
    },
  },
  tabBadge: {
    marginLeft: '4px',
    minWidth: '16px',
    height: '16px',
    fontSize: '10px',
    fontWeight: '700',
  },
})

// Tab icon component — wraps icon + optional badge
function NavTab({ value, icon, label, badgeCount }) {
  const styles = useStyles()
  return (
    <Tab value={value} icon={icon}>
      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        {label}
        {badgeCount > 0 && (
          <Badge
            className={styles.tabBadge}
            appearance="filled"
            color="warning"
            size="tiny"
          >
            {badgeCount}
          </Badge>
        )}
      </span>
    </Tab>
  )
}

export default function AppHeader({ page, onPageChange, runningCount, onSettingsClick, apiStatus = 'ready' }) {
  const styles = useStyles()

  const dotClass = [
    styles.dot,
    apiStatus === 'ready' && styles.dotReady,
    apiStatus === 'recording' && styles.dotRecording,
  ].filter(Boolean).join(' ')

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <span className={dotClass} />
        <span className={styles.appName}>
          Briefly<span className={styles.brandAccent}>AI</span>
        </span>
      </div>

      <nav className={styles.nav}>
        <TabList
          selectedValue={page}
          onTabSelect={(_, data) => onPageChange(data.value)}
          size="small"
        >
          <NavTab value="record" icon={<MicRegular />} label="Grabar" />
          <NavTab value="transcriptions" icon={<DocumentTextRegular />} label="Transcripciones" badgeCount={runningCount} />
          <NavTab value="profiles" icon={<PeopleRegular />} label="Perfiles" />
        </TabList>
      </nav>

      <button className={styles.settingsBtn} onClick={onSettingsClick} title="Configuración">
        <SettingsRegular style={{ fontSize: '16px' }} />
      </button>
    </header>
  )
}
