/**
 * Cosa mostra il riepilogo fisso della scheda cliente (ClientSummaryPanel) e quale
 * azione primaria offre — senza JSX, deciso solo da capability e profilo
 * (mai da moduleType/isSoccer), così è testabile da solo (ADR-023).
 */

export const PRIMARY_ACTION = Object.freeze({
  CAMPIONAMENTO: 'campionamento',
  BIA:           'bia',
  VALUTAZIONE:   'valutazione',
})

const PROFILE_TESTS_ONLY = 'tests_only'
const PROFILE_BIA_ONLY   = 'bia_only'

/**
 * @param {object} capabilities — getModule(moduleType)
 * @param {{ profileType?: string }} options
 * @returns {Record<string, boolean>} blocchi da mostrare
 */
export function getSummaryBlocks(capabilities, { profileType = PROFILE_TESTS_ONLY } = {}) {
  const hasProfiles = Boolean(capabilities.hasProfileTypes)
  // bia_only non ha test né rank da test: niente "RANK —" e "Campionamenti 0"
  const hasTestRank = Boolean(capabilities.hasRank) && profileType !== PROFILE_BIA_ONLY
  return {
    avatar:          Boolean(capabilities.hasGamification),
    roleLabel:       Boolean(capabilities.hasPlayerRoles || capabilities.hasCategories),
    rank:            hasTestRank,
    level:           Boolean(capabilities.hasGamification),
    streak:          Boolean(capabilities.hasGamification),
    coins:           Boolean(capabilities.hasGamification),
    campionamenti:   hasTestRank,
    sessionsPerWeek: Boolean(capabilities.hasGamification),
    profile:         hasProfiles,
    biaRank:         hasProfiles && profileType !== PROFILE_TESTS_ONLY,
    biaHistory:      Boolean(capabilities.hasBia) && !hasProfiles,
    privacyNotice:   Boolean(capabilities.hasAssessments),
  }
}

/**
 * CTA primaria del pannello. Le condizioni sono quelle che prima stavano nelle
 * tab: niente azione in sola lettura, campionamento solo se il profilo ha i test,
 * rilevamento BIA per i profili solo-BIA, valutazione per i moduli con valutazioni.
 * @returns {'campionamento'|'bia'|'valutazione'|null}
 */
export function getPrimaryAction(capabilities, { hasTests, profileType = PROFILE_TESTS_ONLY, readonly = false }) {
  if (readonly) return null
  if (capabilities.hasAssessments) return PRIMARY_ACTION.VALUTAZIONE
  if (hasTests) return PRIMARY_ACTION.CAMPIONAMENTO
  if (capabilities.hasProfileTypes && profileType === PROFILE_BIA_ONLY) return PRIMARY_ACTION.BIA
  return null
}
