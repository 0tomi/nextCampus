import { test, expect, type BrowserContext, type Page } from '@playwright/test'

/**
 * Public, read-only smoke checks for anonymous visitors.
 * No accounts, uploads, or shared database writes.
 */

const PREFERENCES_KEY = 'nextcampus_user_preferences_v1'
const RESERVED_ROOT_SEGMENTS = new Set(['admin', 'api', 'configurar', 'mapa'])
const RESERVED_YEAR_SEGMENTS = new Set(['calendario'])
const MOBILE_VIEWPORT = { width: 390, height: 844 }
const DESKTOP_VIEWPORT = { width: 1440, height: 1000 }

async function openConfiguredMobileHome(page: Page, context: BrowserContext) {
  const prefs = { hiddenYears: [], hiddenSubjects: [], hiddenCommissions: [] }
  await context.addCookies([{ name: PREFERENCES_KEY, value: encodeURIComponent(JSON.stringify(prefs)), domain: 'localhost', path: '/' }])
  await page.addInitScript(([key, value]) => localStorage.setItem(key, JSON.stringify(value)), [PREFERENCES_KEY, prefs] as const)
  await page.setViewportSize(MOBILE_VIEWPORT)
  await page.goto('/')
}

async function internalPaths(page: Page) {
  const hrefs = await page.locator('a[href^="/"]').evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
  return hrefs.map((href) => href.split(/[?#]/)[0].split('/').filter(Boolean))
}

/** Finds a public subject page from the links reachable on home or on a year page. */
async function findSubjectPath(page: Page): Promise<string | null> {
  const isPublic = (segments: string[]) => segments.length > 0 && !RESERVED_ROOT_SEGMENTS.has(segments[0])
  const toSubject = (segments: string[][]) => segments
    .filter((s) => isPublic(s) && s.length >= 2 && !RESERVED_YEAR_SEGMENTS.has(s[1]))
    .map((s) => `/${s[0]}/${s[1]}`)[0] ?? null

  await page.goto('/')
  const homePaths = await internalPaths(page)
  const fromHome = toSubject(homePaths)
  if (fromHome) return fromHome

  const yearPath = homePaths.find((s) => isPublic(s) && s.length === 1)
  if (!yearPath) return null
  await page.goto(`/${yearPath[0]}`)
  return toSubject(await internalPaths(page))
}

test.describe('mobile home', () => {
  test.beforeEach(async ({ page, context }) => {
    await openConfiguredMobileHome(page, context)
  })

  test('navigation drawer › closed and reopened › paints only while open', async ({ page }) => {
    const drawer = page.getByRole('dialog', { name: 'Menú principal', includeHidden: true })
    await expect(drawer).toHaveCSS('display', 'none')
    await page.getByRole('button', { name: 'Abrir menú', exact: true }).click()
    await expect(drawer).toBeVisible()
    await expect(drawer).toHaveAttribute('open', '')
    await page.getByRole('button', { name: 'Cerrar menú', exact: true }).click()
    await expect(drawer).toHaveCSS('display', 'none')
    await expect(page.getByRole('button', { name: 'Abrir menú', exact: true })).toBeFocused()
  })

  test('calendar toggle › expands and collapses without navigation or horizontal overflow', async ({ page }) => {
    await page.getByRole('button', { name: 'Ver calendario', exact: true }).click()
    const toggle = page.getByRole('button', { name: 'Ocultar calendario', exact: true })
    const calendar = page.locator('#home-mobile-calendar')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(calendar).toBeVisible()
    await expect(calendar.getByRole('button', { name: 'Mes anterior' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false)
    await toggle.click()
    await expect(calendar).toBeHidden()
    await expect(page).toHaveURL(/\/$/)
  })

  test('agenda › day selection › only the selected day remains until cleared', async ({ page }) => {
    await page.getByRole('button', { name: 'Ver calendario', exact: true }).click()
    const calendar = page.locator('#home-mobile-calendar')
    // The adjacent list is the independent home upcoming agenda, not calendar results.
    const upcoming = page.locator('#home-mobile-calendar + div')
    const day = calendar.getByRole('button', { name: '21', exact: true })
    const viewMonth = calendar.getByRole('button', { name: 'Ver mes', exact: true })
    await expect(upcoming).toBeVisible()

    await day.click()
    await expect(viewMonth).toBeVisible()
    await expect(upcoming).toBeHidden()
    await viewMonth.click()
    await expect(upcoming).toBeVisible()

    // Clicking the selected day again clears the selection.
    await day.click()
    await expect(upcoming).toBeHidden()
    await day.click()
    await expect(upcoming).toBeVisible()

    // Changing month clears the selection.
    await day.click()
    await calendar.getByRole('button', { name: 'Mes siguiente', exact: true }).click()
    await expect(upcoming).toBeVisible()

    // Closing the calendar clears the selection.
    await day.click()
    await expect(upcoming).toBeHidden()
    await page.getByRole('button', { name: 'Ocultar calendario', exact: true }).click()
    await expect(upcoming).toBeVisible()
    await page.getByRole('button', { name: 'Ver calendario', exact: true }).click()
    await expect(viewMonth).toHaveCount(0)
    await expect(upcoming).toBeVisible()
  })
})

test.describe('desktop', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(DESKTOP_VIEWPORT)
  })

  test('home sidebar › does not repeat the career heading', async ({ page }) => {
    await page.goto('/')
    const heading = page.getByRole('heading', { level: 1 }).first()
    await expect(heading).toBeVisible()
    const career = (await heading.innerText()).trim()
    const sidebar = page.getByRole('complementary')
    await expect(sidebar.getByText(career)).toHaveCount(0)
    await expect(sidebar.getByText('Carrera', { exact: true })).toHaveCount(0)
  })

  test('about modal › opened from home › closes with Escape and the close button without key warnings', async ({ page }) => {
    const keyWarnings: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error' && /Each child in a list should have a unique/.test(message.text())) {
        keyWarnings.push(message.text())
      }
    })
    await page.goto('/')
    const openAbout = page.getByRole('button', { name: 'Nosotros', exact: true })
    const dialog = page.getByRole('dialog', { name: 'Sobre nosotros' })
    await expect(dialog).toBeHidden()

    await openAbout.click()
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()

    await openAbout.click()
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Cerrar', exact: true }).click()
    await expect(dialog).toBeHidden()

    expect(keyWarnings).toEqual([])
  })

  test('subject quiz banner › clicking its outer padding › opens the quiz without upload controls', async ({ page }) => {
    const subjectPath = await findSubjectPath(page)
    expect(subjectPath, 'Se necesita al menos una materia pública').toBeTruthy()
    await page.goto(subjectPath!)
    const banner = page.getByRole('link', { name: /^Quiz de / })
    await expect(banner).toBeVisible()
    await banner.click({ position: { x: 5, y: 5 } })
    await expect(page).toHaveURL(new RegExp(`${subjectPath}/quiz$`))
    await expect(page.getByRole('heading', { name: /^Quiz · / })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Subir banco de preguntas', exact: true })).toHaveCount(0)
  })
})
