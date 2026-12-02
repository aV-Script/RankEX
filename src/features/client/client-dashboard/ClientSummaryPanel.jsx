import { Button }          from '../../../components/ui'
import { XPBar }           from '../../../components/ui/XPBar'
import { AvatarDisplay }   from '../client-view/avatar/AvatarDisplay'
import { CoinsBadge }      from '../client-view/CoinsBadge'
import { PrivacyNoticeCard } from '../../assessments/PrivacyNotice'
import { getProfileCategory } from '../../../constants/bia'
import { formatDate }      from '../../assessments/assessmentFormat'
import { getStreakSummary } from '../../../utils/clientHome'
import { getSummaryBlocks, PRIMARY_ACTION } from './dashboardSummary'
import { StatsStrip }      from './StatsStrip'
import { ICON_PDF, ICON_RESET_PW, ICON_DELETE_CLIENT } from './clientDashboardIcons'

const PRIMARY_ACTION_LABELS = {
  [PRIMARY_ACTION.CAMPIONAMENTO]: '+ NUOVO CAMPIONAMENTO',
  [PRIMARY_ACTION.BIA]:           '+ RILEVAMENTO BIA',
  [PRIMARY_ACTION.VALUTAZIONE]:   '+ NUOVA VALUTAZIONE',
}

const ACTION_BUTTON_CLASS = 'w-full justify-start flex items-center gap-2.5'

/**
 * Riepilogo fisso della scheda cliente (ADR-023): un solo componente per tutti i
 * moduli, i blocchi li decide `getSummaryBlocks` (capability + profilo).
 * Da `lg` è la colonna sinistra sticky, sotto `lg` la testata compatta sopra la tab
 * (un solo render, classi responsive): le azioni STAMPA / RESET PASSWORD / ELIMINA
 * stanno qui solo da `lg`, sotto restano nel menu ⋮ della testata.
 */
export function ClientSummaryPanel({
  client, orgId, capabilities, terminology, profileType, campCount,
  rankObj, biaRankObj, ruoloObj, categoriaObj,
  primaryAction, isPrimaryActionDisabled, onPrimaryAction,
  canExportPdf, canResetPassword, canDelete,
  onExportPdf, onResetPassword, onRequestDelete,
  readonly, onRequestPrivacyNotice,
}) {
  const blocks    = getSummaryBlocks(capabilities, { profileType })
  const roleLabel = blocks.roleLabel ? (ruoloObj?.label ?? categoriaObj?.label ?? null) : null
  const mediaVal  = client.media != null ? Math.round(client.media) : null
  const hasRankValue = campCount > 0
  const { streak, multiplierText } = getStreakSummary(client)
  const hasActions = canExportPdf || canResetPassword || canDelete

  const statItems = [
    blocks.campionamenti   && { label: 'Campionamenti', value: campCount },
    blocks.sessionsPerWeek && { label: `${terminology.sessions} / sett.`, value: client.sessionsPerWeek ?? '—' },
    blocks.biaRank         && { label: 'BIA', value: biaRankObj?.label ?? '—' },
    blocks.biaHistory      && { label: 'Rilevamenti BIA', value: client.biaHistory?.length ?? 0 },
    blocks.biaHistory      && { label: 'Ultima BIA', value: client.lastBia?.date ?? '—' },
  ]
  const hasStats = statItems.some(Boolean)

  return (
    <aside
      aria-label={`Riepilogo ${client.name}`}
      className="rx-card rounded-[4px] overflow-hidden mx-4 mt-3 lg:ml-4 lg:mr-0 lg:mt-4 lg:sticky lg:top-[52px] lg:max-h-[calc(100vh-68px)] lg:overflow-y-auto"
    >
      <div className="h-[2px]" style={{ background: 'var(--rx-gradient)' }} />

      {/* Identità + rank/livello */}
      <div className="flex items-center gap-3 lg:gap-4 px-3 pt-3 pb-3 lg:px-5 lg:pt-5">
        <div className="relative shrink-0 w-12 h-12 lg:w-20 lg:h-20">
          {blocks.avatar ? (
            <>
              <AvatarDisplay
                avatarId={client.avatarId} orgId={orgId} width={80} height={80}
                style={{ borderRadius: '50%', width: '100%', height: '100%' }}
              />
              <div className="absolute inset-0 rounded-full pointer-events-none"
                style={{ border: '2px solid color-mix(in srgb, var(--rx-accent) 33%, transparent)', boxSizing: 'border-box' }} />
            </>
          ) : (
            <div
              className="w-full h-full rounded-full flex items-center justify-center"
              style={{ background: 'color-mix(in srgb, var(--rx-accent) 10%, transparent)', border: '2px solid color-mix(in srgb, var(--rx-accent) 25%, transparent)' }}
            >
              <span className="font-display font-black text-[18px] lg:text-[22px]" style={{ color: 'var(--rx-accent)' }}>
                {client.name?.[0]?.toUpperCase()}
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-1">
          {roleLabel && (
            <span className="font-display text-[9px] font-bold tracking-[2px] uppercase" style={{ color: 'var(--rx-accent)' }}>
              {roleLabel}
            </span>
          )}
          <div className="font-display font-black text-white text-[15px] lg:text-[17px] uppercase truncate leading-tight">
            {client.name}
          </div>
          {(blocks.rank || blocks.level) && (
            <div className="flex items-end gap-4">
              {blocks.rank && (
                <div>
                  <div className="font-display font-black leading-none text-[26px] lg:text-[38px]"
                    style={{ color: hasRankValue ? 'var(--rx-accent)' : 'rgba(255,255,255,0.15)' }}>
                    {hasRankValue ? (rankObj?.label ?? 'F') : '—'}
                  </div>
                  <div className="font-display text-[8px] font-bold tracking-[2px] uppercase" style={{ color: 'rgba(255,255,255,0.6)' }}>RANK</div>
                </div>
              )}
              {blocks.level && (
                <div>
                  <div className="font-display font-black text-white leading-none text-[18px] lg:text-[22px]">{client.level ?? 1}</div>
                  <div className="font-display text-[8px] font-bold tracking-[2px] uppercase" style={{ color: 'rgba(255,255,255,0.6)' }}>LV.</div>
                </div>
              )}
              {blocks.rank && hasRankValue && mediaVal != null && (
                <div className="ml-auto hidden lg:block">
                  <div className="font-display font-black text-[22px] leading-none" style={{ color: 'var(--rx-accent)' }}>{mediaVal}°</div>
                  <div className="font-display text-[8px] font-bold tracking-[2px] uppercase" style={{ color: 'rgba(255,255,255,0.6)' }}>MEDIA</div>
                </div>
              )}
            </div>
          )}
          {blocks.privacyNotice && (
            <span className="lg:hidden font-body text-[12px]"
              style={{ color: client.privacyNotice ? 'var(--rx-text-muted)' : 'var(--rx-warning)' }}>
              {client.privacyNotice ? `Informativa del ${formatDate(client.privacyNotice.deliveredAt)}` : 'Informativa non registrata'}
            </span>
          )}
        </div>
      </div>

      {blocks.level && (
        <div className="px-3 pb-3 lg:px-5 lg:pb-4">
          <XPBar xp={client.xp ?? 0} xpNext={client.xpNext ?? 0} color="var(--rx-accent)" size="sm" fullWidth />
        </div>
      )}

      {/* Dettaglio: solo da lg */}
      {hasStats && <div className="hidden lg:block"><StatsStrip items={statItems} /></div>}

      {(blocks.profile || blocks.streak || blocks.coins) && (
        <div className="hidden lg:flex flex-col gap-2 px-5 py-4" style={{ borderTop: '1px solid var(--rx-border)' }}>
          {blocks.profile && (
            <span className="font-body text-[12px]" style={{ color: 'var(--rx-text-muted)' }}>
              Profilo · <span className="text-white">{getProfileCategory(profileType).label}</span>
            </span>
          )}
          {blocks.streak && (
            <span className="font-body text-[12px]" style={{ color: 'var(--rx-text-muted)' }}>
              Striscia · <span className="text-white">{streak}</span> · {multiplierText}
            </span>
          )}
          {blocks.coins && (
            <div><CoinsBadge coins={client.coins ?? 0} /></div>
          )}
        </div>
      )}

      {blocks.privacyNotice && (
        <div className="hidden lg:block p-4" style={{ borderTop: '1px solid var(--rx-border)' }}>
          <PrivacyNoticeCard privacyNotice={client.privacyNotice ?? null} readonly={readonly} onRegister={onRequestPrivacyNotice} />
        </div>
      )}

      {primaryAction && (
        <div className="px-3 pb-3 lg:px-5 lg:pb-4" style={{ borderTop: undefined }}>
          <Button variant="primary" size="sm" className="w-full" disabled={isPrimaryActionDisabled} onClick={onPrimaryAction}>
            {PRIMARY_ACTION_LABELS[primaryAction]}
          </Button>
        </div>
      )}

      {hasActions && (
        <div className="hidden lg:flex flex-col gap-2 px-5 pb-5">
          {canExportPdf && (
            <Button variant="ghost" size="sm" className={ACTION_BUTTON_CLASS} onClick={onExportPdf}>
              {ICON_PDF} STAMPA
            </Button>
          )}
          {canResetPassword && (
            <Button variant="ghost" size="sm" className={ACTION_BUTTON_CLASS} onClick={onResetPassword}>
              {ICON_RESET_PW} RESET PASSWORD
            </Button>
          )}
          {canDelete && (
            <Button variant="dangerGhost" size="sm" className={ACTION_BUTTON_CLASS} onClick={onRequestDelete}>
              {ICON_DELETE_CLIENT} ELIMINA
            </Button>
          )}
        </div>
      )}
    </aside>
  )
}
