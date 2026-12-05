// vue-i18n instance shared by both apps. Languages are declared in
// ./languages.js; this file only assembles their messages.
//
// Message layout per locale:
//   m.*          our strings, oj/<locale>.js and admin/<locale>.js merged
//   i.*, el.*    iView and Element UI built-in strings
import Vue from 'vue'
import VueI18n from 'vue-i18n'
import { languages, DEFAULT_LOCALE } from './languages'

Vue.use(VueI18n)

function buildMessages (lang) {
  const m = Object.assign({},
    require(`./oj/${lang.value}`).m,
    require(`./admin/${lang.value}`).m)
  return Object.assign({m}, lang.iview, lang.element)
}

const messages = {}
for (const lang of languages) {
  messages[lang.value] = buildMessages(lang)
}

// Language picked in the navbar by a visitor who is not logged in
// (logged-in users keep it in their profile, see store/modules/user.js).
const LOCALE_STORAGE_KEY = 'oj-language'

function savedLocale () {
  try {
    const value = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    return messages[value] ? value : DEFAULT_LOCALE
  } catch (e) {
    return DEFAULT_LOCALE
  }
}

const i18n = new VueI18n({
  locale: savedLocale(),
  fallbackLocale: DEFAULT_LOCALE,
  messages
})

export function setLocale (value) {
  if (!messages[value]) return
  i18n.locale = value
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, value)
  } catch (e) {
    // storage disabled: the language still applies for this page view
  }
}

export default i18n

export { languages, DEFAULT_LOCALE }
