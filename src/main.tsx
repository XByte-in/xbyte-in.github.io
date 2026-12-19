import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { detectLocale, I18nProvider } from './i18n/I18nProvider'
import { loadMessages } from './i18n/messages'
import './styles.css'

// The language's texts are loaded before the first paint, so the page never flashes in English first.
const locale = detectLocale()
const messages = await loadMessages(locale)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider initialLocale={locale} initialMessages={messages}>
      <App />
    </I18nProvider>
  </StrictMode>,
)
