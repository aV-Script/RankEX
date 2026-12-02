/**
 * Scheda cliente con riepilogo fisso (STORY-063, ADR-023) su rankex-dev, org qa-pt / qa-soccer /
 * qa-lipedema col cliente di base: da lg colonna sinistra sticky con le azioni (niente ⋮),
 * sotto lg testata compatta con il menu ⋮; niente tab "Atleta"; tab iniziale = prima visibile;
 * nessuna CTA né azione che scrive per staff_readonly. Solo letture, nessun dato creato.
 * Misure: boundingBox e scrollWidth (layoutHelpers.js), mai dichiarazioni.
 */
import { test, expect, openClient } from '../fixtures.js'
import { QA_ORGS, qaUsers } from '../qaDev.config.js'
import { expectNoHorizontalScroll, DESKTOP_MIN_WIDTH, PX_TOLERANCE } from '../layoutHelpers.js'

const DESKTOP = { width: 1366, height: 768 }
const MOBILE  = { width: 360,  height: 640 }
const PANEL_COLUMN_PX = 320
const PANEL_MARGIN_LEFT_PX = 16
const PANEL_STICKY_TOP_PX = '52px' // lg:top-[52px]: sotto la barra in alto

const FIRST_TAB = { pt: /^test$/i, soccer: /^test$/i, lipedema: /^valutazioni$/i }
const PRIMARY_CTA = { pt: /^\+ NUOVO CAMPIONAMENTO$/, soccer: /^\+ NUOVO CAMPIONAMENTO$/, lipedema: /^\+ NUOVA VALUTAZIONE$/ }

async function openBaseClient(openAs, moduleKey, role, viewport) {
  const user = qaUsers(moduleKey).find(candidate => candidate.role === role)
  const page = await openAs(user.key)
  await page.setViewportSize(viewport)
  await openClient(page, QA_ORGS[moduleKey].baseClient.name)
  return page
}

for (const moduleKey of Object.keys(QA_ORGS)) {
  test.describe(`${QA_ORGS[moduleKey].name}: riepilogo della scheda cliente`, () => {
    test(`trainer a ${DESKTOP.width} px: pannello sticky a sinistra, azioni nel pannello, nessun ⋮ né tab Atleta`, async ({ openAs }) => {
      const page  = await openBaseClient(openAs, moduleKey, 'trainer', DESKTOP)
      const panel = page.getByRole('complementary', { name: /^Riepilogo / })
      await expect(panel).toBeVisible()
      const box = await panel.boundingBox()
      // colonna di 320 px meno il margine sinistro del pannello
      expect(Math.abs(box.width - (PANEL_COLUMN_PX - PANEL_MARGIN_LEFT_PX))).toBeLessThanOrEqual(PX_TOLERANCE)
      // Sticky misurato dallo stile calcolato: con una scheda corta la pagina non scorre
      const sticky = await panel.evaluate(element => {
        const style = getComputedStyle(element)
        return { position: style.position, top: style.top }
      })
      expect(sticky).toEqual({ position: 'sticky', top: PANEL_STICKY_TOP_PX })

      await expect(panel.getByRole('button', { name: PRIMARY_CTA[moduleKey] })).toBeVisible()
      await expect(panel.getByRole('button', { name: 'STAMPA' })).toBeVisible()
      await expect(panel.getByRole('button', { name: 'ELIMINA' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Azioni', exact: true })).toBeHidden()
      await expect(page.getByRole('button', { name: /^atleta$/i })).toHaveCount(0)
      await expect(page.locator('header').getByRole('button', { name: FIRST_TAB[moduleKey] }))
        .toHaveAttribute('aria-current', 'page')
      await expectNoHorizontalScroll(page)
    })

    test(`trainer a ${MOBILE.width} px: testata compatta con CTA, azioni nel menu ⋮, nessuno scroll orizzontale`, async ({ openAs }) => {
      expect(MOBILE.width).toBeLessThan(DESKTOP_MIN_WIDTH)
      const page  = await openBaseClient(openAs, moduleKey, 'trainer', MOBILE)
      const panel = page.getByRole('complementary', { name: /^Riepilogo / })
      await expect(panel).toBeVisible()
      await expect(panel.getByRole('button', { name: PRIMARY_CTA[moduleKey] })).toBeVisible()
      await expect(panel.getByRole('button', { name: 'ELIMINA' })).toBeHidden()

      await page.getByRole('button', { name: 'Azioni', exact: true }).click()
      await expect(page.getByRole('button', { name: /esporta pdf/i })).toBeVisible()
      await expect(page.getByRole('button', { name: /^elimina$/i })).toBeVisible()
      await expectNoHorizontalScroll(page)
    })

    test(`staff_readonly a ${DESKTOP.width} px: nessuna CTA, reset password né ELIMINA`, async ({ openAs }) => {
      const page  = await openBaseClient(openAs, moduleKey, 'staff_readonly', DESKTOP)
      const panel = page.getByRole('complementary', { name: /^Riepilogo / })
      await expect(panel).toBeVisible()
      await expect(panel.getByRole('button', { name: /^\+ / })).toHaveCount(0)
      await expect(panel.getByRole('button', { name: /^ELIMINA$|^RESET PASSWORD$/ })).toHaveCount(0)
    })
  })
}
