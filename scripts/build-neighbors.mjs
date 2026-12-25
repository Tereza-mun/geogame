// Adds land-neighbor lists to countries.json and draws two maps for each
// country that has at least one neighbor in the quiz: a blind outline map
// for the question, and a labeled map for the answer. Sri Lanka stays out:
// the source data treats its sea gap with India as a border.
// Run with `node scripts/build-neighbors.mjs`. Does not regenerate flags or quiz maps.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { geoArea, geoAzimuthalEqualArea, geoBounds, geoCentroid, geoDistance, geoPath } from 'd3-geo'
import { optimize } from 'svgo'
import { feature, mergeArcs } from 'topojson-client'
import { neighborCodes } from './neighbor-borders.mjs'

const root = new URL('../', import.meta.url)
const readJson = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'))

const W = 720
const H = 540
const COLORS = {
  sea: '#cfe6ea',
  land: '#f7f1e3',
  border: '#b9ad92',
  target: '#e4572e',
  targetBorder: '#a93616',
  neighbor: '#ffc84a',
  neighborBorder: '#c4922a',
  ink: '#12363f',
  halo: '#fffdf7',
}
const DEG = 180 / Math.PI

function loadWorld(topology) {
  const geometries = topology.objects.countries.geometries
  const byName = (name) => geometries.find((g) => g.properties.name === name)
  const polygonsOf = (g) => (g.type === 'Polygon' ? [g.arcs] : g.arcs)
  const absorb = (target, others) => {
    Object.assign(target, mergeArcs(topology, [target, ...others]))
    for (const other of others) {
      const index = geometries.indexOf(other)
      if (index >= 0) geometries.splice(index, 1)
    }
  }

  for (const [target, part] of [['Somalia', 'Somaliland'], ['Cyprus', 'N. Cyprus']]) {
    if (byName(part)) absorb(byName(target), [byName(part)])
  }
  const russia = byName('Russia')
  const isCrimea = (arcs) => {
    const [lon, lat] = geoCentroid(feature(topology, { type: 'Polygon', arcs }))
    return lon > 32.5 && lon < 36.7 && lat > 44.3 && lat < 46.3
  }
  const crimea = polygonsOf(russia).filter(isCrimea)
  if (crimea.length) {
    russia.arcs = polygonsOf(russia).filter((arcs) => !crimea.includes(arcs))
    russia.type = 'MultiPolygon'
    absorb(byName('Ukraine'), [{ type: 'MultiPolygon', arcs: crimea }])
  }
  const features = feature(topology, topology.objects.countries).features.map(dropInvertedPolygons)
  return { features }
}

function dropInvertedPolygons(country) {
  const { type, coordinates } = country.geometry
  const polygons = (type === 'Polygon' ? [coordinates] : coordinates).filter(
    (c) => geoArea({ type: 'Polygon', coordinates: c }) < 2 * Math.PI,
  )
  return { ...country, geometry: { type: 'MultiPolygon', coordinates: polygons } }
}

function mainland(country) {
  const { type, coordinates } = country.geometry
  const polygons = (type === 'Polygon' ? [coordinates] : coordinates)
    .map((c) => ({ type: 'Polygon', coordinates: c }))
    .map((p) => ({ p, area: geoArea(p), centre: geoCentroid(p) }))
    .sort((a, b) => b.area - a.area)
  const [largest] = polygons
  const radius = Math.max(...largest.p.coordinates[0].map((pt) => geoDistance(pt, largest.centre)))
  const reach = Math.max(3 / DEG, radius * 2.2)
  const kept = polygons.filter((x) => x.area > largest.area * 0.01 && geoDistance(x.centre, largest.centre) < reach)
  return { type: 'MultiPolygon', coordinates: kept.map((x) => x.p.coordinates) }
}

/** A split country is drawn around the piece that actually meets the question country. */
function landFacing(country, targetLand) {
  // Only Malaysia is split widely enough that the usual largest piece can be the wrong side of the map.
  if (country.properties?.name !== 'Malaysia') return mainland(country)
  const main = mainland(country)
  const targetCentre = geoCentroid(targetLand)
  const mainDist = geoDistance(geoCentroid(main), targetCentre)
  const polygons = (country.geometry.type === 'Polygon' ? [country.geometry.coordinates] : country.geometry.coordinates)
    .map((c) => ({ type: 'Polygon', coordinates: c }))
    .map((p) => ({ p, area: geoArea(p), centre: geoCentroid(p) }))
  const largestArea = Math.max(...polygons.map((x) => x.area))
  const closer = polygons.filter((x) => x.area > largestArea * 0.01 && geoDistance(x.centre, targetCentre) < mainDist - 0.02)
  if (!closer.length) return main
  return { type: 'MultiPolygon', coordinates: closer.map((x) => x.p.coordinates) }
}

function polygonsOf(geometry) {
  if (!geometry) return []
  if (geometry.type === 'Polygon') return [geometry.coordinates]
  if (geometry.type === 'MultiPolygon') return geometry.coordinates
  return []
}

function unionBounds(geometries) {
  let west = Infinity
  let south = Infinity
  let east = -Infinity
  let north = -Infinity
  for (const geometry of geometries) {
    const [[w, s], [e, n]] = geoBounds({ type: 'Feature', geometry, properties: {} })
    if (![w, s, e, n].every(Number.isFinite)) continue
    // A shape across the antimeridian reports west > east. Keep the nearby side only when the span is the short one.
    if (w <= e) {
      west = Math.min(west, w)
      east = Math.max(east, e)
    } else {
      west = Math.min(west, w)
      east = Math.max(east, e + 360)
    }
    south = Math.min(south, s)
    north = Math.max(north, n)
  }
  if (!Number.isFinite(west)) return null
  return { west, south, east, north }
}

function expandBounds(bounds) {
  const lonSpan = Math.max(1, bounds.east - bounds.west)
  const latSpan = Math.max(1, bounds.north - bounds.south)
  const lonPad = Math.min(8, Math.max(2.5, lonSpan * 0.22))
  const latPad = Math.min(6, Math.max(2, latSpan * 0.22))
  return {
    west: bounds.west - lonPad,
    east: bounds.east + lonPad,
    south: bounds.south - latPad,
    north: bounds.north + latPad,
  }
}

function ringOverlaps(ring, bounds) {
  const [[west, south], [east, north]] = geoBounds({ type: 'Polygon', coordinates: [ring] })
  if (![west, south, east, north].every(Number.isFinite)) return false
  if (north < bounds.south || south > bounds.north) return false
  if (west <= east) return east >= bounds.west && west <= bounds.east
  // Ring crosses the antimeridian. A local European box should ignore the far side.
  return bounds.east >= west || bounds.west <= east
}

function smallPolygon(polygon) {
  const area = geoArea({ type: 'Polygon', coordinates: polygon })
  if (area > 0 && area < 2 * Math.PI) return polygon
  const reversed = polygon.map((ring) => ring.slice().reverse())
  const reversedArea = geoArea({ type: 'Polygon', coordinates: reversed })
  if (reversedArea > 0 && reversedArea < 2 * Math.PI) return reversed
  return null
}

function clipRing(ring, bounds) {
  if (ring.length < 4) return null
  let points = ring[0][0] === ring.at(-1)[0] && ring[0][1] === ring.at(-1)[1] ? ring.slice(0, -1) : ring.slice()
  const clip = (inside, intersect) => {
    if (!points.length) return
    const next = []
    let prev = points[points.length - 1]
    for (const point of points) {
      const prevIn = inside(prev)
      const pointIn = inside(point)
      if (pointIn) {
        if (!prevIn) next.push(intersect(prev, point))
        next.push(point)
      } else if (prevIn) next.push(intersect(prev, point))
      prev = point
    }
    points = next
  }
  const cut = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  clip((p) => p[0] >= bounds.west, (a, b) => cut(a, b, (bounds.west - a[0]) / ((b[0] - a[0]) || 1e-12)))
  clip((p) => p[0] <= bounds.east, (a, b) => cut(a, b, (bounds.east - a[0]) / ((b[0] - a[0]) || 1e-12)))
  clip((p) => p[1] >= bounds.south, (a, b) => cut(a, b, (bounds.south - a[1]) / ((b[1] - a[1]) || 1e-12)))
  clip((p) => p[1] <= bounds.north, (a, b) => cut(a, b, (bounds.north - a[1]) / ((b[1] - a[1]) || 1e-12)))
  if (points.length < 3) return null
  points.push(points[0])
  return points
}

/** Keep only the part of Russia that sits beside the question country and its other neighbours. */
function russiaNear(geometry, nearby) {
  const bounds = unionBounds(nearby)
  if (!bounds) return null
  const clipped = expandBounds(bounds)
  const polygons = polygonsOf(geometry)
    .map((polygon) => {
      if (!polygon[0] || !ringOverlaps(polygon[0], clipped)) return null
      const rings = polygon.map((ring) => clipRing(ring, clipped)).filter(Boolean)
      if (!rings.length || rings[0].length < 4) return null
      return smallPolygon(rings)
    })
    .filter(Boolean)
  if (!polygons.length) return null
  return { type: 'MultiPolygon', coordinates: polygons }
}

function compactPath(d) {
  if (!d) return ''
  return d
    .split('M').filter(Boolean)
    .map((ring) => {
      const points = []
      for (const pair of ring.replace('Z', '').split('L')) {
        const [x, y] = pair.split(',').map((n) => Math.round(Number(n)))
        const last = points.at(-1)
        if (!last || Math.hypot(x - last[0], y - last[1]) >= 2) points.push([x, y])
      }
      return points
    })
    .filter((points) => points.length > 3)
    .map((points) => {
      let [px, py] = points[0]
      let out = `M${px},${py}l`
      out += points.slice(1).map(([x, y]) => {
        const step = `${x - px},${y - py}`
        ;[px, py] = [x, y]
        return step
      }).join(' ')
      return out + 'z'
    })
    .join('')
}

function escapeXml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function wrapName(name) {
  if (name.length <= 14) return [name]
  const words = name.split(' ')
  if (words.length === 1) return [name]
  let best = [name]
  let bestScore = Infinity
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')]
    const score = Math.max(...lines.map((line) => line.length))
    if (score < bestScore) {
      best = lines
      bestScore = score
    }
  }
  return best
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

function labelBox(x, y, lines, size) {
  const w = Math.max(...lines.map((line) => line.length)) * size * 0.58 + 6
  const h = lines.length * size * 1.15 + 4
  return { x: x - w / 2, y: y - h / 2, w, h }
}

function placeLabels(items) {
  const size = items.length > 10 ? 18 : items.length > 6 ? 22 : 26
  const placed = items.map((item) => {
    const lines = wrapName(item.name)
    return { ...item, ax: item.x, ay: item.y, lines, size, box: labelBox(item.x, item.y, lines, size) }
  })
  for (let step = 0; step < 80; step++) {
    let moved = false
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i]
        const b = placed[j]
        if (!overlaps(a.box, b.box)) continue
        const dx = b.x - a.x || 0.1
        const dy = b.y - a.y || 0.1
        const length = Math.hypot(dx, dy)
        const push = 3
        a.x -= (dx / length) * push
        a.y -= (dy / length) * push
        b.x += (dx / length) * push
        b.y += (dy / length) * push
        moved = true
      }
    }
    for (const label of placed) {
      const box = labelBox(label.x, label.y, label.lines, label.size)
      if (box.x < 4) label.x += 4 - box.x
      if (box.y < 4) label.y += 4 - box.y
      if (box.x + box.w > W - 4) label.x -= box.x + box.w - (W - 4)
      if (box.y + box.h > H - 4) label.y -= box.y + box.h - (H - 4)
      label.box = labelBox(label.x, label.y, label.lines, label.size)
    }
    if (!moved) break
  }
  return placed
}

function drawNeighborMap(target, neighbors, worlds, labels = true) {
  const findIn = (world, country) => world.features.find((f) => (country.numeric ? f.id === country.numeric : false) || f.properties.name === country.english)
  const world = [target, ...neighbors].every((country) => findIn(worlds.coarse, country)) ? worlds.coarse : worlds.fine
  const find = (country) => findIn(world, country)
  const detailed = find(target)
  if (!detailed) return null

  const targetLand = mainland(detailed)
  const drawn = [target, ...neighbors].map((country) => {
    const found = find(country)
    if (!found) return null
    const geometry = country.code === target.code ? targetLand : landFacing(found, targetLand)
    return { country, found, geometry }
  }).filter(Boolean)
  const nearby = drawn.filter((item) => item.country.code !== 'ru' || target.code === 'ru').map((item) => item.geometry)
  const focus = drawn.map((item) => {
    if (item.country.code !== 'ru' || target.code === 'ru') return { type: 'Feature', geometry: item.geometry, properties: {} }
    const clipped = russiaNear(item.found.geometry, nearby)
    return clipped ? { type: 'Feature', geometry: clipped, properties: {}, clipped: true } : null
  }).filter(Boolean)
  if (!focus.length) return null

  const centre = geoCentroid(mainland(detailed))
  const projection = geoAzimuthalEqualArea().rotate([-centre[0], -centre[1]]).precision(0.3)
  projection.fitExtent([[28, 24], [W - 28, H - 24]], { type: 'FeatureCollection', features: focus })
  projection.clipExtent([[-2, -2], [W + 2, H + 2]])
  const path = geoPath(projection)

  const neighborIds = new Set(neighbors.map((country) => find(country)).filter(Boolean))
  const others = []
  const neighborPaths = []
  for (const item of world.features) {
    if (item === detailed) continue
    const d = compactPath(path(item))
    if (!d) continue
    if (neighborIds.has(item)) neighborPaths.push(d)
    else others.push(d)
  }
  const shape = compactPath(path(detailed))
  const [[x0, y0], [x1, y1]] = path.bounds(mainland(detailed))
  const size = Math.max(x1 - x0, y1 - y0)
  const ring = labels && size < 54
    ? `<circle cx="${Math.round((x0 + x1) / 2)}" cy="${Math.round((y0 + y1) / 2)}" r="${Math.round(size / 2 + 18)}" fill="none" stroke="${COLORS.target}" stroke-width="4"/>`
    : ''

  const placed = labels ? placeLabels([target, ...neighbors].flatMap((country) => {
    const found = find(country)
    if (!found) return []
    const land = country.code === 'ru' && target.code !== 'ru'
      ? (russiaNear(found.geometry, nearby) ?? landFacing(found, mainland(detailed)))
      : country.code === target.code ? mainland(found) : landFacing(found, mainland(detailed))
    const [x, y] = path.centroid(land)
    if (!Number.isFinite(x) || !Number.isFinite(y)) return []
    const [[a0, b0], [a1, b1]] = path.bounds(land)
    return [{ name: country.code === 'cd' ? 'DR Kongo' : country.name, x, y, area: Math.max(1, (a1 - a0) * (b1 - b0)) }]
  })) : []

  const text = placed.map((label) => {
    const start = label.y - ((label.lines.length - 1) * label.size * 1.15) / 2
    const tspans = label.lines.map((line, i) => `<tspan x="${label.x.toFixed(1)}" y="${(start + i * label.size * 1.15).toFixed(1)}">${escapeXml(line)}</tspan>`).join('')
    const moved = Math.hypot(label.x - label.ax, label.y - label.ay) > 16
    const leader = moved
      ? `<path d="M${label.ax.toFixed(1)} ${label.ay.toFixed(1)}L${label.x.toFixed(1)} ${label.y.toFixed(1)}" fill="none" stroke="${COLORS.ink}" stroke-width="1.5"/>`
      : ''
    return `${leader}<text text-anchor="middle" font-family="ui-rounded, system-ui, sans-serif" font-size="${label.size}" font-weight="800" fill="${COLORS.ink}" stroke="${COLORS.halo}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${tspans}</text>`
  }).join('')

  const land = labels
    ? `<path fill="${COLORS.land}" stroke="${COLORS.border}" stroke-width="1.2" stroke-linejoin="round" d="${others.join('')}"/>` +
      `<path fill="${COLORS.neighbor}" stroke="${COLORS.neighborBorder}" stroke-width="1.4" stroke-linejoin="round" d="${neighborPaths.join('')}"/>` +
      `<path fill="${COLORS.target}" stroke="${COLORS.targetBorder}" stroke-width="1.6" stroke-linejoin="round" d="${shape}"/>`
    : `<path fill="${COLORS.land}" stroke="${COLORS.border}" stroke-width="1.4" stroke-linejoin="round" d="${[...others, ...neighborPaths, shape].join('')}"/>`
  const svg = (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<path fill="${COLORS.sea}" d="M0 0h${W}v${H}H0z"/>` +
    land +
    ring +
    text +
    `</svg>`
  )
  return optimize(svg, { multipass: true, floatPrecision: 1 }).data
}

const countries = await readJson('src/data/countries.json')
const atlas = await readJson('node_modules/world-countries/dist/countries.json')
const by2 = new Map(atlas.map((country) => [country.cca2.toLowerCase(), country]))
const by3 = new Map(atlas.map((country) => [country.cca3, country]))
const quizCodes = new Set(countries.map((country) => country.code))

for (const country of countries) {
  const source = by2.get(country.code)
  country.neighbors = source ? neighborCodes(source, by3, quizCodes) : []
}

const worlds = {
  coarse: loadWorld(await readJson('node_modules/world-atlas/countries-110m.json')),
  fine: loadWorld(await readJson('node_modules/world-atlas/countries-50m.json')),
}
const byCode = new Map(countries.map((country) => [country.code, country]))
await rm(new URL('public/neighbors/', root), { recursive: true, force: true })
await mkdir(new URL('public/neighbors/blind/', root), { recursive: true })

let drawn = 0
const missing = []
for (const country of countries) {
  if (!country.neighbors.length) continue
  const source = by2.get(country.code)
  const neighbors = country.neighbors.map((code) => {
    const item = byCode.get(code)
    const atlasCountry = by2.get(code)
    return {
      code,
      name: item.name,
      numeric: atlasCountry.ccn3,
      english: atlasCountry.name.common,
    }
  })
  const drawnCountry = {
    code: country.code,
    name: country.name,
    numeric: source.ccn3,
    english: source.name.common,
  }
  const svg = drawNeighborMap(drawnCountry, neighbors, worlds)
  const blind = drawNeighborMap(drawnCountry, neighbors, worlds, false)
  if (!svg || !blind) {
    missing.push(country.code)
    continue
  }
  await writeFile(new URL(`public/neighbors/${country.code}.svg`, root), svg)
  await writeFile(new URL(`public/neighbors/blind/${country.code}.svg`, root), blind)
  drawn++
}

countries.sort((a, b) => a.code.localeCompare(b.code))
await writeFile(
  new URL('src/data/countries.json', root),
  `[\n${countries.map((country) => '  ' + JSON.stringify(country)).join(',\n')}\n]\n`,
)

console.log(`Neighbor maps: ${drawn}. Quiz countries with neighbors: ${countries.filter((c) => c.neighbors.length).length}.`)
if (missing.length) console.log('Missing geometry:', missing.join(', '))
