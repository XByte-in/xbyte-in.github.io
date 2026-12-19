/**
 * The "Send an email" button. It is a mailto: link first: that opens the visitor's own email app, whichever one
 * they use. But a computer with no email app set up for mailto: (mail is read in the browser) does nothing at
 * all with such a link, and a page cannot ask in advance whether one is set up. So on a computer the page
 * watches what happens after the click: an email app opening takes the focus away from the page; if the page
 * still has it a moment later, nothing opened, and Gmail's compose page is opened in a new tab instead.
 * Phones always have an email app, so they get mailto: alone.
 */
export const FALLBACK_DELAY_MS = 800

export function mailtoLink(email: string): string {
  return `mailto:${email}`
}

export function webComposeLink(email: string): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`
}

export function isPhone(userAgent: string): boolean {
  return /Android|iPhone|iPad|iPod/i.test(userAgent)
}

/** Call from the mailto: link's click, without cancelling the click. */
export function openWebComposeIfNothingOpens(email: string) {
  if (isPhone(navigator.userAgent)) return
  let appOpened = false
  const noteOpened = () => {
    appOpened = true
  }
  const noteHidden = () => {
    if (document.hidden) appOpened = true
  }
  window.addEventListener('blur', noteOpened)
  document.addEventListener('visibilitychange', noteHidden)
  window.setTimeout(() => {
    window.removeEventListener('blur', noteOpened)
    document.removeEventListener('visibilitychange', noteHidden)
    if (appOpened || !document.hasFocus()) return
    // Still inside the time a browser allows a click to open a tab; if it is refused anyway, go there directly.
    // ("noopener" is not passed to window.open because it would then return null even when the tab opened.)
    const tab = window.open(webComposeLink(email), '_blank')
    if (tab) tab.opener = null
    else window.location.href = webComposeLink(email)
  }, FALLBACK_DELAY_MS)
}
