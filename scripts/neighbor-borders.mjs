// Road links the land-border list leaves out. The neighbour quiz counts them,
// because a player can drive across: Singapore–Malaysia and Bahrain–Saudi Arabia.
const CAUSEWAY = {
  bh: ['sa'],
  my: ['sg'],
  sa: ['bh'],
  sg: ['my'],
}

/** Quiz neighbours for one world-countries record. Sri Lanka stays out: its gap with India is sea. */
export function neighborCodes(country, by3, quizCodes) {
  const code = country.cca2.toLowerCase()
  if (code === 'lk') return []
  const codes = new Set(
    (country.borders ?? [])
      .map((border) => by3.get(border)?.cca2.toLowerCase())
      .filter((neighbor) => neighbor && quizCodes.has(neighbor) && neighbor !== 'lk'),
  )
  for (const neighbor of CAUSEWAY[code] ?? []) {
    if (quizCodes.has(neighbor)) codes.add(neighbor)
  }
  return [...codes].sort()
}
