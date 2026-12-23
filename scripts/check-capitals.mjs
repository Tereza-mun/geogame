// Tells you when a country's capital has changed, according to Wikidata.
//
//   npm run check:capitals              compare with the last reviewed state
//   npm run check:capitals -- --accept  mark the current state as reviewed
//
// It compares Wikidata's city IDs rather than names, so different spellings
// ("San'á" / "Saná") don't raise false alarms. It never edits the game's data.
import { readFile, writeFile } from 'node:fs/promises'
import { capitals } from './capitals-cs.mjs'

const reviewedFile = new URL('./capitals-reviewed.json', import.meta.url)
const query = `
  SELECT DISTINCT ?code ?city ?name WHERE {
    ?country wdt:P297 ?code; p:P36 ?statement.
    ?statement a wikibase:BestRank; ps:P36 ?city.
    FILTER NOT EXISTS { ?statement pq:P582 ?ended }
    OPTIONAL { ?city rdfs:label ?cs FILTER(LANG(?cs) = "cs") }
    OPTIONAL { ?city rdfs:label ?en FILTER(LANG(?en) = "en") }
    BIND(COALESCE(?cs, ?en, "?") AS ?name)
  }`

const response = await fetch(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`, {
  headers: { 'User-Agent': 'zemekviz-family-quiz/0.1 (occasional data check)' },
})
if (!response.ok) throw new Error(`Wikidata is unavailable (${response.status}), try again later.`)

const current = {}
for (const { code, city, name } of (await response.json()).results.bindings) {
  if (!(code.value in capitals)) continue
  current[code.value] ??= {}
  current[code.value][city.value.split('/').at(-1)] = name.value
}
const missing = Object.keys(capitals).filter((code) => !current[code])
if (missing.length > 10) throw new Error('Wikidata returned incomplete data, try again later.')

if (process.argv.includes('--accept')) {
  const lines = Object.keys(capitals).sort().map((code) => `  "${code}": ${JSON.stringify(current[code] ?? {})}`)
  await writeFile(reviewedFile, `{\n${lines.join(',\n')}\n}\n`)
  console.log(`Saved the capitals of ${lines.length} countries as reviewed.`)
} else {
  const reviewed = JSON.parse(await readFile(reviewedFile, 'utf8'))
  const ids = (cities) => Object.keys(cities ?? {}).sort().join()
  const names = (cities) => Object.values(cities ?? {}).join(', ') || 'none'
  const changed = Object.keys(capitals).filter((code) => ids(current[code]) !== ids(reviewed[code]))

  for (const code of changed) {
    console.log(`${code}: Wikidata had "${names(reviewed[code])}", now "${names(current[code])}" (in the game: ${capitals[code] ?? 'left out'})`)
  }
  if (changed.length) {
    console.log('\nVerify each change, edit scripts/capitals-cs.mjs if needed, then run:')
    console.log('  npm run data && npm run check:capitals -- --accept')
    process.exitCode = 1
  } else {
    console.log(`No changes: all ${Object.keys(capitals).length} countries match the last review.`)
  }
}
