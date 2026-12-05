#!/usr/bin/env node
// Checks the translation files in src/i18n against each other and against
// the keys the code uses.  No dependencies; run with `npm run i18n:check`.
//
// Reports
//   - keys used in the code (`'m.Some_Key'`) that English does not define:
//     these render as the raw key, e.g. "m.Add_Problem"  -> exit code 1
//   - keys defined more than once in the same file      -> exit code 1
//   - per language, keys missing compared to English (they fall back to
//     English) and keys English does not have (usually typos)
//   --strict also fails on missing keys.
//
// Keys built at runtime ('m.' + variable) cannot be seen here, so keys that
// look unused are not reported.
'use strict'

const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const I18N = path.join(ROOT, 'src', 'i18n')
const SRC = path.join(ROOT, 'src')
const BASE = 'en-US'
const APPS = ['oj', 'admin']
const strict = process.argv.includes('--strict')

// Top-level keys of `export const m = { ... }`: lines indented by exactly
// two spaces, e.g. `  Go_Home: 'Go Home',` or `  'Some key': '...'`.
function readKeys (file) {
  const keys = []
  const re = /^ {2}(?:'([^']+)'|"([^"]+)"|([A-Za-z0-9_$]+))\s*:/
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = re.exec(line)
    if (match) keys.push(match[1] || match[2] || match[3])
  }
  return keys
}

function duplicates (keys) {
  const seen = new Set()
  const dups = new Set()
  for (const k of keys) {
    if (seen.has(k)) dups.add(k)
    seen.add(k)
  }
  return [...dups]
}

function walk (dir, out) {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (full !== I18N) walk(full, out)
    } else if (/\.(vue|js)$/.test(entry.name)) {
      out.push(full)
    }
  }
  return out
}

function usedKeys () {
  const used = new Map()
  const re = /['"`]m\.([A-Za-z0-9_]+)['"`]/g
  for (const file of walk(SRC, [])) {
    // ignore commented-out markup and code
    const text = fs.readFileSync(file, 'utf8')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
    let match
    while ((match = re.exec(text))) {
      if (!used.has(match[1])) used.set(match[1], path.relative(ROOT, file))
    }
  }
  return used
}

const locales = fs.readdirSync(path.join(I18N, 'oj'))
  .filter(f => f.endsWith('.js'))
  .map(f => f.replace(/\.js$/, ''))

let errors = 0
let warnings = 0
const keysOf = {}

for (const locale of locales) {
  const merged = new Set()
  for (const app of APPS) {
    const file = path.join(I18N, app, locale + '.js')
    if (!fs.existsSync(file)) {
      console.log(`ERROR ${path.relative(ROOT, file)} is missing`)
      errors++
      continue
    }
    const keys = readKeys(file)
    for (const d of duplicates(keys)) {
      console.log(`ERROR ${path.relative(ROOT, file)}: key defined twice: ${d}`)
      errors++
    }
    keys.forEach(k => merged.add(k))
  }
  keysOf[locale] = merged
}

const base = keysOf[BASE]
for (const [key, file] of usedKeys()) {
  if (!base.has(key)) {
    console.log(`ERROR m.${key} is used in ${file} but not defined in ${BASE}`)
    errors++
  }
}

for (const locale of locales) {
  if (locale === BASE) continue
  const keys = keysOf[locale]
  const missing = [...base].filter(k => !keys.has(k))
  const extra = [...keys].filter(k => !base.has(k))
  if (missing.length) {
    warnings += missing.length
    console.log(`\n${locale}: ${missing.length} key(s) missing (shown in English):`)
    console.log('  ' + missing.join('\n  '))
  }
  if (extra.length) {
    warnings += extra.length
    console.log(`\n${locale}: ${extra.length} key(s) not in ${BASE} (typo or stale?):`)
    console.log('  ' + extra.join('\n  '))
  }
}

console.log(`\n${locales.length} locales checked: ${errors} error(s), ${warnings} warning(s)`)
process.exit(errors || (strict && warnings) ? 1 : 0)
