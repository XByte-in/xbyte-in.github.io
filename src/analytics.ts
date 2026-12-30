import { useSyncExternalStore } from 'react'
import { analyticsId, company } from './config'

/**
 * Visitor numbers with Google Analytics, only for visitors who agree. Until "Accept" is chosen nothing is requested
 * from Google and no cookie is set. The choice is saved; "Decline" also stops a running count and deletes its cookies.
 * Page views after the first are counted by Analytics itself ("Enhanced measurement" follows the browser's history),
 * so the site must not send any of its own: every move would be counted twice.
 */
export type Consent = 'granted' | 'denied'

const STORAGE_KEY = 'xbyte.analytics'
const listeners = new Set<() => void>()
let choice: Consent | null = null
let reopened = false
let loaded = false
let blocked = false

export function readConsent(saved: string | null): Consent | null {
  return saved === 'granted' || saved === 'denied' ? saved : null
}

/** Only the published site is counted, not a local server or a copy of the site elsewhere. */
export const isLiveSite = (origin: string) => origin === company.siteUrl

/** The names of Analytics' own cookies in a `document.cookie` text. */
export function analyticsCookies(cookies: string): string[] {
  return cookies.split(';').map((c) => c.split('=')[0].trim()).filter((name) => name === '_ga' || name.startsWith('_ga_'))
}

/**
 * Google's tag keeps events for a few seconds and sends them together, and its own switch stops only new ones. This rule
 * makes the browser refuse every request to another server, so what is still waiting is never sent. The site itself
 * needs none. A page cannot take such a rule back: it lasts until the page is loaded again.
 */
function blockOtherServers() {
  blocked = true
  const rule = document.createElement('meta')
  rule.httpEquiv = 'Content-Security-Policy'
  rule.content = "connect-src 'self'; img-src 'self' data:"
  document.head.append(rule)
}

function apply() {
  const page = window as unknown as Record<string, unknown> & { dataLayer?: unknown[] }
  // Google's own switch: while it is true, a tag that is already loaded sends nothing and sets no cookies.
  page[`ga-disable-${analyticsId}`] = choice !== 'granted'
  if (choice !== 'granted') {
    if (loaded && !blocked) blockOtherServers()
    for (const name of analyticsCookies(document.cookie))
      for (const domain of ['', `; domain=${window.location.hostname}`]) document.cookie = `${name}=; max-age=0; path=/${domain}`
    return
  }
  if (blocked) return window.location.reload() // agreed again after declining on this same page
  if (loaded || !isLiveSite(window.location.origin)) return
  loaded = true
  const dataLayer = (page.dataLayer ??= [])
  // Google's tag reads the `arguments` object itself; an ordinary array is ignored.
  const gtag: (...args: unknown[]) => void = function () {
    dataLayer.push(arguments)
  }
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  gtag('js', new Date())
  gtag('config', analyticsId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${analyticsId}`
  document.head.append(script)
}

const notify = () => listeners.forEach((listener) => listener())

/** Call once when the page starts: goes by the choice saved on an earlier visit, and follows one made in another tab. */
export function startAnalytics() {
  try {
    choice = readConsent(localStorage.getItem(STORAGE_KEY))
  } catch {
    /* storage is blocked: the visitor is asked again on each visit */
  }
  apply()
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return
    choice = readConsent(event.key === null ? null : event.newValue)
    apply()
    notify()
  })
}

export function setConsent(picked: Consent) {
  choice = picked
  reopened = false
  try {
    localStorage.setItem(STORAGE_KEY, picked)
  } catch {
    /* not saved; the choice still applies to this visit */
  }
  apply()
  notify()
}

/** Shows the question again, for the "Cookie settings" button at the bottom of every page. */
export function reopenConsent() {
  reopened = true
  notify()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** Whether to show the question: 'ask' on a first visit, 'reopened' from the footer. Never part of the built HTML. */
export function useConsentPrompt(): 'ask' | 'reopened' | null {
  return useSyncExternalStore(subscribe, () => (reopened ? 'reopened' : choice ? null : 'ask'), () => null)
}
