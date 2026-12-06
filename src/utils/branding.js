// Branding (task 0012): the logo, favicon and name of the platform, set by the super admin
// from the admin panel (System Config > Branding). The values come from GET /api/website.
import { THEMES } from '@/utils/theme'

// The logo for the active theme; if only one of the two was uploaded, it is used for both.
// Returns '' when no logo was uploaded, so the caller shows the default (name or rocket).
export function logoFor (website, theme) {
  const light = website.brand_logo_light || ''
  const dark = website.brand_logo_dark || ''
  if (theme === THEMES.DARK) {
    return dark || light
  }
  return light || dark
}

// Replaces the browser tab icon when the admin uploaded one; otherwise the page keeps its own.
export function applyFavicon (url) {
  if (!url) {
    return
  }
  let link = document.querySelector("link[rel~='icon']")
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  link.href = url
}
