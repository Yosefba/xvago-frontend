import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { pathToFileURL } from 'node:url'

import ts from 'typescript'

async function loadExternalStaysUrlModule() {
  const sourcePath = new URL('./external-stays-url.ts', import.meta.url)
  const source = await readFile(sourcePath, 'utf8')
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ES2022,
      target: ts.ScriptTarget.ES2022,
    },
    fileName: 'external-stays-url.ts',
  })

  const tempDir = await mkdtemp(join(tmpdir(), 'xvago-external-stays-url-test-'))
  const modulePath = join(tempDir, 'external-stays-url.mjs')
  await writeFile(modulePath, transpiled.outputText, 'utf8')

  try {
    return await import(pathToFileURL(modulePath).href)
  } finally {
    await rm(tempDir, { recursive: true, force: true })
  }
}

const { buildExternalStaysUrl, encodeExternalOccupancies, getExternalStaysRedirectPath } =
  await loadExternalStaysUrlModule()

const occupancy = [{ adults: 2, children: [] }]
const occupancyWithChildren = [
  { adults: 2, children: [5] },
  { adults: 1, children: [8, 11] },
]

test('builds destination stays URL with required search params', () => {
  const url = new URL(
    buildExternalStaysUrl({
      baseUrl: 'https://stays.xvago.com/hotels',
      target: { placeId: '50.083234,14.41592', name: 'Tokyo' },
      checkIn: '2026-08-15',
      checkOut: '2026-08-16',
      occupancy,
      language: 'en',
      currency: 'EUR',
    })
  )

  assert.equal(url.origin, 'https://stays.xvago.com')
  assert.equal(url.pathname, '/hotels')
  assert.equal(url.searchParams.get('source'), 'hotels')
  assert.equal(url.searchParams.get('placeId'), '50.083234,14.41592')
  assert.equal(url.searchParams.get('checkin'), '2026-08-15')
  assert.equal(url.searchParams.get('checkout'), '2026-08-16')
  assert.equal(url.searchParams.get('rooms'), '1')
  assert.equal(url.searchParams.get('adults'), '2')
  assert.equal(url.searchParams.get('name'), 'Tokyo')
  assert.equal(url.searchParams.get('language'), 'en')
  assert.equal(url.searchParams.get('currency'), 'EUR')
  assert.equal(url.searchParams.get('children'), '')
})

test('builds hotel stays URL under /hotels/{hotelId}', () => {
  const url = new URL(
    buildExternalStaysUrl({
      baseUrl: 'https://stays.xvago.com/hotels',
      hotelId: 'lp23826',
      target: { placeId: '50.083234,14.41592', name: 'Tokyo' },
      checkIn: '2026-08-15',
      checkOut: '2026-08-16',
      occupancy,
      language: 'en',
      currency: 'EUR',
    })
  )

  assert.equal(url.pathname, '/hotels/lp23826')
})

test('encodes occupancies as base64 JSON', () => {
  assert.equal(
    encodeExternalOccupancies(occupancy),
    Buffer.from(JSON.stringify(occupancy), 'utf8').toString('base64')
  )
})

test('serializes child ages and defaults currency without malformed params', () => {
  const url = new URL(
    buildExternalStaysUrl({
      baseUrl: 'https://stays.xvago.com',
      target: { placeId: '50.083234,14.41592', name: 'Tokyo', placeTypes: ['locality'] },
      checkIn: new Date(2026, 7, 15),
      checkOut: new Date(2026, 7, 16),
      occupancy: occupancyWithChildren,
      language: 'en',
      currency: '',
    })
  )

  assert.equal(url.pathname, '/hotels')
  assert.equal(url.searchParams.get('placeTypes'), 'locality')
  assert.equal(url.searchParams.get('rooms'), '2')
  assert.equal(url.searchParams.get('adults'), '3')
  assert.equal(url.searchParams.get('children'), '5,8,11')
  assert.equal(url.searchParams.get('currency'), 'EUR')
})

test('extracts a safe relative redirect path from a stays URL', () => {
  const path = getExternalStaysRedirectPath(
    'https://stays.xvago.com/hotels/lp23826?source=hotels&language=en#rooms'
  )

  assert.equal(path, '/hotels/lp23826?source=hotels&language=en#rooms')
})
