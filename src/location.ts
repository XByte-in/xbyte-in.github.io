import { useSyncExternalStore } from 'react'
import { parsePath, type Route } from './paths'

const listeners = new Set<() => void>()
let serverPath = '/'

/** While pages are rendered to HTML at build time there is no browser address; this stands in for it. */
export function setServerPath(path: string) {
  serverPath = path
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('popstate', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('popstate', listener)
  }
}

const browserAddress = () => window.location.pathname + window.location.hash
const builtAddress = () => (typeof window === 'undefined' ? serverPath : window.location.pathname)

/** The page and language the address names. `key` changes on every move, including to a #section. */
export function useLocation(): { locale: string | null; route: Route; key: string } {
  const key = useSyncExternalStore(subscribe, browserAddress, builtAddress)
  return { ...parsePath(key.split('#')[0]), key }
}

/** Goes to an address on this site without reloading the page. */
export function navigate(to: string, options: { replace?: boolean } = {}) {
  const before = browserAddress()
  if (options.replace) window.history.replaceState(null, '', to)
  else window.history.pushState(null, '', to)
  listeners.forEach((listener) => listener())
  // A second click on the same #section changes nothing in the address, but the visitor may have scrolled away.
  if (browserAddress() === before) scrollToTarget()
}

/** Scrolls to the address's #section if it has one, opening it if it is closed, otherwise to the top. Call after the page has rendered. */
export function scrollToTarget() {
  const id = decodeURIComponent(window.location.hash.slice(1))
  const element = id ? document.getElementById(id) : null
  const section = element?.closest('details')
  if (section) section.open = true
  if (element) element.scrollIntoView()
  else window.scrollTo(0, 0)
}
