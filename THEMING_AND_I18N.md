# Theming and languages

How colours and UI languages are organised in this frontend, and how to change them. Both apps (`oj` with iView, `admin` with Element UI) share everything below.

## Theme (light / dark)

```
src/styles/theme/
├── tokens.less        # the colour variables, light and dark values  <- change colours here
├── base.less          # html/body background and text, links, selection
├── iview-dark.less    # dark colours for iView internals (oj app)
├── element-dark.less  # dark colours for Element UI internals (admin app)
└── vendor.less        # dark colours for Simditor, highlight.js, default CodeMirror
src/utils/theme.js         # load/save the choice (localStorage 'oj-theme'), put the class on <html>
src/store/modules/theme.js # state `theme`, getters `theme` / `isDarkTheme`, actions `toggleTheme` / `setTheme`
src/components/ThemeToggle.vue  # the floating sun/moon button, used by both App.vue
```

Entry points: `src/styles/index.less` (oj) and `src/pages/admin/style.less` (admin) import the files above in that order, after the UI library CSS.

How it works: the dark theme is the class `dark-theme` on `<html>`. `tokens.less` redefines the CSS variables under that class, so anything that uses `var(--…)` switches automatically, including popups that libraries append to `<body>`.

Rules for new code:

- In components use the variables, never fixed colours: `--bg-primary` (page), `--bg-secondary` (cards, panels), `--bg-tertiary` (headers, hover), `--bg-input`, `--bg-code`, `--text-primary`, `--text-secondary`, `--text-disabled`, `--border-color`, `--shadow-light`, `--shadow-dark`, `--blue-primary`, `--blue-hover`. Then the component needs no dark-mode rules at all.
- Only colours that a UI library hard-codes go in `iview-dark.less` / `element-dark.less` / `vendor.less`, under `.dark-theme { … }`.
- To read the theme in a component: `...mapGetters(['isDarkTheme'])`. The code editors use it to switch CodeMirror to the `material` theme.
- A new colour that several places need becomes a new token in `tokens.less` with both a light and a dark value.

## Languages

```
src/i18n/
├── languages.js       # the one list of languages (+ iView / Element locale for each)
├── index.js           # builds the vue-i18n instance from that list
├── oj/<locale>.js     # strings of the oj app,    export const m = {...}
└── admin/<locale>.js  # strings of the admin app, export const m = {...}
build/check-i18n.js    # `npm run i18n:check`
```

Templates use `$t('m.Some_Key')`. Both files of a locale are merged under `m`. Missing keys fall back to English (`en-US`).

To add a language, for example French:

1. Copy `src/i18n/oj/en-US.js` to `src/i18n/oj/fr-FR.js` and `src/i18n/admin/en-US.js` to `src/i18n/admin/fr-FR.js`, translate the values.
2. In `src/i18n/languages.js` import `iview/dist/locale/fr-FR` and `element-ui/lib/locale/lang/fr` and add `{value: 'fr-FR', label: 'Français', iview: …, element: …}`.
3. Run `npm run i18n:check`. It lists keys missing in the new language and fails if the code uses a key English does not define.

The language appears in Settings > Profile. The choice is stored in the user's profile on the backend (`language`) and applied when the profile loads.

`npm run i18n:check` also runs in the all-in-one Docker build, so a key used in the code but missing in English stops the build instead of showing `m.Some_Key` on screen.
