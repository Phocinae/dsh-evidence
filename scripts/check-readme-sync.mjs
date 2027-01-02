#!/usr/bin/env node
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const READMES = [
  'README.md',
  'README-zh-TW.md',
  'README-en.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
]

const CANONICAL_SWITCHER =
  '[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)'

const INSTALL_COMMANDS = ['dsh plugin --profile <name> add dsh-preclaim']
const CONFIG_KEYS = [
  'triggerTools',
  'readmeGlobs',
  'decision',
  'audit',
  'ledgerLimit',
  'pushMessageLimit',
]

function countH2(content) {
  const lines = content.split(/\r?\n/)
  let inFence = false
  let count = 0
  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      inFence = !inFence
      continue
    }
    if (!inFence && /^##\s+/.test(line)) count += 1
  }
  return count
}

const errors = []
let expectedSections = null

for (const file of READMES) {
  const full = join(ROOT, file)
  if (!existsSync(full)) {
    errors.push(`${file}: missing`)
    continue
  }
  const text = readFileSync(full, 'utf8')
  if (!text.includes(CANONICAL_SWITCHER)) {
    errors.push(`${file}: missing canonical 11-language switcher`)
  }
  const sections = countH2(text)
  if (expectedSections === null) expectedSections = sections
  if (sections !== expectedSections) {
    errors.push(`${file}: section count ${sections} !== ${expectedSections}`)
  }
  for (const cmd of INSTALL_COMMANDS) {
    if (!text.includes(cmd)) {
      errors.push(`${file}: missing install command "${cmd}"`)
    }
  }
  for (const key of CONFIG_KEYS) {
    if (!text.includes('`' + key + '`')) {
      errors.push(`${file}: missing config key \`${key}\``)
    }
  }
}

if (errors.length > 0) {
  console.error('README sync check failed:')
  for (const err of errors) console.error(`  - ${err}`)
  process.exit(1)
}

console.log(
  `README sync OK across ${READMES.length} files `
    + `(${expectedSections} sections, canonical 11-language switcher, `
    + `${INSTALL_COMMANDS.length} install command, ${CONFIG_KEYS.length} config keys)`,
)
