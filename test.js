import test from 'node:test'
import assert from 'node:assert/strict'
import { meter, updatePrefix } from './index.js'
import { InstancedBufferAttribute } from 'three'
test('new prefix replaces pending updates, zero clears them', () => {
  const a = new InstancedBufferAttribute(new Float32Array(1600), 16)
  assert.equal(updatePrefix(a, 60), 3840)
  updatePrefix(a, 3)
  assert.deepEqual(a.updateRanges, [{ start: 0, count: 48 }])
  updatePrefix(a, 0)
  assert.equal(a.updateRanges.length, 0)
  assert.throws(() => updatePrefix(a, 101), RangeError)
})
test('WebGL overloads and restoration', () => {
  const gl = {
      bufferSubData() {
        return 1
      },
    },
    original = gl.bufferSubData,
    p = meter(gl)
  gl.bufferSubData(1, 0, new Float32Array(10), 2, 4)
  gl.bufferSubData(1, 0, new Uint8Array(10), 2)
  assert.deepEqual(p.read(), { bytes: 24, calls: 2 })
  p.reset()
  assert.equal(p.read().bytes, 0)
  p.dispose()
  assert.equal(gl.bufferSubData, original)
})
