import {geoOrthographic, geoPath, geoDistance} from 'd3-geo'
import {feature} from 'topojson-client'

const canvas = document.querySelector('.globe canvas')
const label = document.querySelector('.globe output')
const places = JSON.parse(canvas.dataset.places).map(([name, lon, lat]) => ({name, at: [lon, lat]}))
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const ctx = canvas.getContext('2d')
const projection = geoOrthographic().clipAngle(90).precision(.4)
const path = geoPath(projection, ctx)
let land, seen, size = 0, view = [15, -38], chosen, spinning = !calm, visible = false, target, dragging = false

function draw() {
  if (!size || !land) return
  const r = size / 2 - 6, mid = size / 2
  projection.translate([mid, mid]).scale(r).rotate(view)
  ctx.clearRect(0, 0, size, size)
  const sea = ctx.createRadialGradient(mid - r * .35, mid - r * .4, r * .1, mid, mid, r)
  sea.addColorStop(0, '#ffffff'); sea.addColorStop(1, '#e6e8ee')
  ctx.beginPath(); path({type: 'Sphere'}); ctx.fillStyle = sea; ctx.fill()
  ctx.lineWidth = .6; ctx.strokeStyle = '#fff'
  ctx.beginPath(); path(land); ctx.fillStyle = '#ccced7'; ctx.fill(); ctx.stroke()
  ctx.beginPath(); path(seen); ctx.fillStyle = '#f3a3c0'; ctx.fill(); ctx.stroke()
  const centre = [-view[0], -view[1]]
  for (const p of [...places].sort((a, b) => (a === chosen) - (b === chosen))) {
    if (geoDistance(p.at, centre) > 1.5) continue
    const [x, y] = projection(p.at), on = p === chosen
    ctx.beginPath(); ctx.arc(x, y, on ? 7 : Math.max(2.3, Math.min(3.4, size / 135)), 0, 7)
    ctx.fillStyle = on ? '#222' : '#b8406d'; ctx.fill()
    ctx.lineWidth = on ? 2.5 : 1.2; ctx.strokeStyle = '#fff'; ctx.stroke()
  }
}

let last = 0, looping = false
function loop(now) {
  const step = Math.max(0, Math.min(now - last, 50)); last = now
  if (target) {
    const k = calm ? 1 : 1 - Math.exp(-step / 170)
    const turn = ((target[0] - view[0]) % 360 + 540) % 360 - 180
    view = [view[0] + turn * k, view[1] + (target[1] - view[1]) * k]
    if (Math.abs(turn) + Math.abs(target[1] - view[1]) < .05) target = null
  } else if (spinning) view = [view[0] + step * .006, view[1]]
  draw()
  if (visible && (target || spinning)) requestAnimationFrame(loop); else looping = false
}
function wake() {
  if (!looping) { looping = true; last = performance.now(); requestAnimationFrame(loop) }
}
const tilt = lat => Math.max(-65, Math.min(65, lat))

function choose(p) {
  spinning = false; chosen = p
  label.textContent = p.name
  target = [-p.at[0], tilt(-p.at[1])]
  wake()
}

let from, moved
function nearest(e) {
  const box = canvas.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top
  const near = places.filter(p => geoDistance(p.at, [-view[0], -view[1]]) < 1.5)
    .map(p => [Math.hypot(projection(p.at)[0] - x, projection(p.at)[1] - y), p]).sort((a, b) => a[0] - b[0])[0]
  return near && near[0] < (e.pointerType === 'mouse' ? 10 : 20) ? near[1] : null
}
const say = p => { label.textContent = (p || chosen)?.name || '\u00a0' }
canvas.onpointerdown = e => {
  canvas.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY, ...view]; moved = 0
  dragging = true; spinning = false; target = null
}
canvas.onpointermove = e => {
  if (!dragging) {
    const p = e.pointerType === 'mouse' && nearest(e)
    canvas.style.cursor = p ? 'pointer' : ''; say(p)
    return
  }
  const dx = e.clientX - from[0], dy = e.clientY - from[1]
  moved = Math.max(moved, Math.hypot(dx, dy))
  view = [from[2] + dx * 110 / size, tilt(from[3] - dy * 110 / size)]
  draw()
}
canvas.onpointercancel = () => { dragging = false }
canvas.onpointerup = e => {
  dragging = false
  if (moved > 5) return
  const p = nearest(e)
  if (p) choose(p)
}
canvas.onpointerleave = () => say()

new ResizeObserver(() => {
  size = canvas.clientWidth
  const d = Math.min(devicePixelRatio || 1, 2)
  canvas.width = canvas.height = size * d
  ctx.setTransform(d, 0, 0, d, 0, 0); draw()
}).observe(canvas)
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake() }).observe(canvas)

fetch('/world.json').then(r => r.json()).then(w => {
  const all = feature(w, w.objects.c).features
  land = {type: 'FeatureCollection', features: all.filter(f => !f.properties.v)}
  seen = {type: 'FeatureCollection', features: all.filter(f => f.properties.v)}
  draw(); wake()
}).catch(() => { label.textContent = 'The map didn’t load. Try refreshing the page.' })
