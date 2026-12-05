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

export default new VueI18n({
  locale: DEFAULT_LOCALE,
  fallbackLocale: DEFAULT_LOCALE,
  messages
})

export { languages, DEFAULT_LOCALE }
