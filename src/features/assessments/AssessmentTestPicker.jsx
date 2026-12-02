import { Modal } from '../../components/ui'
import { getLatestValidByTest } from '../../utils/lipedema'
import { LIPEDEMA_TESTS, LIPEDEMA_TEST_ORDER } from '../../config/lipedemaTests.config'
import { formatShortDate } from './assessmentFormat'

/**
 * "Quale test?": un bottone per test implementato, con l'ultima esecuzione valida.
 * Usato dal pannello riepilogo e dalla tab "Storico e trend".
 */
export function AssessmentTestPicker({ assessments, onPick, onClose }) {
  const latest = getLatestValidByTest(assessments)
  return (
    <Modal title="Quale test?" onClose={onClose}>
      <div className="flex flex-col gap-2">
        {LIPEDEMA_TEST_ORDER.map(testId => {
          const test = LIPEDEMA_TESTS[testId]
          return (
            <button
              key={testId}
              type="button"
              onClick={() => onPick(testId)}
              className="w-full min-h-[56px] text-left rounded-[4px] px-4 py-2.5 flex items-center justify-between gap-3 cursor-pointer bg-transparent transition-colors hover:bg-white/[.03]"
              style={{ border: '1px solid var(--rx-border)' }}
            >
              <span className="flex flex-col min-w-0">
                <span className="font-display font-bold text-[13px] text-white">{test.shortName}</span>
                <span className="font-body text-[12px] truncate" style={{ color: 'var(--rx-text-muted)' }}>{test.name}</span>
              </span>
              <span className="font-body text-[12px] shrink-0" style={{ color: 'var(--rx-text-muted)' }}>
                {latest[testId] ? `Ultima: ${formatShortDate(latest[testId].performedAt)}` : 'Mai eseguito'}
              </span>
            </button>
          )
        })}
      </div>
    </Modal>
  )
}
