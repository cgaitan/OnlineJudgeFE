import types from '../types'
import { THEMES, loadTheme, saveTheme, applyTheme } from '@/utils/theme'

const state = {
  theme: loadTheme()
}

// Apply the saved theme as soon as the store is created, before the first
// render, so the page does not flash light first.
applyTheme(state.theme)

const getters = {
  theme: state => state.theme,
  isDarkTheme: state => state.theme === THEMES.DARK
}

const mutations = {
  [types.SET_THEME] (state, theme) {
    state.theme = theme
    saveTheme(theme)
    applyTheme(theme)
  }
}

const actions = {
  setTheme ({commit}, theme) {
    commit(types.SET_THEME, theme)
  },
  toggleTheme ({commit, state}) {
    commit(types.SET_THEME, state.theme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK)
  }
}

export default {
  state,
  getters,
  mutations,
  actions
}
