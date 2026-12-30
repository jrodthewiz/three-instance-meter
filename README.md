# Instance Meter

Updating a few hundred tiles can send an entire 10,000-entry buffer. This example measures WebGL updates and shows how to send only the active prefix.

[**Open the interactive playground ↗**](https://jrodthewiz.github.io/three-instance-meter/)

[![Thousands of blue and yellow columns with measured upload bytes and calls](preview.png)](https://jrodthewiz.github.io/three-instance-meter/)

## Try it

1. Press **Play** to animate the wave. Pause it and move **Active tiles** to 100.
2. Toggle **Active range only**. Watch the recorded byte count change with the same 100 tiles on screen.
3. Try 10,000 tiles. At full capacity the two modes should agree.

## Use it in a scene

Copy [index.js](index.js) into your Three.js project. The helper takes a BufferAttribute and an item count. Call it after writing the live values.

```js
import { meter, updatePrefix } from './index.js'

const probe = meter(renderer.getContext())
// After an initial render, rewrite each matrix in slots 0 through 99.
tiles.count = 100
updatePrefix(tiles.instanceMatrix, tiles.count)
probe.reset()
renderer.render(scene, camera)
console.log(probe.read())
probe.dispose()
```

`meter` temporarily wraps `bufferSubData` on the supplied context. It counts all such calls on that context, excluding initial allocations. Install one probe per context and dispose it when finished. Each demo tile uses 16 matrix floats and 3 color floats. The savings are relative to capacity, not a frame-rate estimate. For scattered edits keep the individual update ranges.

## Run locally

From the repo root, use Node 22 or newer for the tests. The browser example uses WebGL 2 and imports Three.js 0.180.0 from jsDelivr. It needs an internet connection and no account.

```sh
npm install
npm test
python -m http.server 8000 --bind 127.0.0.1
```

Open `localhost:8000` in your browser. Drag to orbit, scroll to zoom and use **Reset** to start over. [demo.js](demo.js) connects the controls to the scene. [test.js](test.js) contains the checks.
