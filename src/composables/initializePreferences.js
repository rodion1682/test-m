import { useCurrencyStore } from '@/stores/preferences/currency'
import { useLanguageStore } from '@/stores/preferences/language'

const pendingLanguage = new WeakMap()
const pendingPreferences = new WeakMap()

export function initializeLanguage() {
  const language = useLanguageStore()
  if (!pendingLanguage.has(language)) {
    pendingLanguage.set(
      language,
      language.initializeLanguages({ waitForTranslations: false }),
    )
  }
  return pendingLanguage.get(language)
}

export function initializePreferences() {
  const language = useLanguageStore()
  if (!pendingPreferences.has(language)) {
    const currency = useCurrencyStore()
    pendingPreferences.set(
      language,
      Promise.all([initializeLanguage(), currency.initializeCurrencies()]),
    )
  }
  return pendingPreferences.get(language)
}
