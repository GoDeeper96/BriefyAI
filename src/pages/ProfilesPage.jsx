import React, { useState, useEffect } from 'react'
import {
  makeStyles, tokens,
  Button, Input, Textarea, Field, Text,
} from '@fluentui/react-components'
import { AddRegular, ArrowExportRegular, ArrowImportRegular, DismissRegular } from '@fluentui/react-icons'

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
  sidebarBtns: {
    display: 'flex',
    gap: '4px',
    padding: '6px 8px',
    flexShrink: 0,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  profileList: {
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
  profileItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 10px',
    borderRadius: tokens.borderRadiusMedium,
    cursor: 'pointer',
    border: '1px solid transparent',
    transition: 'background 0.12s',
    ':hover': { backgroundColor: tokens.colorNeutralBackground2 },
  },
  profileItemSelected: {
    backgroundColor: tokens.colorBrandBackground2,
    borderColor: tokens.colorBrandStroke2,
  },
  dot: {
    width: '7px', height: '7px',
    borderRadius: '50%',
    backgroundColor: '#22c55e',
    flexShrink: 0,
  },
  itemBody: { flex: 1, minWidth: 0 },
  itemName: {
    fontSize: '12px',
    fontWeight: '500',
    color: tokens.colorNeutralForeground1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  itemMeta: { fontSize: '10px', color: tokens.colorNeutralForeground3, marginTop: '2px' },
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
    textAlign: 'center',
    padding: '20px',
  },
  formArea: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
    padding: '20px 24px',
    overflowY: 'auto',
    flex: 1,
  },
  formTopbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  formTitle: {
    fontSize: '15px',
    fontWeight: '700',
    color: tokens.colorNeutralForeground1,
    letterSpacing: '-0.3px',
  },
  stepIndicator: {
    fontSize: '10px',
    fontWeight: '700',
    color: tokens.colorNeutralForeground3,
    textTransform: 'uppercase',
    letterSpacing: '0.9px',
    paddingBottom: '12px',
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  stepBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  hint: {
    fontSize: '11px',
    color: tokens.colorNeutralForeground4,
    lineHeight: '1.4',
  },
  formNav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '14px',
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    marginTop: 'auto',
  },
  navRight: { display: 'flex', gap: '8px' },
})

const STEPS = ['1 de 3 — Identificación', '2 de 3 — Contexto', '3 de 3 — Plantilla Acta']

const emptyForm = { track: '', name: '', context: '', actaTemplate: '' }

export default function ProfilesPage({ profiles, onProfilesChange }) {
  const styles = useStyles()
  const [editing, setEditing] = useState(null) // null | profile
  const [showForm, setShowForm] = useState(false)
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  function openNew() {
    setEditing(null)
    setForm(emptyForm)
    setStep(1)
    setShowForm(true)
  }

  function openEdit(profile) {
    setEditing(profile)
    setForm({
      track: profile.track || '',
      name: profile.name || '',
      context: profile.context_for_insights || '',
      actaTemplate: profile.acta_template || '',
    })
    setStep(1)
    setShowForm(true)
  }

  function cancel() {
    setShowForm(false)
    setEditing(null)
  }

  function nextStep() {
    if (step === 1 && !form.name.trim()) return
    setStep(s => Math.min(s + 1, 3))
  }

  async function save() {
    if (!form.name.trim()) return
    setSaving(true)
    const profileData = {
      id: editing?.id || null,
      name: form.name.trim(),
      track: form.track.trim(),
      context_for_insights: form.context.trim(),
      acta_template: form.actaTemplate.trim(),
    }
    const res = await window.electronAPI.saveProfile(profileData)
    setSaving(false)
    if (res.ok) {
      const updated = await window.electronAPI.getProfiles()
      if (updated.ok) onProfilesChange(updated.data)
      cancel()
    }
  }

  async function deleteProfile(id, name, e) {
    e.stopPropagation()
    if (!confirm(`¿Eliminar el perfil "${name}"?`)) return
    const res = await window.electronAPI.deleteProfile(id)
    if (res.ok) {
      if (editing?.id === id) cancel()
      const updated = await window.electronAPI.getProfiles()
      if (updated.ok) onProfilesChange(updated.data)
    }
  }

  async function exportProfiles() {
    await window.electronAPI.exportProfiles()
  }

  async function importProfiles() {
    const res = await window.electronAPI.importProfiles()
    if (res.ok && !res.canceled) {
      const updated = await window.electronAPI.getProfiles()
      if (updated.ok) onProfilesChange(updated.data)
    }
  }

  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <span className={styles.sidebarTitle}>Perfiles</span>
          <Button size="small" appearance="transparent" icon={<AddRegular />} onClick={openNew}>
            Nuevo
          </Button>
        </div>
        <div className={styles.sidebarBtns}>
          <Button size="small" appearance="secondary" style={{ flex: 1, fontSize: '11px' }} icon={<ArrowExportRegular />} onClick={exportProfiles}>
            Exportar
          </Button>
          <Button size="small" appearance="secondary" style={{ flex: 1, fontSize: '11px' }} icon={<ArrowImportRegular />} onClick={importProfiles}>
            Importar
          </Button>
        </div>
        <div className={styles.profileList}>
          {profiles.length === 0 && (
            <div className={styles.emptyMsg}>
              Sin perfiles aún.<br />Usa <strong>+ Nuevo</strong> para crear el primero.
            </div>
          )}
          {profiles.map(p => (
            <div
              key={p.id}
              className={`${styles.profileItem} ${editing?.id === p.id ? styles.profileItemSelected : ''}`}
              onClick={() => openEdit(p)}
            >
              <span className={styles.dot} />
              <div className={styles.itemBody}>
                <div className={styles.itemName}>{p.name}</div>
                <div className={styles.itemMeta}>{p.track || 'Sin track'}</div>
              </div>
              <Button
                size="small"
                appearance="subtle"
                icon={<DismissRegular style={{ fontSize: '10px' }} />}
                title="Eliminar"
                onClick={(e) => deleteProfile(p.id, p.name, e)}
              />
            </div>
          ))}
        </div>
      </aside>

      {/* Detail */}
      <div className={styles.detailArea}>
        {!showForm && (
          <div className={styles.emptyDetail}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
            <p>
              Selecciona un perfil para editar<br />
              o crea uno nuevo con <strong>+ Nuevo</strong>
            </p>
          </div>
        )}

        {showForm && (
          <div className={styles.formArea}>
            <div className={styles.formTopbar}>
              <span className={styles.formTitle}>
                {editing ? `Editar: ${editing.name}` : 'Nuevo perfil'}
              </span>
              <Button size="small" appearance="subtle" onClick={cancel}>
                ✕ Cancelar
              </Button>
            </div>

            <div className={styles.stepIndicator}>Paso {STEPS[step - 1]}</div>

            {/* Step 1 */}
            {step === 1 && (
              <div className={styles.stepBody}>
                <Field label="Track / Categoría *">
                  <Input
                    placeholder="Ej: Ventas, Innovación, Operaciones..."
                    value={form.track}
                    onChange={(_, d) => setForm(f => ({ ...f, track: d.value }))}
                  />
                  <Text className={styles.hint}>Clasificador temático del perfil.</Text>
                </Field>
                <Field label="Nombre del perfil *">
                  <Input
                    placeholder="Ej: Reunión de Ventas Semanal"
                    value={form.name}
                    onChange={(_, d) => setForm(f => ({ ...f, name: d.value }))}
                  />
                </Field>
              </div>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <div className={styles.stepBody}>
                <Field label="Contexto para Insights">
                  <Textarea
                    rows={9}
                    placeholder={`Describe el propósito de estas reuniones, el equipo involucrado, los objetivos clave...\n\nEj: "Reuniones semanales del equipo comercial. Se revisan avances de clientes, pipeline de ventas y próximos pasos."`}
                    value={form.context}
                    onChange={(_, d) => setForm(f => ({ ...f, context: d.value }))}
                  />
                  <Text className={styles.hint}>
                    Este contexto se inyectará automáticamente al generar insights. Cuanto más detallado, mejores resultados.
                  </Text>
                </Field>
              </div>
            )}

            {/* Step 3 */}
            {step === 3 && (
              <div className={styles.stepBody}>
                <Field label="Plantilla de Acta">
                  <Textarea
                    rows={9}
                    placeholder={`Escribe el formato o las instrucciones para el acta de esta categoría...\n\nEj: "El acta debe incluir: lista de asistentes, objetivos de la reunión, acuerdos y compromisos con responsable y fecha, y próxima reunión."`}
                    value={form.actaTemplate}
                    onChange={(_, d) => setForm(f => ({ ...f, actaTemplate: d.value }))}
                  />
                  <Text className={styles.hint}>
                    <strong>Si defines una plantilla:</strong> el acta seguirá ese formato exactamente.<br />
                    <strong>Si la dejas vacía:</strong> se usará la estructura inteligente predeterminada.
                  </Text>
                </Field>
              </div>
            )}

            <div className={styles.formNav}>
              <div />
              <div className={styles.navRight}>
                {step > 1 && (
                  <Button appearance="secondary" onClick={() => setStep(s => s - 1)}>
                    ← Atrás
                  </Button>
                )}
                {step < 3 && (
                  <Button appearance="primary" onClick={nextStep}>
                    Siguiente →
                  </Button>
                )}
                {step === 3 && (
                  <Button appearance="primary" disabled={saving || !form.name.trim()} onClick={save}>
                    {saving ? 'Guardando...' : 'Guardar perfil'}
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
