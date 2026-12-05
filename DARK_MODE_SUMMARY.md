# Dark Mode Implementation Summary

## Overview
Dark mode has been successfully implemented for the Online Judge frontend with a toggle button to switch between light and dark themes.

## Files Created

### 1. Theme Variables (`src/styles/_theme.less`)
- Defines CSS custom properties for light and dark color schemes
- Colors are automatically applied via CSS variable inheritance

### 2. Dark Mode Toggle Component (`src/pages/oj/components/DarkModeToggle.vue`)
- Reusable Vue component with sun/moon icons
- Uses Font Awesome icons
- Persists user preference in localStorage

### 3. Comprehensive Dark Mode Styles
- `src/styles/_darkmode.less` - General dark mode styles for all components
- `src/styles/_darkmode-admin.less` - Admin panel specific dark mode styles (Element UI)

## Files Modified

### Core Styles
1. **`src/styles/common.less`**
   - Updated to use CSS variables for background and text colors
   - Added dark theme class support
   - Theme transition animations

2. **`src/styles/iview-custom.less`**
   - Updated iView component colors to use CSS variables
   - Added `.dark-theme` class adjustments

3. **`src/styles/index.less`**
   - Added import for `_darkmode.less`

### Store Management
4. **`src/store/index.js`**
   - Added `theme` state (defaults to 'light', persists from localStorage)
   - Added `toggleTheme` action
   - Added `SET_THEME` mutation

5. **`src/store/types.js`**
   - Added `SET_THEME` type for theme changes

### OJ Pages
6. **`src/pages/oj/App.vue`**
   - Added DarkModeToggle component
   - Added theme state getter
   - Applied `.dark-theme` class conditionally to root div

7. **`src/pages/oj/index.js`**
   - Added Font Awesome CDN injection for icons

8. **`src/pages/oj/components/NavBar.vue`**
   - Updated to use CSS variables
   - Removed hardcoded colors

9. **`src/pages/oj/components/verticalMenu/verticalMenu.vue`**
   - Updated card styles to support dark mode

### Admin Pages
10. **`src/pages/admin/App.vue`**
    - Added DarkModeToggle component
    - Added theme state getter
    - Applied `.dark-theme` class conditionally
    - Updated to use CSS variables

11. **`src/pages/admin/index.js`**
    - Added Font Awesome CDN injection

12. **`src/pages/admin/components/TopNav.vue`**
    - Updated to use CSS variables for background

13. **`src/pages/admin/style.less`**
    - Added imports for theme and dark mode styles
    - Added admin-specific Element UI dark mode overrides

14. **`src/pages/admin/components/Panel.vue`**
    - Updated panel component to use CSS variables
    - Added dark mode shadow adjustments

## Usage

### For Users
- Click the sun icon (☀️) in the top navbar to switch to light mode
- Click the moon icon (🌙) to switch to dark mode
- Preference persists across page refreshes

### For Developers
The following CSS variables are available in `.dark-theme` class:
```css
--bg-primary: #1d1e21;      /* Main background */
--bg-secondary: #282a32;    /* Secondary backgrounds (cards, modals) */
--bg-tertiary: #2c3036;     /* Tertiary (headers, dropdowns) */
--text-primary: #ecf5f9;    /* Main text */
--text-secondary: #b7bdc6;  /* Secondary text */
--text-disabled: #6e727d;   /* Disabled text */
--border-color: #414650;    /* Borders */
--shadow-light: rgba(255,255,255,0.05);
--shadow-dark: rgba(0,0,0,0.4);
--blue-primary: #409eff;
--blue-hover: #6ec7ff;
```

### Adding Dark Mode to New Components
1. Import theme variables:
```less
@import '@/styles/_theme.less';
```

2. Use CSS variables instead of hardcoded colors:
```less
background-color: var(--bg-secondary);
color: var(--text-primary);
```

3. Add dark mode overrides if needed:
```less
.dark-theme & {
  // Override specific styles for dark mode
}
```

## Features

- ✅ Smooth transition between light/dark modes
- ✅ User preference persists in localStorage
- ✅ Works on both OJ and Admin pages
- ✅ Supports Font Awesome icons (sun/moon)
- ✅ Responsive design maintained
- ✅ All major UI components updated (tables, cards, modals, menus, inputs, buttons)

## Testing Checklist

- [ ] Dark mode toggle works in navbar
- [ ] Theme persists after page refresh
- [ ] All colors display correctly in dark mode
- [ ] iView components render properly
- [ ] Element UI components render properly
- [ ] Tables show correct colors
- [ ] Modals use proper backgrounds
- [ ] Buttons and inputs have appropriate contrast
- [ ] Scrollbars are styled correctly

## Notes

- The admin panel uses Element UI which has limited dark mode support out of the box
- Additional dark mode styles may need to be added for specific Element UI components
- Font Awesome icons are loaded from CDN (not production-ready, but works for development)
- For production, consider bundling Font Awesome or using SVG icons
