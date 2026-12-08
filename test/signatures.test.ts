import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const sigs = JSON.parse(readFileSync(new URL('../src/signatures.json', import.meta.url), 'utf8'))

test('100 signatures, format valid', () => {
  assert.equal(sigs.length, 100)
  for (const s of sigs) assert.match(s.signature, /^0x[0-9a-f]{130}$/)
})
