import { contact, showEmail } from '../config'
import { mailtoLink, openWebComposeIfNothingOpens } from '../email'
import { useI18n } from '../i18n/I18nProvider'
import { LinkedinIcon, MailIcon } from './icons'

/** The way to reach XByte: an email when the address is shown on the site, otherwise LinkedIn. */
export function ContactButton() {
  const { t } = useI18n()
  if (showEmail)
    return (
      <a className="button primary" href={mailtoLink(contact.email)} onClick={() => openWebComposeIfNothingOpens(contact.email)}>
        <MailIcon width={18} height={18} />{t('contact.emailButton')}
      </a>
    )
  return (
    <a className="button primary" href={contact.linkedin} target="_blank" rel="noopener noreferrer">
      <LinkedinIcon width={18} height={18} />{t('contact.linkedinButton')}
    </a>
  )
}
