import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react'

export type Route = 'home' | 'privacy' | 'terms' | 'notFound'

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('popstate', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('popstate', listener)
  }
}

export function routeFor(pathname: string): Route {
  const path = pathname.replace(/index\.html$/, '').replace(/\/+$/, '')
  if (path === '') return 'home'
  if (path === '/privacy') return 'privacy'
  if (path === '/terms') return 'terms'
  return 'notFound'
}

export function useLocation(): { route: Route; key: string } {
  const key = useSyncExternalStore(subscribe, () => window.location.pathname + window.location.hash)
  return { route: routeFor(window.location.pathname), key }
}

/** Goes to an address on this site ("/terms/", "/#games") without reloading, keeping any ?lang= in place. */
export function navigate(to: string) {
  const target = new URL(to, window.location.origin)
  const lang = new URLSearchParams(window.location.search).get('lang')
  if (lang) target.searchParams.set('lang', lang)
  window.history.pushState(null, '', target)
  listeners.forEach((listener) => listener())
}

/** Scrolls to the address's #section if it has one, otherwise to the top. Call after the page has rendered. */
export function scrollToTarget() {
  const id = decodeURIComponent(window.location.hash.slice(1))
  const element = id ? document.getElementById(id) : null
  if (element) element.scrollIntoView()
  else window.scrollTo(0, 0)
}

export function Link({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  function handle(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return
    event.preventDefault()
    navigate(href)
  }
  return <a href={href} onClick={handle} {...rest} />
}
