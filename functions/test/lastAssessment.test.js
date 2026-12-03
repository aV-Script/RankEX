/**
 * latestAssessmentAt (ADR-024 §1) e formatShortDate (TD-016): funzioni pure dei
 * file shared senza dipendenze.
 */
import { describe, it, expect } from 'vitest'
import { latestAssessmentAt } from '../src/shared/lastAssessment.js'
import { formatShortDate } from '../src/shared/timezone.js'

describe('latestAssessmentAt', () => {
  it('nessuna valutazione → null', () => {
    expect(latestAssessmentAt([])).toBeNull()
  })

  it('il performedAt più recente, indipendentemente dall\'ordine', () => {
    const list = [{ performedAt: '2026-10-10T09:00' }, { performedAt: '2026-10-25T08:30' }, { performedAt: '2026-10-25T07:00' }]
    expect(latestAssessmentAt(list)).toBe('2026-10-25T08:30')
  })

  it('ignora i documenti senza performedAt testuale', () => {
    expect(latestAssessmentAt([{}, null, { performedAt: 5 }, { performedAt: '2026-01-02T10:00' }])).toBe('2026-01-02T10:00')
    expect(latestAssessmentAt([{}])).toBeNull()
  })
})

describe('formatShortDate (Europe/Rome)', () => {
  it('23:30Z del 23 ott è già il 24 a Roma (ora legale)', () => {
    expect(formatShortDate(new Date('2026-10-23T23:30:00Z'))).toBe('24 ott')
  })

  it('23:30Z del 2 dic è già il 3 a Roma (ora solare)', () => {
    expect(formatShortDate(new Date('2026-12-02T23:30:00Z'))).toBe('03 dic')
  })

  it('senza argomento usa adesso', () => {
    expect(formatShortDate()).toMatch(/^\d{2} \S+$/)
  })
})
