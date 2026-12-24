// Makes dist/world.json (simplified country shapes, visited ones marked) and dist/globe.js.
import {readFileSync, writeFileSync} from 'node:fs'
import {build} from 'esbuild'
import {geoCentroid} from 'd3-geo'
import {feature} from 'topojson-client'
import {topology} from 'topojson-server'
import {presimplify, simplify, quantile} from 'topojson-simplify'

const visited = ['Turkey', 'Morocco', 'Singapore', 'Costa Rica', 'Iceland', 'Croatia', 'Italy', 'Greece', 'Czechia',
  'Poland', 'Austria', 'Hungary', 'United Kingdom', 'Germany', 'Portugal', 'France', 'Spain', 'Mexico', 'Norway',
  'United States of America', 'Ireland', 'Sweden', 'Denmark',
  'Puerto Rico'] // part of the USA, but the map data draws it separately

const world = JSON.parse(readFileSync(new URL('node_modules/world-atlas/countries-50m.json', import.meta.url)))
const countries = feature(world, world.objects.countries).features
for (const name of visited) if (!countries.some(c => c.properties.name === name)) throw Error(`Not on the map: ${name}`)

// The map data includes France's overseas regions. Keep only the European part.
const france = countries.find(c => c.properties.name === 'France')
france.geometry.coordinates = france.geometry.coordinates.filter(p => {
  const [lon, lat] = geoCentroid({type: 'Polygon', coordinates: p})
  return lat > 40 && lon > -10 && lon < 12
})
// The map data draws most of Western Sahara as Morocco. Split them at the recognised border, 27.67° north.
const [morocco, sahara] = ['Morocco', 'W. Sahara'].map(n => countries.find(c => c.properties.name === n))
const polygons = g => g.type === 'Polygon' ? [g.coordinates] : g.coordinates
const cut = keep => polygons(morocco.geometry).map(p => p.map(ring => ring.map(([x, y]) => [x, keep(y, 27.67)])))
sahara.geometry = {type: 'MultiPolygon', coordinates: [...polygons(sahara.geometry), ...cut(Math.min)]}
morocco.geometry = {type: 'MultiPolygon', coordinates: cut(Math.max)}
for (const c of countries) {
  c.properties = visited.includes(c.properties.name) ? {v: 1} : {}
  delete c.id
}

let topo = presimplify(topology({c: {type: 'FeatureCollection', features: countries}}))
topo = simplify(topo, quantile(topo, 0.35))
const small = topology({c: feature(topo, topo.objects.c)}, 1e4)
writeFileSync(new URL('../dist/world.json', import.meta.url), JSON.stringify(small))
await build({entryPoints: [new URL('globe.js', import.meta.url).pathname], bundle: true, minify: true, format: 'iife',
  target: 'es2020', outfile: new URL('../dist/globe.js', import.meta.url).pathname})
