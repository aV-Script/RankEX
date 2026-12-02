import { describe, it, expect } from 'vitest'
import { countFilledTests } from '../../components/modals/campionamento-modal/useCampionamento.js'

const CONFIG = [{ stat: 'a' }, { stat: 'b' }, { stat: 'c' }]

describe('countFilledTests', () => {
  it('nessun test compilato: 0', () => {
    expect(countFilledTests(CONFIG, { a: null, b: null, c: null })).toBe(0)
  })

  it('conta solo i test con percentile calcolato, anche se 0', () => {
    expect(countFilledTests(CONFIG, { a: 0, b: 55, c: null })).toBe(2)
  })

  it('tutti compilati: M di M', () => {
    expect(countFilledTests(CONFIG, { a: 10, b: 20, c: 30 })).toBe(CONFIG.length)
  })

  it('stat assente da liveStats: non compilato', () => {
    expect(countFilledTests(CONFIG, { a: 10 })).toBe(1)
  })
})
