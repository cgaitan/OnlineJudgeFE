# Changelog

Local changes on top of upstream QingdaoU OnlineJudgeFE 2.7.6 (`44fa474`).
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Dates are YYYY-MM-DD.

## [Unreleased] - 2026-12-05

### Added

- **Platform branding** (task 0012, for a class deployment): the super admin uploads a logo for the light theme and one for the dark theme, and a favicon, from System Config > Branding (`src/pages/admin/views/general/Conf.vue`). PNG, JPG or WebP up to 512 KB, checked by content; SVG is refused. Files are kept in `/data/public/branding` and served by nginx under `/public`. The logo replaces the name in the student top bar and the admin side menu; the name (`website_name`) is still shown when there is no logo. The "Powered by OnlineJudge" line of the footer can be hidden; the footer text stays editable. Shared helper: `src/utils/branding.js`.
- **Frozen-ranking banner** (task 0012): the student's ACM and OI ranking pages say that the ranking is frozen (`src/pages/oj/views/contest/children/`).
- **Judge feedback and board freeze** (roadmap JDG-2, JDG-3, task 0011):
  - **Kotlin 1.9.24** is a language of the ICPC profile (tag `icpc`), like Java and C++. Competitors get it.
  - **ACM failed test case**: the student sees the first failed case (number, verdict, time, memory) like the OI table. Practice always shows it; an activity shows it when its admin turns on "Show the failed test case (ACM)" (`src/pages/admin/views/contest/Contest.vue`). Exams show it only after they end.
  - **Board freeze**: "Freeze the scoreboard (minutes before the end)" in the activity form. Students see the ranking as it was at the freeze until the end; admins and professors see the live ranking. The rank page reports `frozen` (the oj page does not show a banner yet).
  - **Professors see the failed attempts** of their groups' activities (code and verdict), not only the creator of the contest.
- **Points** (roadmap PTS-1 and PTS-2, task 0010): points are per group. A student earns them with the first Accepted of a practice problem of the group (the group's table per difficulty, or an override per problem), and sees the balance of each group at `/points` (the user menu shows the total).
  - **Professor** (`src/pages/admin/views/group/GroupPoints.vue`, the "Points" button of each group): the table per difficulty, the practice problems, each student's balance, earned and spent, and redemptions: a bonus for a quiz or exam with a required reason, never more than the student's balance.
  - **Hints** (`src/pages/oj/components/Hints.vue`, practice problems only): buy a test case marked for sale with the points of one group; the price is set per test case in the admin problem form.
- **Contest operations** (roadmap OPS-1 to OPS-4, task 0009):
  - **Clarifications** in the activity page (`src/pages/oj/views/contest/ContestDetail.vue`): a "Clarifications" menu item with an unread badge, a question form, answers marked public or private, polling every 20 s. The activity's admins answer in the same panel and can publish a question with its answer for everybody.
  - **Teams** (team mode, contests only): the team name and members show on the activity page; the admin contest form has the team mode switch and a team editor (`src/pages/admin/views/contest/Contest.vue`).
  - **One connection**: a login during an exam is refused while the other session is active; other sessions are closed by a new login where the profile requires it. The closed browser is asked to log in again with a notice in Spanish or English (`src/pages/oj/api.js`).
  - **IP report** per activity, on screen and as CSV: `src/pages/admin/views/contest/ContestIpReport.vue`, a "IP report" button in the activity list.
  - **Reset a student's sessions**: an activity admin closes every open login of a student (for a change of computer or team) from the IP report page of the activity.
- **Activities** (roadmap ACT-1 to ACT-6b, task 0008): the navbar "Contests" is "Activities". The list has an activity-type filter and a badge per kind (contest, workshop, exam). Exams ask for the access code from the printed sheet before showing problems (`src/store/modules/contest.js`, `src/pages/oj/views/contest/ContestDetail.vue`). During a running exam, opening results asks for one of the 3 result codes ("exam-code-required", handled in `src/pages/oj/api.js`).
- **Activity admin form**: kind, participant groups and "different problem order per student" in `src/pages/admin/views/contest/Contest.vue`. The list shows the kind and an "Print exam sheets" button for exams (`src/pages/admin/views/contest/ContestList.vue`, `printActivitySheets` in `src/pages/admin/api.js`).
- **Groups** (roadmap GRP-1) (roadmap GRP-1): admin page `src/pages/admin/views/group/Group.vue` (create and edit groups, add students and professors by username, remove members, list the practice submissions of a group's students). oj page "My groups" (`src/pages/oj/views/group/MyGroups.vue`, navbar).
- **Problem banks** (GRP-3): the problem list has a bank selector ("Public repository" or one group bank), a Bank column, and "Copy to bank" (`src/pages/admin/views/problem/ProblemList.vue`).
- **Import into a bank** (GRP-4): the QDUOJ import panel chooses the target bank.
- **AI prompt for problem packages**: a link on the import page to `static/problem-package-prompt.md`.
- Per-group ranking: the oj ACM and OI rank pages show one group at a time (`src/pages/oj/views/rank/`).

### Changed

- Workshops and exams show no ranking to students; the rank tab is for their professors only (ROADMAP ACT-3).
- Import and export panels: "(beta)" removed; panel titles translated (`src/i18n/admin/`).
- Admin menu: "Competencia" is "Actividades", with "Lista de actividades" and "Crear actividad" (English: Activities, Activity List, Create Activity). The form titles are translated too. The activity form has examples for the freeze and the allowed IP ranges (`src/i18n/admin/`, `src/pages/admin/views/contest/Contest.vue`).
- While the board is frozen, students do not see the accepted and submission counts of the activity's problems (task 0012, decision 4); professors do.

### Removed

- The global ranking (`/api/user_rank`) and its use on the rank pages. Ranks are per group now (decision 2026-12-05).

- **Spanish (`es-ES`)** for both apps: `src/i18n/oj/es-ES.js`, `src/i18n/admin/es-ES.js`. iView and Element UI built-in strings (pagination, date pickers, empty tables) also in Spanish.
- **Language switcher in the navbar** (`src/pages/oj/components/NavBar.vue`): a small `en / es / cn` dropdown left of the username, also shown to visitors. Logged-in users save the choice to their profile; visitors keep it in `localStorage['oj-language']` (`setLocale` in `src/i18n/index.js`). Settings > Profile stays in sync.
- **Dark mode** for the user site and the admin panel, with a VS Code "Dark+" palette. Floating sun/moon button at the bottom-right (`src/components/ThemeToggle.vue`); the choice is kept in `localStorage['oj-theme']` and applied before the first render.
- **Theme tokens** in `src/styles/theme/tokens.less`: one set of CSS variables (`--bg-*`, `--text-*`, `--border-color`, `--blue-*`, ...) with a light and a dark value. Library overrides in `theme/iview-dark.less`, `theme/element-dark.less`, `theme/vendor.less`.
- Theme state as a vuex module (`src/store/modules/theme.js`: getters `theme`, `isDarkTheme`; actions `toggleTheme`, `setTheme`) and `src/utils/theme.js`.
- **Single language registry** `src/i18n/languages.js` (value, label, iView locale, Element locale). Adding a language is two files plus one entry.
- `fallbackLocale: 'en-US'`: a key missing in a language shows English instead of `m.Key`.
- `npm run i18n:check` (`build/check-i18n.js`, no dependencies): fails on keys used in the code but missing in English or defined twice; lists keys missing per language. Also run by the all-in-one Docker build.
- Code editors follow the theme: admin CodeMirror switches `solarized` / `material`; the oj problem editor defaults to `material` in dark mode (the user's per-problem choice still wins).
- Dark styles for Simditor, highlight.js (atom-one-dark colours) and for code pasted into statements with inline colours (Pygments spans are recoloured).
- `THEMING_AND_I18N.md`: developer guide for colours and languages.

### Changed

- **Security baseline** (backend task 0006):
  - 2FA is mandatory. The API answers `tfa-setup-required` (oj and admin send the user to Settings > Security) or `tfa-required` (login again). `SecuritySetting.vue` shows the secret for manual entry and the one-time recovery codes, and no longer offers turning 2FA off. The admin login asks for the 2FA code.
  - Users only see their own submissions: the "Mine / All" switch is gone, the author filter is only for contest admins, sharing is gone (also the "Share submission" switch in the admin problem form and "Submission list show all" in system config).
  - Admin: "Reset 2FA" button in the Users list (`POST admin/reset_tfa`), new "Audit Log" page (`GET admin/audit_events`).
  - Removed upstream's Google Analytics (`vue-analytics` no longer used) and `raven-js` from the vendor dll.
- **User types come from the backend profiles** (`OnlineJudge/account/profiles.py`, `GET /api/admin/profiles`): `User.vue` no longer hard-codes Admin / Professor / Student / Competitor; it shows the profiles the backend lists and only offers to create those in `creatable`. Users are saved with `profile`; `admin_type` and `copy_paste_enabled` are derived by the backend.
- **Language list follows the user profile**: the problem page only offers the problem's languages that `/api/languages` allows for the logged-in user (competitors only get the ICPC languages: C, C++, Java, Python3). `utils.getLanguages()` no longer caches the list in `localStorage`, because it now depends on who is logged in.
- **Create one user** from the admin Users page (`Create User` button, `src/pages/admin/views/general/User.vue`), backed by `POST /api/admin/create_user` (`CreateUserAPI` in `OnlineJudge/account/views/admin.py`). Super admins (Admin) can create any type; professors (Admin label, `ADMIN`) only Student and Competitor. The backend enforces the same rule.
- **Professors see the Users page with regular users only**: the list endpoint now allows `ADMIN` and filters out admins and professors for them. Edit, delete, import and generate stay super-admin only, and their controls are hidden for professors.
- **User types renamed in the admin user dialog**: Super Admin is shown as `Admin`, Admin as `Professor`, and Regular User is split into `Student` (copy/paste blocked) and `Competitor` (copy/paste allowed). The stored values (`Super Admin`, `Admin`, `Regular User`) are unchanged; the choice maps to `admin_type` plus the new `copy_paste_enabled` flag (`src/pages/admin/views/general/User.vue`).
- **Copy/paste restriction for students**: `src/pages/oj/components/CodeMirror.vue` blocks copy, cut, paste, drop and the context menu in the code editor when `canCopyPaste` is false (`src/store/modules/user.js`). Browser-side only.
- Our components take colours from the tokens instead of hard-coded values (NavBar, vertical menu, announcements, contest list, problem page, markdown, admin layout, Panel, Accordion, Login, problem editor, user page), so they need no dark-mode rules.
- Light theme tokens follow the upstream iView colours, so light mode looks as before.

### Fixed

- Admin user dialog: the Spanish labels ("¿Está Deshabilitado?", "Nombre de Usuario", ...) overflowed the 120px label column; the label column is now 170px.
- Problem list: the "Etiquetas" label in Spanish overflowed the tags switch (iView fixes large switches at 60px). The switch is now 88px wide, sized to the Spanish label (`ProblemList.vue`, class `tags-switch`).
- Translation keys: `m.Add_Problem` showed raw on "Create Problem" (English had `Add_Problme`); `Problem_Submissions` was missing in every language; 6 admin keys missing in Spanish and 9 in Traditional Chinese; "Edit Problme" typo.
- Admin: a stray breadcrumb ("PLEASE OVERIDE ME") rendered above the layout and caused a second scrollbar.
- Dark mode: light page background, white table rows and inputs, unreadable text, white submenu hover, white +/- steppers, white Simditor toolbar, dark typed text in the editor, white "Add Sample" button and accordions, black footer text.

### Removed

- Font Awesome 5 CDN `<link>` injected at runtime by both entry files (unused; the admin one also ran in production).
- `src/styles/_theme.less`, `_darkmode.less`, `_darkmode-admin.less` and `src/pages/oj/components/DarkModeToggle.vue` (replaced by the files above).
