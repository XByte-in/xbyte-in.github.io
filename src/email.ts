/**
 * Where the "Send an email" button goes. A mailto: link opens a compose window only when the device has an email
 * app set up to handle it. Phones do, so they get mailto:. Many computers do not (mail is read in the browser),
 * and there the link silently does nothing, so a computer gets Gmail's compose page in a new tab instead. The
 * address itself is always shown next to the button for anyone who uses neither.
 */
export function composeLink(email: string, userAgent: string): { href: string; newTab: boolean } {
  if (/Android|iPhone|iPad|iPod/i.test(userAgent)) return { href: `mailto:${email}`, newTab: false }
  return { href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`, newTab: true }
}
