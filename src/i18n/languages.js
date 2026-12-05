// The one list of UI languages.
//
// To add a language:
//   1. Copy src/i18n/oj/en-US.js and src/i18n/admin/en-US.js to
//      <code>.js in the same folders and translate the values.
//   2. Add one entry below, with the matching iView and Element UI locale
//      (iview/dist/locale/*, element-ui/lib/locale/lang/*).
//   3. Run `npm run i18n:check` to list missing or unused keys.
// Keys missing in a language fall back to English (DEFAULT_LOCALE).
//
// `value` is also what the backend stores in the user profile (`language`).
import ivenUS from 'iview/dist/locale/en-US'
import ivzhCN from 'iview/dist/locale/zh-CN'
import ivzhTW from 'iview/dist/locale/zh-TW'
import ivesES from 'iview/dist/locale/es-ES'

import elenUS from 'element-ui/lib/locale/lang/en'
import elzhCN from 'element-ui/lib/locale/lang/zh-CN'
import elzhTW from 'element-ui/lib/locale/lang/zh-TW'
import eles from 'element-ui/lib/locale/lang/es'

export const DEFAULT_LOCALE = 'en-US'

export const languages = [
  {value: 'en-US', label: 'English', iview: ivenUS, element: elenUS},
  {value: 'zh-CN', label: '简体中文', iview: ivzhCN, element: elzhCN},
  {value: 'zh-TW', label: '繁體中文', iview: ivzhTW, element: elzhTW},
  {value: 'es-ES', label: 'Español', iview: ivesES, element: eles}
]
