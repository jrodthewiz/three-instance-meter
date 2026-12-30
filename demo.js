import * as T from 'three'
import * as ui from './studio.js'
import { meter, updatePrefix } from './index.js'
ui.view([4.7, 5.5, 6.8], [0, 0.35, 0])
ui.keyLight()
const side = 100,
  cap = side ** 2
const bars = new T.InstancedMesh(
  new T.BoxGeometry(0.053, 1, 0.053),
  new T.MeshStandardMaterial({ roughness: 0.3, metalness: 0.13 }),
  cap,
)
ui.scene.add(bars)
bars.frustumCulled = false
bars.instanceMatrix.setUsage(T.DynamicDrawUsage)
const probe = meter(ui.renderer.getContext()),
  matrix = new T.Matrix4(),
  tint = new T.Color()
const cells = Array.from({ length: cap }, (_, i) => [
  ((i % side) - 49.5) * 0.057,
  (Math.floor(i / side) - 49.5) * 0.057,
]).sort((a, b) => Math.hypot(...a) - Math.hypot(...b))
let count = 5300,
  partial = true,
  animate = false,
  time = 0.36,
  dirty = true,
  uploaded = false
const mid = new T.Color(0x25dcba),
  crest = new T.Color(0xffdb62)
function write() {
  bars.count = count
  for (let i = 0; i < count; i++) {
    const [x, z] = cells[i],
      r = Math.hypot(x, z)
    const h =
      0.07 +
      1.22 *
        (0.5 + 0.5 * Math.cos(4.2 * r - time + Math.sin(2 * x + time * 0.5))) **
          2
    matrix.makeScale(1, h, 1).setPosition(x, h * 0.5, z)
    bars.setMatrixAt(i, matrix)
    tint
      .set(0x13466a)
      .lerp(mid, Math.min(h, 1))
      .lerp(crest, Math.max(0, h - 0.8) * 1.94)
    bars.setColorAt(i, tint)
  }
  for (const a of [bars.instanceMatrix, bars.instanceColor]) {
    if (partial) updatePrefix(a, count)
    else {
      a.clearUpdateRanges()
      a.needsUpdate = true
    }
  }
  probe.reset()
  uploaded = true
  dirty = false
}
ui.control('Active tiles', count, [0, cap, 100], (v) => {
  count = v
  dirty = true
})
ui.control('Active range only', true, null, (v) => {
  partial = v
  dirty = true
})
ui.action('Play', (button) => {
  animate = !animate
  button.textContent = animate ? 'Pause' : 'Play'
})
let first = true,
  display = ''
ui.play(
  (dt) => {
    if (animate) time += dt * 1.6
    if (dirty || animate || first) {
      write()
      return true
    }
    return false
  },
  () => {
    if (!uploaded) return
    uploaded = false
    if (first) {
      first = false
      dirty = true
      return
    }
    const { bytes, calls } = probe.read(),
      full = cap * 76
    const key = [count, bytes, calls, partial].join()
    if (display === key) return
    display = key
    ui.stats(count.toLocaleString('en-US') + ' / 10,000 tiles', {
      'Full capacity': full + ' B',
      'Last update': bytes + ' B',
      'Upload calls': calls,
      'Capacity saved': ((1 - bytes / full) * 100).toFixed(1) + '%',
    })
  },
)
