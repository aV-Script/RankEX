import { memo }                                        from 'react'
import { useTrainerState }                             from '../../../context/TrainerContext'
import { useReadonly }                                 from '../../../context/ReadonlyContext'
import { getModule, PLAYER_ROLES, SOCCER_AGE_GROUPS }  from '../../../config/modules.config'
import { getCategoriaById }                            from '../../../constants'
import { calcBiaScore, getBiaRankFromScore }           from '../../../utils/bia'
import { getProfileCategory }                          from '../../../constants/bia'
import { calcAge }                                     from '../../../utils/validation'
import { useClientRank }                               from '../../../hooks/useClientRank'
import { formatAssessmentMeta, formatLastTestDate }    from '../../../utils/clientFilters'
import { ASSESSMENTS_TAB_ID }                          from '../../client/client-dashboard/dashboardTabs'
import { Badge }                                       from '../../../components/ui'

const WARNING_STYLE = {
  border:     '1px solid rgba(251,191,36,0.35)',
  background: 'rgba(251,191,36,0.08)',
  color:      '#fbbf24',
}
const ACCENT_2_BORDER = '1px solid color-mix(in srgb, var(--rx-accent-2) 35%, transparent)'
const META_COLOR      = 'rgba(200,212,224,0.62)'

// Altezza minima 44 px (STORY-058; la tavola ha 42)
const ACTION_BUTTON_CLASS =
  'flex-1 min-h-[44px] px-4 flex items-center justify-center rounded-[4px] bg-transparent font-display font-extrabold text-[11px] tracking-[1.3px] transition-opacity hover:opacity-85 cursor-pointer'

/**
 * Card della lista clienti. Con `hasAssessments` (Lipedema, ADR-024) è la card della tavola
 * (iniziale, età, ultima valutazione, avviso informativa, azioni): mai valori dei test, dati
 * sanitari. Senza, la card con rank/categoria/ruolo di PT e Soccer.
 * @param {(client: object, options?: { initialTab?: string }) => void} onSelect
 */
export const ClientCard = memo(function ClientCard({ client, onSelect }) {
  const { moduleType }  = useTrainerState()
  const readonly        = useReadonly()
  const { isSoccer, hasRank, hasGamification, hasCategories, hasPlayerRoles, hasPercentileTests, hasAssessments } = getModule(moduleType)
  const { color: rankColor } = useClientRank(client)

  if (hasAssessments) return <AssessmentClientCard client={client} readonly={readonly} onSelect={onSelect} />

  const profileType = client.profileType ?? 'tests_only'
  const biaScore    = calcBiaScore(client.lastBia, client.sesso, calcAge(client.dataNascita))
  const biaRank     = biaScore > 0 ? getBiaRankFromScore(biaScore) : null

  const categoria = hasCategories && client.categoria ? getCategoriaById(client.categoria) : null
  const roleObj   = hasPlayerRoles && client.ruolo ? PLAYER_ROLES.find(r => r.value === client.ruolo) : null
  const fasciaObj = isSoccer && client.categoria !== 'soccer'
    ? SOCCER_AGE_GROUPS.find(g => g.value === client.categoria)
    : null

  const age      = calcAge(client.dataNascita)
  // bia_only non fa test: niente riga "Nessun test"
  const showsTests = hasPercentileTests && getProfileCategory(profileType).hasTests
  const lastTest   = showsTests ? formatLastTestDate(client) : null

  const xp     = client.xp     ?? 0
  const xpNext = client.xpNext ?? 500
  const xpPct  = xpNext > 0 ? Math.min(Math.round((xp / xpNext) * 100), 100) : 0

  return (
    <button
      onClick={() => onSelect(client)}
      className="text-left w-full p-4 cursor-pointer transition-all duration-200 flex items-start gap-3 group rx-card"
    >
      {/* Badge rank — senza rank nel modulo, solo l'iniziale del nome */}
      {!hasRank ? (
        <InitialSquare name={client.name} />
      ) : profileType === 'complete' ? (
        <div className="flex gap-1.5 shrink-0">
          <RankSquare label={client.rank ?? 'F'} sub="TEST" color={rankColor} />
          <RankSquare label={biaRank?.label ?? 'F'} sub="BIA" color={biaRank?.color} />
        </div>
      ) : (
        <RankSquare
          label={profileType === 'bia_only' ? (biaRank?.label ?? 'F') : (client.rank ?? 'F')}
          color={profileType === 'bia_only' ? biaRank?.color : rankColor}
        />
      )}

      {/* Info */}
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <span className="font-display font-bold text-[15px] text-white truncate leading-tight">
          {client.name}
        </span>

        {/* Età e, nei moduli con test percentili, data dell'ultimo campionamento */}
        {(age !== null || showsTests) && (
          <span className="font-body text-[11px] text-white/40 truncate">
            {[
              age !== null && `${age} anni`,
              showsTests && (lastTest ? `Ultimo test ${lastTest}` : 'Nessun test'),
            ].filter(Boolean).join(' · ')}
          </span>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          {/* Livello */}
          {hasGamification && (
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-display"
              style={{
                color:  'color-mix(in srgb, var(--rx-accent) 55%, transparent)',
                border: '1px solid color-mix(in srgb, var(--rx-accent) 20%, transparent)',
              }}
            >
              LV.{client.level}
            </span>
          )}

          {/* Badge: categoria (PT) o ruolo (Soccer) */}
          {categoria && <Badge>{categoria.label}</Badge>}
          {roleObj && <Badge>{roleObj.label}</Badge>}
          {fasciaObj && (
            <Badge color={client.categoria === 'soccer_junior' ? '#a78bfa' : '#facc15'}>
              {fasciaObj.label}
            </Badge>
          )}
        </div>

        {/* XP bar mini */}
        {hasGamification && (
          <div className="flex items-center gap-2 mt-0.5">
            <div className="flex-1 h-[3px] rounded-full overflow-hidden"
              style={{ background: 'color-mix(in srgb, var(--rx-accent) 8%, transparent)' }}>
              <div className="h-full rounded-full"
                style={{ width: `${xpPct}%`, background: 'var(--rx-accent)' }} />
            </div>
            <span className="font-display text-[9px] shrink-0"
              style={{ color: 'color-mix(in srgb, var(--rx-accent) 55%, transparent)' }}>
              {xp.toLocaleString('it-IT')} XP
            </span>
          </div>
        )}
      </div>

      <svg className="shrink-0 text-white/20 group-hover:text-white/50 transition-colors mt-0.5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 18 15 12 9 6"/>
      </svg>
    </button>
  )
})

// ── Card Lipedema (tavole Main/MembroPazienti, MobilePazienti, MobileStaffPazienti) ─────────────
// readonly: un solo layout a ogni larghezza. Altrimenti sotto `lg` la card intera è un <button>
// senza azioni, da `lg` un <article> con bottoni distinti (niente interattivi annidati): i due
// layout sono nel DOM insieme e la visibilità la decide solo il CSS.

function AssessmentClientCard({ client, readonly, onSelect }) {
  const age        = calcAge(client.dataNascita)
  const meta       = formatAssessmentMeta(client, age)
  const hasNotice  = Boolean(client.privacyNotice)
  const handleOpen = () => onSelect(client)

  if (readonly) {
    return (
      <button
        type="button"
        onClick={handleOpen}
        className="rx-card w-full text-left cursor-pointer flex items-center gap-3 py-3 px-3.5"
      >
        <AssessmentInitial name={client.name} size={40} fontSize={16} />
        <AssessmentNameMeta name={client.name} meta={meta} nameSize={14} gap={3} />
      </button>
    )
  }

  const handleEvaluate = () => onSelect(client, { initialTab: ASSESSMENTS_TAB_ID })
  const primaryLabel   = hasNotice ? 'NUOVA VALUTAZIONE' : 'REGISTRA INFORMATIVA'

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="rx-card lg:hidden w-full text-left cursor-pointer flex flex-col gap-2.5 p-3.5"
      >
        <span className="flex items-center gap-3">
          <AssessmentInitial name={client.name} size={40} fontSize={16} />
          <AssessmentNameMeta name={client.name} meta={meta} nameSize={15} gap={2} />
          <span aria-hidden="true" className="shrink-0" style={{ color: META_COLOR }}>›</span>
        </span>
        {!hasNotice && <PrivacyNoticeWarning padding="7px 10px" />}
      </button>

      <article className="rx-card hidden lg:flex flex-col gap-3.5 p-4" aria-label={client.name}>
        <div className="flex items-center gap-3">
          <AssessmentInitial name={client.name} size={44} fontSize={18} />
          <AssessmentNameMeta name={client.name} meta={meta} nameSize={15} gap={3} />
        </div>
        {!hasNotice && <PrivacyNoticeWarning padding="8px 10px" />}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={hasNotice ? handleEvaluate : handleOpen}
            aria-label={`${primaryLabel} ${client.name}`}
            className={ACTION_BUTTON_CLASS}
            style={{ border: '1px solid var(--rx-accent)', color: 'var(--rx-accent)' }}
          >
            {primaryLabel}
          </button>
          <button
            type="button"
            onClick={handleOpen}
            aria-label={`APRI SCHEDA ${client.name}`}
            className={ACTION_BUTTON_CLASS}
            style={{ border: '1px solid rgba(255,255,255,0.12)', color: '#FFFFFF' }}
          >
            APRI SCHEDA
          </button>
        </div>
      </article>
    </>
  )
}

function AssessmentInitial({ name, size, fontSize }) {
  return (
    <div
      aria-hidden="true"
      className="shrink-0 rounded-[4px] flex items-center justify-center font-display font-black"
      style={{ width: size, height: size, fontSize, border: ACCENT_2_BORDER, color: 'var(--rx-accent-2)' }}
    >
      {name?.[0]?.toUpperCase()}
    </div>
  )
}

function AssessmentNameMeta({ name, meta, nameSize, gap }) {
  return (
    <span className="flex-1 min-w-0 flex flex-col" style={{ gap }}>
      <span className="font-display font-extrabold text-white truncate" style={{ fontSize: nameSize }}>{name}</span>
      {meta && <span className="font-body text-[12px]" style={{ color: META_COLOR }}>{meta}</span>}
    </span>
  )
}

function PrivacyNoticeWarning({ padding }) {
  return (
    <span className="block rounded-[3px] font-body text-[12px]" style={{ ...WARNING_STYLE, padding }}>
      Informativa non registrata
    </span>
  )
}

function InitialSquare({ name }) {
  return (
    <div
      className="w-10 h-10 rounded-[3px] flex items-center justify-center shrink-0"
      style={{ background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.08)' }}
    >
      <span className="font-display font-black text-[14px] text-white/50">
        {name?.[0]?.toUpperCase()}
      </span>
    </div>
  )
}

function RankSquare({ label, sub, color = 'var(--rx-accent)' }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <div
        className="w-10 h-10 rounded-[3px] flex items-center justify-center"
        style={{
          background: `color-mix(in srgb, ${color} 13%, transparent)`,
          border:     `2px solid color-mix(in srgb, ${color} 38%, transparent)`,
        }}
      >
        <span className="font-display font-black text-[14px]" style={{ color }}>
          {label}
        </span>
      </div>
      {sub && (
        <span className="font-display text-[8px] tracking-[1px]"
          style={{ color: `color-mix(in srgb, ${color} 45%, transparent)` }}>
          {sub}
        </span>
      )}
    </div>
  )
}
