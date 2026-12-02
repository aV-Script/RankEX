import { useMemo } from 'react'
import { Button, SectionLabel } from '../../components/ui'
import { getLatestValidByTest, ASSESSMENT_OUTCOME } from '../../utils/lipedema'
import { LIPEDEMA_TESTS, LIPEDEMA_TEST_ORDER } from '../../config/lipedemaTests.config'
import { formatAssessmentPrimary } from './assessmentRegistry'
import { AssessmentBadges } from './AssessmentBadges'
import { formatDate } from './assessmentFormat'

const PLACEHOLDER_COUNT = LIPEDEMA_TEST_ORDER.length

/**
 * Tab "Valutazioni" del paziente (lipedema): una card per test implementato, anche
 * mai eseguito, con l'ultimo valore valido (per lato nei bilaterali), la data e gli
 * stessi badge dello storico (interrotta, invalidata, variante, lato incompleto:
 * non deve sembrare un valore ordinario, BUG-013). Il click apre "Storico e trend"
 * su quel test: `onOpenTest(testId)`.
 */
export function AssessmentTestCards({ assessmentsState, terminology, onOpenTest }) {
  const { assessments, isLoading, loadError, reload } = assessmentsState
  const latest = useMemo(() => getLatestValidByTest(assessments), [assessments])

  return (
    <section className="px-4 pt-6 flex flex-col gap-4">
      <SectionLabel className="!mb-0">◈ {terminology.assessments}</SectionLabel>

      {isLoading && assessments.length === 0 && (
        <div className="grid gap-3 sm:grid-cols-2" aria-busy="true" aria-label={`Caricamento ${terminology.assessments.toLowerCase()}`}>
          {Array.from({ length: PLACEHOLDER_COUNT }, (_, i) => (
            <div key={i} className="rx-card rounded-[4px] h-24 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && loadError && (
        <div className="rounded-[4px] p-4 flex flex-col items-start gap-3" style={{ border: '1px solid color-mix(in srgb, var(--rx-danger) 30%, transparent)' }}>
          <span className="font-body text-[13px]" style={{ color: 'var(--rx-danger)' }}>Impossibile caricare le valutazioni</span>
          <Button size="sm" variant="ghost" onClick={reload}>RIPROVA</Button>
        </div>
      )}

      {!loadError && !(isLoading && assessments.length === 0) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {LIPEDEMA_TEST_ORDER.map(testId => (
            <TestCard key={testId} test={LIPEDEMA_TESTS[testId]} assessment={latest[testId] ?? null} onOpen={() => onOpenTest(testId)} />
          ))}
        </div>
      )}
    </section>
  )
}

// ── Componenti locali ─────────────────────────────────────────────────────────

function TestCard({ test, assessment, onOpen }) {
  const isInvalidated = assessment?.outcome === ASSESSMENT_OUTCOME.INVALIDATED
  return (
    <button
      type="button"
      onClick={onOpen}
      className="rx-card rounded-[4px] p-4 min-h-[88px] text-left flex flex-col gap-1.5 cursor-pointer transition-colors hover:bg-white/[.03]"
    >
      <span className="flex items-baseline justify-between gap-x-3 gap-y-1 flex-wrap">
        <span className="font-display text-[11px] font-bold tracking-[1px] text-white">{test.shortName}</span>
        {assessment && (
          <span className="font-display font-black text-[18px]" style={{ color: isInvalidated ? 'var(--rx-text-muted)' : '#fff' }}>
            {formatAssessmentPrimary(assessment)}
          </span>
        )}
      </span>
      <span className="font-body text-[12px] break-words" style={{ color: 'var(--rx-text-muted)' }}>{test.name}</span>
      {assessment ? (
        <span className="flex items-center gap-2 flex-wrap">
          <span className="font-body text-[12px]" style={{ color: 'var(--rx-text-muted)' }}>{formatDate(assessment.performedAt)}</span>
          <AssessmentBadges assessment={assessment} />
        </span>
      ) : (
        <span className="font-body text-[12px]" style={{ color: 'var(--rx-text-muted)' }}>Mai eseguito</span>
      )}
    </button>
  )
}
