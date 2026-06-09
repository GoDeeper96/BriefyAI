import React, { useState } from 'react'
import {
  makeStyles, tokens,
  Dialog, DialogSurface, DialogBody, DialogTitle, DialogContent, DialogActions,
  Button, Textarea, Text,
} from '@fluentui/react-components'
import { DismissRegular } from '@fluentui/react-icons'

const STAR_LABELS = ['', 'Muy mala', 'Mala', 'Regular', 'Buena', '¡Excelente!']

const useStyles = makeStyles({
  surface: {
    width: '340px',
    maxWidth: '95vw',
  },
  stars: {
    display: 'flex',
    gap: '6px',
    justifyContent: 'center',
    padding: '8px 0',
  },
  star: {
    background: 'none',
    border: 'none',
    fontSize: '28px',
    color: tokens.colorNeutralStroke1,
    cursor: 'pointer',
    lineHeight: 1,
    padding: '0 2px',
    transition: 'color 0.1s, transform 0.1s',
    ':hover': { transform: 'scale(1.15)' },
  },
  starActive: { color: '#f5a623' },
  starLabel: {
    textAlign: 'center',
    fontSize: '11px',
    color: tokens.colorNeutralForeground3,
    minHeight: '16px',
    display: 'block',
  },
  subtitle: {
    fontSize: '12px',
    color: tokens.colorNeutralForeground3,
  },
})

export default function ReviewModal({ open, onClose, onSubmitted }) {
  const styles = useStyles()
  const [hovered, setHovered] = useState(0)
  const [selected, setSelected] = useState(0)
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit() {
    if (!selected) return
    setSubmitting(true)
    const res = await window.electronAPI.submitReview(selected, text.trim())
    setSubmitting(false)
    if (res.ok) {
      onSubmitted?.()
      onClose()
      setSelected(0)
      setHovered(0)
      setText('')
    }
  }

  const displayStars = hovered || selected

  return (
    <Dialog open={open} onOpenChange={(_, { open: o }) => { if (!o) onClose() }}>
      <DialogSurface className={styles.surface}>
        <DialogBody>
          <DialogTitle
            action={<Button appearance="subtle" icon={<DismissRegular />} onClick={onClose} />}
          >
            ¿Cómo ha sido tu experiencia?
          </DialogTitle>
          <DialogContent>
            <Text className={styles.subtitle} block>
              Tu opinión nos ayuda a mejorar BriefyAI para todos.
            </Text>
            <div className={styles.stars}>
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  className={`${styles.star} ${n <= displayStars ? styles.starActive : ''}`}
                  onMouseEnter={() => setHovered(n)}
                  onMouseLeave={() => setHovered(0)}
                  onClick={() => setSelected(n)}
                >
                  ★
                </button>
              ))}
            </div>
            <span className={styles.starLabel}>{STAR_LABELS[displayStars] || ''}</span>
            <Textarea
              style={{ width: '100%', marginTop: '8px' }}
              rows={3}
              placeholder="Cuéntanos más (opcional)..."
              value={text}
              onChange={(_, d) => setText(d.value)}
            />
          </DialogContent>
          <DialogActions>
            <Button appearance="secondary" onClick={onClose}>Más tarde</Button>
            <Button
              appearance="primary"
              disabled={!selected || submitting}
              onClick={handleSubmit}
            >
              {submitting ? 'Enviando...' : 'Enviar calificación'}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  )
}
