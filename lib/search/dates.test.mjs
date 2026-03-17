import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { pathToFileURL } from 'node:url'

import ts from 'typescript'

async function loadDatesModule() {
  const sourcePath = new URL('./dates.ts', import.meta.url)
  const source = await readFile(sourcePath, 'utf8')
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ES2022,
      target: ts.ScriptTarget.ES2022,
    },
    fileName: 'dates.ts',
  })

  const tempDir = await mkdtemp(join(tmpdir(), 'xvago-dates-test-'))
  const modulePath = join(tempDir, 'dates.mjs')
  await writeFile(modulePath, transpiled.outputText, 'utf8')

  try {
    return await import(pathToFileURL(modulePath).href)
  } finally {
    await rm(tempDir, { recursive: true, force: true })
  }
}

const datesModule = await loadDatesModule()
const {
  ensureValidDateRange,
  getCalendarAnchorMonth,
  getDefaultCheckOut,
  parseDate,
} = datesModule

test('parseDate keeps YYYY-MM-DD values on the same local calendar day', () => {
  const parsed = parseDate('2026-03-16')

  assert.ok(parsed instanceof Date)
  assert.equal(parsed?.getFullYear(), 2026)
  assert.equal(parsed?.getMonth(), 2)
  assert.equal(parsed?.getDate(), 16)
  assert.equal(parsed?.getHours(), 0)
  assert.equal(parsed?.getMinutes(), 0)
})

test('parseDate rejects impossible local calendar dates', () => {
  assert.equal(parseDate('2026-02-30'), null)
})

test('ensureValidDateRange normalizes missing and reversed ranges', () => {
  const checkIn = parseDate('2026-04-10')
  const reversedCheckOut = parseDate('2026-04-09')
  const normalized = ensureValidDateRange(checkIn, reversedCheckOut)

  assert.equal(normalized.checkIn.getFullYear(), 2026)
  assert.equal(normalized.checkIn.getMonth(), 3)
  assert.equal(normalized.checkIn.getDate(), 10)
  assert.deepEqual(normalized.checkOut, getDefaultCheckOut(normalized.checkIn))
})

test('getCalendarAnchorMonth prefers the check-in month and falls back predictably', () => {
  const checkIn = parseDate('2026-08-14')
  const checkOut = parseDate('2026-08-20')
  const fallback = parseDate('2026-01-05')

  const anchor = getCalendarAnchorMonth(checkIn, checkOut, fallback ?? undefined)

  assert.equal(anchor.getFullYear(), 2026)
  assert.equal(anchor.getMonth(), 7)
  assert.equal(anchor.getDate(), 1)
})

test('getCalendarAnchorMonth falls back to the provided date when selection is empty', () => {
  const fallback = parseDate('2026-11-19')
  const anchor = getCalendarAnchorMonth(null, null, fallback ?? undefined)

  assert.equal(anchor.getFullYear(), 2026)
  assert.equal(anchor.getMonth(), 10)
  assert.equal(anchor.getDate(), 1)
})
