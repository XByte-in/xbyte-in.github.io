import type { AnchorHTMLAttributes, MouseEvent } from 'react'
import { useI18n } from './i18n/I18nProvider'
import { navigate } from './location'
import { localizeHref } from './paths'

/**
 * A link to a page of this site. `href` is written as for English ("/terms/", "/#games"); the link adds the
 * current language's prefix and moves without reloading the page.
 */
export function Link({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { locale } = useI18n()
  const target = localizeHref(locale, href)
  function handle(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return
    event.preventDefault()
    navigate(target)
  }
  return <a href={target} onClick={handle} {...rest} />
}
