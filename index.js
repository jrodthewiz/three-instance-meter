// Use only when every live element is packed into [0,count).
export function updatePrefix(attribute, count) {
  if (!Number.isInteger(count) || count < 0 || count > attribute.count)
    throw new RangeError('Active count outside buffer')
  attribute.clearUpdateRanges()
  if (!count) return 0
  const components = attribute.itemSize * count
  attribute.addUpdateRange(0, components)
  attribute.needsUpdate = true
  return components * attribute.array.BYTES_PER_ELEMENT
}

// Scope the probe to one WebGL context. Count bufferSubData payloads, not allocations.
export function meter(gl) {
  const original = gl.bufferSubData,
    own = Object.hasOwn(gl, 'bufferSubData')
  let bytes = 0,
    calls = 0
  function record(target, destination, source, offset = 0, length = 0) {
    const result = original.apply(this, arguments)
    const size = source.BYTES_PER_ELEMENT || 1
    bytes += length ? size * length : source.byteLength - offset * size
    calls++
    return result
  }
  gl.bufferSubData = record
  return {
    read() {
      return { bytes, calls }
    },
    reset() {
      bytes = 0
      calls = 0
    },
    dispose() {
      if (gl.bufferSubData === record) {
        if (own) gl.bufferSubData = original
        else delete gl.bufferSubData
      }
    },
  }
}
