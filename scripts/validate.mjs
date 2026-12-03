// Checks that every schema under community/ parses as a lexicon, and that
// every record in examples/ validates against the schema its $type names.
// Uses @atproto/lexicon, the same validator a PDS runs on write, so an
// example that passes here is one a PDS would accept.
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Lexicons } from '@atproto/lexicon'

async function walk(dir) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await walk(path)))
    else if (entry.name.endsWith('.json')) out.push(path)
  }
  return out
}

const lex = new Lexicons()
let failed = false

for (const path of await walk('community')) {
  try {
    lex.add(JSON.parse(await readFile(path, 'utf8')))
    console.log(`ok   schema  ${path}`)
  } catch (err) {
    failed = true
    console.error(`FAIL schema  ${path}: ${err.message}`)
  }
}

for (const path of await walk('examples')) {
  try {
    const record = JSON.parse(await readFile(path, 'utf8'))
    lex.assertValidRecord(record.$type, record)
    console.log(`ok   example ${path}`)
  } catch (err) {
    failed = true
    console.error(`FAIL example ${path}: ${err.message}`)
  }
}

process.exit(failed ? 1 : 0)
