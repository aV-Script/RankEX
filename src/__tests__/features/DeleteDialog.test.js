import { createElement } from 'react'
import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { getModule, getTerminology, MODULES } from '../../config/modules.config.js'
import { DeleteDialog } from '../../features/client/client-dashboard/DeleteDialog.jsx'

function renderDialog(props = {}) {
  return renderToStaticMarkup(createElement(DeleteDialog, {
    clientName: 'Mario Rossi',
    clientLabel: 'Cliente',
    capabilities: getModule(MODULES.PERSONAL_TRAINING),
    terminology: getTerminology(MODULES.PERSONAL_TRAINING),
    onConfirm: () => {},
    onCancel: () => {},
    ...props,
  }))
}

describe('DeleteDialog (dentro Modal)', () => {
  it('usa l\'overlay di Modal: dal basso sotto lg, dialog modale con titolo e chiusura', () => {
    const html = renderDialog()
    expect(html).toContain('items-end lg:items-center')
    expect(html).toContain('role="dialog"')
    expect(html).toContain('aria-modal="true"')
    expect(html).toContain('Elimina cliente')
    expect(html).toContain('aria-label="Chiudi"')
  })

  it('mantiene testi, elenco, campo nome, ANNULLA e conferma disabilitata', () => {
    const html = renderDialog()
    expect(html).toContain('Mario Rossi')
    expect(html).toContain('Scrivi il nome per confermare')
    expect(html).toContain('Misurazioni BIA')
    expect(html).toContain('ANNULLA')
    expect(html).toMatch(/<button[^>]*disabled[^>]*>[\s\S]*ELIMINA DEFINITIVAMENTE/)
  })

  it('usa la label del modulo nel titolo', () => {
    expect(renderDialog({ clientLabel: 'Allievo' })).toContain('Elimina allievo')
  })
})
