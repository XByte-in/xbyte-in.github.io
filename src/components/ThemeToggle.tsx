import { useI18n } from '../i18n/I18nProvider'
import { useTheme } from '../theme'
import { MoonIcon, SunIcon } from './icons'

/** Shows the theme a tap switches to: a sun while the page is dark, a moon while it is light. */
export function ThemeToggle() {
  const { t } = useI18n()
  const { theme, toggle } = useTheme()
  const label = t(theme === 'dark' ? 'theme.toLight' : 'theme.toDark')
  return (
    <button type="button" className="theme-button" onClick={toggle} aria-label={label} title={label}>
      {theme === 'dark' ? <SunIcon width={20} height={20} /> : <MoonIcon width={20} height={20} />}
    </button>
  )
}
