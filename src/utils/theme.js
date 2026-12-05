// Theme handling shared by both apps.
//
// The active theme is a class on <html> (`dark-theme`), so every element,
// including body and popups that UI libraries append to body, sees the same
// CSS variables (src/styles/theme/tokens.less). The vuex module
// src/store/modules/theme.js is the only caller.
import { STORAGE_KEY } from './constants'

export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark'
}

const DARK_CLASS = 'dark-theme'

export function loadTheme () {
  try {
    return window.localStorage.getItem(STORAGE_KEY.THEME) === THEMES.DARK ? THEMES.DARK : THEMES.LIGHT
  } catch (e) {
    return THEMES.LIGHT
  }
}

export function saveTheme (theme) {
  try {
    window.localStorage.setItem(STORAGE_KEY.THEME, theme)
  } catch (e) {
    // storage disabled: the theme still applies for this page view
  }
}

export function applyTheme (theme) {
  const root = document.documentElement
  if (theme === THEMES.DARK) {
    root.classList.add(DARK_CLASS)
  } else {
    root.classList.remove(DARK_CLASS)
  }
}
