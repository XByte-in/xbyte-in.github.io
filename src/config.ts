/** Company details shown on the site. Change them here; nothing else needs editing. */
export const company = {
  name: 'XByte',
  /** A second name for search engines, which may show it when another company is called XByte too. */
  alternateName: 'XByte Games',
  siteUrl: 'https://xbyte-in.github.io',
}

/** The site's Google Analytics Measurement ID. It is public: every page that uses it shows it. See src/analytics.ts. */
export const analyticsId = 'G-2WW3HNX0BR'

/** Whether the site shows the contact section, its menu links and the contact buttons. */
export const showContact: boolean = true

/**
 * Whether they show the email address too. Off at the owner's request: LinkedIn is the only way offered (30 December
 * 2026). The privacy policy and the terms keep the address either way: Google Play requires one in the policy.
 */
export const showEmail: boolean = false

export const contact = {
  email: 'pranshugupta18@gmail.com',
  linkedin: 'https://www.linkedin.com/in/pranshugupta712/',
}
