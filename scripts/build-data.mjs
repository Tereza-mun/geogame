// Generates everything the game needs at runtime:
//   src/data/countries.json, public/flags/*, public/maps/*, public/world.svg, app icons
// Run with `npm run data`. The output is committed, so Netlify doesn't run this.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { geoArea, geoAzimuthalEqualArea, geoCentroid, geoDistance, geoNaturalEarth1, geoPath } from 'd3-geo'
import sharp from 'sharp'
import { optimize } from 'svgo'
import { feature, merge, mergeArcs } from 'topojson-client'
import { capitals } from './capitals-cs.mjs'
import { currencies, currencyQuiz } from './currencies-cs.mjs'
import { languageQuiz, languages } from './languages-cs.mjs'
import { neighborCodes } from './neighbor-borders.mjs'

const root = new URL('../', import.meta.url)
const readJson = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'))

const NAME_OVERRIDES = { SZ: 'Svazijsko (Eswatini)', CD: 'Demokratická republika Kongo', CG: 'Republika Kongo', US: 'USA' }
const EXTRA_COUNTRIES = ['VA', 'XK', 'PS', 'TW'] // besides the 193 UN members

// Just specks in open ocean (or, for the Vatican, inside Rome): impossible to recognise on a map.
const NO_MAP = ['FM', 'KI', 'MH', 'MU', 'MV', 'NR', 'PW', 'SC', 'TO', 'TV', 'VA', 'WS']

const W = 640
const H = 480
// Wide maps keep the usual close view in the centre. MapZoom starts zoomed in by this factor,
// so zooming out reveals the surrounding region. Keep this in sync with MapZoom.vue.
const MAP_OUT = 3
const COLORS = { sea: '#cfe6ea', land: '#f7f1e3', border: '#b9ad92', target: '#e4572e', targetBorder: '#a93616' }
const DEG = 180 / Math.PI

// ---------- map geometry ----------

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

  // Natural Earth draws de facto borders; use the internationally recognised ones.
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
  return { features, crimea: crimea.length }
}

/** Some specks in the 10m data have a reversed outline, which d3 reads as "the whole globe except this". */
function dropInvertedPolygons(country) {
  const { type, coordinates } = country.geometry
  const polygons = (type === 'Polygon' ? [coordinates] : coordinates).filter(
    (c) => geoArea({ type: 'Polygon', coordinates: c }) < 2 * Math.PI,
  )
  return { ...country, geometry: { type: 'MultiPolygon', coordinates: polygons } }
}

/** The part of the country the map should be framed around (skips far-away territories). */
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

/** Snap to whole pixels and drop repeated points. Neighbours snap alike, so no gaps appear. */
function compactPath(d) {
  if (!d) return ''
  return d
    .split('M').filter(Boolean)
    .map((ring) => {
      const points = []
      for (const pair of ring.replace('Z', '').split('L')) {
        const [x, y] = pair.split(',').map((n) => Math.round(Number(n)))
        const last = points.at(-1)
        if (!last || last[0] !== x || last[1] !== y) points.push([x, y])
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

function drawMap(id, name, worlds) {
  const find = (world) => world.features.find((f) => (id ? f.id === id : f.properties.name === name))
  const detailed = find(worlds.fine)
  if (!detailed) return null

  const main = mainland(detailed)
  const centre = geoCentroid(main)
  const projection = geoAzimuthalEqualArea().rotate([-centre[0], -centre[1]]).precision(0.3)
  projection.fitExtent([[W * 0.24, H * 0.2], [W * 0.76, H * 0.8]], main)
  // Never zoom in so far that a small country loses its surroundings.
  const maxScale = H / 2 / (2.6 / DEG)
  if (projection.scale() > maxScale) projection.scale(maxScale).translate([W / 2, H / 2])
  // Choose detail from the close view, then draw a wider canvas around that same view.
  const closeRadius = Math.hypot(W, H) / 2 / projection.scale()
  const mapW = W * MAP_OUT
  const mapH = H * MAP_OUT
  const [tx, ty] = projection.translate()
  projection.translate([tx + (mapW - W) / 2, ty + (mapH - H) / 2])
  const viewRadius = Math.hypot(mapW, mapH) / 2 / projection.scale()
  projection.clipAngle(Math.min(120, viewRadius * DEG * 1.6 + 2)).clipExtent([[-4, -4], [mapW + 4, mapH + 4]])

  const world = closeRadius * DEG > 9 ? worlds.coarse : worlds.fine
  const target = find(world) ?? detailed
  const path = geoPath(projection)
  const others = world.features.filter((f) => f !== target).map((f) => compactPath(path(f))).join('')
  const shape = compactPath(path(target))
  const [[x0, y0], [x1, y1]] = path.bounds(main)
  const size = Math.max(x1 - x0, y1 - y0)
  const tiny = size < 60

  const ring = tiny
    ? `<circle cx="${Math.round((x0 + x1) / 2)}" cy="${Math.round((y0 + y1) / 2)}" r="${Math.round(size / 2 + 22)}" fill="none" stroke="${COLORS.target}" stroke-width="5"/>`
    : ''
  const dot = shape ? '' : `<circle cx="${Math.round((x0 + x1) / 2)}" cy="${Math.round((y0 + y1) / 2)}" r="4" fill="${COLORS.target}"/>`
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${mapW}" height="${mapH}" viewBox="0 0 ${mapW} ${mapH}">` +
    `<path fill="${COLORS.sea}" d="M0 0h${mapW}v${mapH}H0z"/>` +
    `<path fill="${COLORS.land}" stroke="${COLORS.border}" stroke-width="1.5" stroke-linejoin="round" d="${others}"/>` +
    `<path fill="${COLORS.target}" stroke="${COLORS.targetBorder}" stroke-width="1.5" stroke-linejoin="round" d="${shape}"/>` +
    `${dot}${ring}</svg>`
  )
}

/** Plain silhouette of the continents, used as the faint page background. */
function drawWorld(topology) {
  const { features } = feature(topology, topology.objects.countries)
  const antarctica = '010'
  const geometries = topology.objects.countries.geometries.filter((g) => g.id !== antarctica)
  const land = merge(topology, geometries)
  const projection = geoNaturalEarth1().fitWidth(1200, { type: 'FeatureCollection', features })
  const path = geoPath(projection)
  const [[x0, y0], [x1, y1]] = path.bounds(land).map((point) => point.map(Math.round))
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}">` +
    `<path fill="${COLORS.sea}" d="${compactPath(path(land))}"/></svg>`
  )
}

// ---------- flags ----------

/** Ship whichever is smaller over the network: optimised SVG or WebP. */
async function buildFlag(code) {
  const source = await readFile(new URL(`node_modules/flag-icons/flags/4x3/${code}.svg`, root), 'utf8')
  const svg = optimize(source, { multipass: true, floatPrecision: 2 }).data
  const svgSize = gzipSync(svg).length
  if (svgSize < 4000) return { ext: 'svg', data: svg, size: svgSize }
  const webp = await sharp(Buffer.from(source), { density: 144 }).resize(W, H, { fit: 'fill' }).webp({ quality: 82 }).toBuffer()
  return webp.length < svgSize ? { ext: 'webp', data: webp, size: webp.length } : { ext: 'svg', data: svg, size: svgSize }
}

// ---------- run ----------

const all = await readJson('node_modules/world-countries/dist/countries.json')
const selected = all.filter((c) => c.unMember || EXTRA_COUNTRIES.includes(c.cca2))
const worlds = {
  fine: loadWorld(await readJson('node_modules/world-atlas/countries-10m.json')),
  coarse: loadWorld(await readJson('node_modules/world-atlas/countries-50m.json')),
}
console.log('Crimea polygons moved (10m/50m):', worlds.fine.crimea, worlds.coarse.crimea)

for (const dir of ['public/flags/', 'public/maps/']) {
  await rm(new URL(dir, root), { recursive: true, force: true })
  await mkdir(new URL(dir, root), { recursive: true })
}
await mkdir(new URL('src/data/', root), { recursive: true })

const countries = []
const totals = { flags: 0, maps: 0 }
const noMap = []
const by3 = new Map(all.map((country) => [country.cca3, country]))
const quizCodes = new Set(selected.map((country) => country.cca2.toLowerCase()))
for (const c of selected) {
  const code = c.cca2.toLowerCase()
  if (!(c.cca2 in capitals)) throw new Error(`Missing Czech capital for ${c.cca2}`)
  if (!(c.cca2 in currencies)) throw new Error(`Missing Czech currency for ${c.cca2}`)
  if (currencyQuiz.has(c.cca2) && !currencies[c.cca2]) throw new Error(`Missing quiz currency for ${c.cca2}`)
  if (languageQuiz.has(c.cca2) && !languages[c.cca2]?.[0]) throw new Error(`Missing quiz language for ${c.cca2}`)
  const flag = await buildFlag(code)
  await writeFile(new URL(`public/flags/${code}.${flag.ext}`, root), flag.data)
  totals.flags += flag.size

  const map = NO_MAP.includes(c.cca2) ? null : drawMap(c.ccn3, c.name.common, worlds)
  if (map) {
    await writeFile(new URL(`public/maps/${code}.svg`, root), map)
    totals.maps += gzipSync(map).length
  } else noMap.push(c.cca2)

  countries.push({
    code,
    name: NAME_OVERRIDES[c.cca2] ?? c.translations.ces.common,
    capital: capitals[c.cca2],
    currency: currencyQuiz.has(c.cca2) ? currencies[c.cca2] : '',
    language: languageQuiz.has(c.cca2) ? languages[c.cca2][0] : '',
    languages: languageQuiz.has(c.cca2) ? languages[c.cca2] : [],
    region: c.region,
    subregion: c.subregion,
    flag: `${code}.${flag.ext}`,
    map: Boolean(map),
    neighbors: neighborCodes(c, by3, quizCodes),
  })
}
countries.sort((a, b) => a.code.localeCompare(b.code))
await writeFile(
  new URL('src/data/countries.json', root),
  `[\n${countries.map((c) => '  ' + JSON.stringify(c)).join(',\n')}\n]\n`,
)

await writeFile(new URL('public/world.svg', root), drawWorld(await readJson('node_modules/world-atlas/countries-110m.json')))

const icon = await readFile(new URL('public/icon.svg', root))
for (const [file, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  await sharp(icon, { density: 300 }).resize(size, size).png({ compressionLevel: 9, palette: true }).toFile(new URL(`public/${file}`, root).pathname)
}

console.log(`${countries.length} countries; gzipped flags ${(totals.flags / 1024).toFixed(0)} kB, maps ${(totals.maps / 1024).toFixed(0)} kB`)
console.log('Without a map:', noMap.join(', '))
