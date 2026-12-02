import { memo }                                        from 'react'
import { useTrainerState }                             from '../../../context/TrainerContext'
import { getModule, PLAYER_ROLES, SOCCER_AGE_GROUPS }  from '../../../config/modules.config'
import { getCategoriaById }                            from '../../../constants'
import { calcBiaScore, getBiaRankFromScore }           from '../../../utils/bia'
import { getProfileCategory }                          from '../../../constants/bia'
import { calcAge }                                     from '../../../utils/validation'
import { useClientRank }                               from '../../../hooks/useClientRank'
import { Badge }                                       from '../../../components/ui'

export const ClientCard = memo(function ClientCard({ client, onSelect }) {
  const { moduleType }  = useTrainerState()
  const { isSoccer, hasRank, hasGamification, hasCategories, hasPlayerRoles, hasPercentileTests } = getModule(moduleType)
  const { color: rankColor } = useClientRank(client)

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
  const lastTest   = showsTests ? client.campionamenti?.[0]?.date : null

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
