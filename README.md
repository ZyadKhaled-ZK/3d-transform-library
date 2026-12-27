<div align="center">
  <img src="docs/assets/banner.webp" alt="3D Transform Library — wireframe workbench with the real Transform Lab stage" width="100%">
</div>

<p align="center">
  <b>A dependency-free 3D math core and canvas wireframe workbench, written in plain ES modules.</b><br>
  <code>Vector3</code> · <code>Matrix4</code> · <code>Transform</code> · <code>MathUtils</code> · <code>Canvas3D</code>
</p>

<p align="center">
  <img alt="43 tests passing" src="https://img.shields.io/badge/tests-43%20passing-2ea043?style=flat-square">
  <img alt="0 runtime dependencies" src="https://img.shields.io/badge/dependencies-0-4aa8ff?style=flat-square">
  <img alt="ES modules" src="https://img.shields.io/badge/modules-ES%20modules-ffc233?style=flat-square">
  <img alt="Canvas 2D renderer" src="https://img.shields.io/badge/renderer-Canvas%202D-22324f?style=flat-square">
  <a href="https://zyadkhaled-zk.github.io/3d-transform-library/examples/demo.html"><img alt="Live demo" src="https://img.shields.io/badge/demo-live%20workbench-0b1322?style=flat-square"></a>
</p>

---

## Overview

**3D Transform Library** is a small, readable implementation of the 3D math that sits under a renderer:

- a right-handed `Vector3` with dot/cross products and matrix application,
- a column-major `Matrix4` with translation, scale and X/Y/Z rotation factories,
- a `Transform` that composes position, Euler rotation and scale into one model matrix,
- `MathUtils` helpers (degrees ↔ radians, clamp, lerp, smooth step, perspective projection),
- a `Canvas3D` wireframe renderer that draws a grid, RGB axes, paths, points and cubes.

It has **no runtime dependencies**, no build step and no framework. The bundled [Transform Lab](examples/demo.html) is a live workbench built on the same files: every line, axis and cube corner in its canvas is drawn using the library's own matrix math.

| Fact | Value |
|---|---|
| Runtime dependencies | 0 |
| Source | 5 ES modules, ~600 lines |
| Tests | 43 assertions in `tests/transform.test.js` (Node, no test framework) |
| Demo | `examples/demo.html` — sliders, presets, animation, live matrix readout |
| Package | `"type": "module"`, subpath exports in `package.json` |
| Author | [Zyad Khaled](https://github.com/ZyadKhaled-ZK) |

## Table of Contents

- [Overview](#overview)
- [Live Demo](#live-demo)
- [Screenshots](#screenshots)
- [Features](#features)
- [Quick Start](#quick-start)
- [Usage](#usage)
- [API Reference](#api-reference)
- [Matrix & Projection Conventions](#matrix--projection-conventions)
- [Transform Lab](#transform-lab)
- [Project Structure](#project-structure)
- [Testing & CI](#testing--ci)
- [Honest Limits](#honest-limits)
- [Roadmap](#roadmap)
- [Author](#author)

## Live Demo

**[Open Transform Lab →](https://zyadkhaled-zk.github.io/3d-transform-library/examples/demo.html)**

The demo is deployed to GitHub Pages from the repository root by [`.github/workflows/pages.yml`](.github/workflows/pages.yml). It is a static page; no backend is involved.

## Screenshots

All screenshots below are real Chromium captures of `examples/demo.html` at 1440 px desktop width and 430 px mobile width.

<table>
  <tr>
    <td width="68%" valign="top">
      <a href="docs/screenshots/transform-lab.webp"><img src="docs/screenshots/transform-lab.webp" alt="Transform Lab desktop view: wireframe cube on a grid, axis arrows, translate/rotate/scale sliders, live column-major matrix and corner readout"></a><br>
      <sub><b>Default state</b> — dashed reference cube, transformed cube, RGB axes, sliders and the live 4×4 matrix.</sub>
    </td>
    <td width="32%" valign="top">
      <a href="docs/screenshots/mobile.webp"><img src="docs/screenshots/mobile.webp" alt="Transform Lab at 430 px width showing the responsive single-column layout"></a><br>
      <sub><b>430 px layout</b> — the stage scales its view distance so the cube stays in frame.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <a href="docs/screenshots/stretch-preset.webp"><img src="docs/screenshots/stretch-preset.webp" alt="Transform Lab after choosing the Stretch preset: scale X 1.70, Y 0.70, rotation Y 28 degrees, updated matrix"></a><br>
      <sub><b>Stretch preset</b> — non-uniform scale (1.70, 0.70, 1.00) and 28° Y rotation, with the resulting matrix and corner.</sub>
    </td>
  </tr>
</table>

## Features

- **Zero-dependency core** — plain ES modules that run in modern browsers and Node.js.
- **Column-major `Matrix4`** the same layout `Vector3.applyMatrix4()` expects, so matrices are easy to inspect and copy into WebGL/GLSL later.
- **Readable `Transform` composition** — `M = T · Rz · Ry · Rx · S`, with chainable setters and batch point transformation that never mutates the input.
- **Projection helpers** — `project3DTo2D(x, y, z, fov, viewDistance)` returns projected coordinates plus a depth scale, with a guard around the camera plane.
- **`Canvas3D` wireframe renderer** — high-DPI aware, with grid, axes, labels, dashed reference shapes, points, lines, paths and cubes.
- **Interactive Transform Lab** — 9 sliders, 4 presets, randomize, animate toggle, live column-major matrix and transformed-corner readout.
- **Accessible controls** — labelled range inputs, visible `:focus-visible` outlines, `aria-pressed` on the animation toggle, `prefers-reduced-motion` handling and no horizontal overflow at 430 px.
- **Tested math core** — 43 assertions covering `Vector3`, `Matrix4`, `Transform` and `MathUtils`; a failing assertion exits with code 1, ready for CI.

## Quick Start

Requires **Node.js 18+** for the tests and any static file server for the demo.

```bash
git clone https://github.com/ZyadKhaled-ZK/3d-transform-library.git
cd 3d-transform-library

# Run the math test suite (no install step needed)
npm test

# Serve the demo, then open http://localhost:5500/examples/demo.html
npm run demo
```

`npm run demo` uses Python's built-in `http.server`; any static server works. The demo uses ES module imports, so open it over `http://` rather than double-clicking the HTML file.

## Usage

```js
import Vector3 from './src/core/Vector3.js';
import Matrix4 from './src/core/Matrix4.js';
import Transform from './src/core/Transform.js';

// A point in local space
const point = new Vector3(1, 0, 0);

// Build a model matrix: M = T * Rz * Ry * Rx * S
const transform = new Transform()
  .setPosition(2, 1, 0)
  .setRotationDegrees(0, 90, 0)
  .setScale(2, 2, 2);

transform.transformPoint(point); // Vector3(2.00, 1.00, -2.00)
transform.transformPoints([point]); // new array, input left untouched

// Work with a matrix directly (column-major `elements`)
const rotation = new Matrix4().makeRotationZ(Math.PI / 2);
new Vector3(1, 0, 0).applyMatrix4(rotation); // Vector3(0.00, 1.00, 0.00)
```

Import individual modules by path, or use the package subpath exports when the folder is installed/linked as a package:

```js
import Vector3 from '3d-transform-library/vector3';
import Matrix4 from '3d-transform-library/matrix4';
import Transform from '3d-transform-library/transform';
import MathUtils from '3d-transform-library/math';
import Canvas3D from '3d-transform-library/visualizer';
```

## API Reference

### `Vector3`

| Method | Returns | Notes |
|---|---|---|
| `new Vector3(x = 0, y = 0, z = 0)` | `Vector3` | Components are public fields |
| `clone()` | `Vector3` | Independent copy |
| `set(x, y, z)` | `this` | Chainable |
| `add(v)` / `subtract(v)` | `this` | Mutates in place |
| `multiplyScalar(s)` | `this` | Mutates in place |
| `length()` | `number` | Euclidean magnitude |
| `normalize()` | `this` | Leaves the zero vector unchanged |
| `dot(v)` | `number` | Dot product |
| `cross(v)` | `this` | Replaces this vector with `this × v` |
| `distanceTo(v)` | `number` | Euclidean distance |
| `applyMatrix4(m)` | `this` | Divides by homogeneous `w`; expects column-major `elements` |
| `toArray()` | `[x, y, z]` | New array |
| `toString()` | `string` | `Vector3(x.xx, y.yy, z.zz)` |

### `Matrix4`

| Method | Returns | Notes |
|---|---|---|
| `new Matrix4()` | `Matrix4` | Starts as identity |
| `identity()` | `this` | Resets all 16 elements |
| `copy(m)` / `clone()` | `this` / `Matrix4` | Copy in place / independent copy |
| `multiply(m)` | `this` | `this = this * m` (apply `m` first, then `this`) |
| `makeTranslation(x, y, z)` | `this` | Translation in elements 12–14 |
| `makeScale(x, y, z)` | `this` | Diagonal scale |
| `makeRotationX/Y/Z(theta)` | `this` | `theta` in radians |
| `isFinite()` | `boolean` | True when every element is finite |

### `Transform`

| Method | Returns | Notes |
|---|---|---|
| `position`, `rotation`, `scale` | `Vector3` | `rotation` is radians; `scale` defaults to `(1, 1, 1)` |
| `matrix` | `Matrix4` | Recomputed by `updateMatrix()` |
| `setPosition(x, y, z)` | `this` | Rebuilds `matrix` |
| `setRotation(x, y, z)` | `this` | Radians, XYZ Euler components |
| `setRotationDegrees(x, y, z)` | `this` | Degrees convenience wrapper |
| `setScale(x, y, z)` | `this` | Rebuilds `matrix` |
| `translate(x, y, z)` | `this` | Adds to `position` |
| `rotate(x, y, z)` / `rotateDegrees(x, y, z)` | `this` | Adds to `rotation` |
| `scaleBy(x, y, z)` | `this` | Multiplies `scale` |
| `reset()` | `this` | Position 0, rotation 0, scale 1 |
| `updateMatrix()` | `this` | Builds `T · Rz · Ry · Rx · S` |
| `transformPoint(point)` | `Vector3` | Returns a new point; input is not changed |
| `transformPoints(points)` | `Vector3[]` | Maps every point through `transformPoint` |

### `MathUtils`

`degToRad`, `radToDeg`, `clamp(value, min, max)`, `lerp(a, b, t)`, `mapRange(value, inMin, inMax, outMin, outMax)`, `approxEqual(a, b, epsilon = 1e-4)`, `distance(x1, y1, z1, x2, y2, z2)`, `smoothStep(t)`, `project3DTo2D(x, y, z, fov = 500, viewDistance = 5)`.

`project3DTo2D` returns `{ x, y, scale }` where `scale = fov / depth`, and `depth = viewDistance + z` is clamped so the scale never exceeds `fov / 0.1` near or behind the camera plane.

### `Canvas3D`

`new Canvas3D(canvasId, width = 800, height = 600)` grabs the canvas by id and sets up a DPR-aware backing store (DPR capped at 3).

| Method | Purpose |
|---|---|
| `setSize(width, height)` | Resize backing store in CSS pixels |
| `clear()` | Fill with the background colour |
| `project(point)` | 3D → canvas pixels (origin at centre, y down) |
| `drawPoint`, `drawLine`, `drawPath` | Primitives, optional dash pattern |
| `drawAxes(length)`, `drawAxisLabel` | RGB axes and X/Y/Z labels |
| `drawGrid(size, divisions)` | Grid on the `z = 0` plane |
| `drawCube(points, color, width, dash)` | 12-edge cube with corner points |
| `drawText(text, x, y, color, size)` | Canvas text |
| `Canvas3D.createCubeVertices(size)` | Static helper returning 8 centred corners |

## Matrix & Projection Conventions

- **Layout:** `Matrix4.elements` is column-major: translation lives in indices 12, 13, 14, and the last row is `[0, 0, 0, 1]` for affine transforms.
- **Composition:** `Transform.updateMatrix()` composes `M = T · Rz · Ry · Rx · S`. For a column vector, points are scaled first, then rotated around X, then Y, then Z, then translated. Rotations are applied about the world origin, not each object's local axes beyond this fixed order.
- **Handedness:** right-handed; `makeRotationZ(+90°)` maps +X to +Y, `makeRotationX(+90°)` maps +Y to +Z, and `makeRotationY(+90°)` maps +X to −Z.
- **Projection in `Canvas3D`:** a lightweight perspective divide, not a full camera. `project()` uses `MathUtils.project3DTo2D` with `fov = 500`, `viewDistance = 5` (the demo raises `viewDistance` on short canvases), flips Y for screen coordinates, and offsets to the canvas centre. There is no view matrix, near/far clip plane or frustum.
- **Only affine + projection helpers exist:** `Matrix4` does not implement inverse, transpose, determinant, `lookAt` or perspective camera matrices yet.

## Transform Lab

The workbench at `examples/demo.html` imports the real library files and adds UI around them:

- **Translate / Rotate / Scale** sliders (X, Y, Z each) update the transform on every `input` event.
- **Presets:** `Identity`, `Spin`, `Stretch`, `Slide`.
- **Random** picks a new position, rotation and scale.
- **Animate / Stop** advances X and Y rotation through `requestAnimationFrame`; toggling updates `aria-pressed` and button text.
- **Readout panel** prints the column-major 4×4 matrix and the transformed `(1, 1, 1)` corner, and the stage draws a dashed reference cube behind the transformed cube.
- **Responsive stage:** `ResizeObserver` tracks the canvas holder, caps the backing store DPR at 3, and increases the view distance on short canvases so the cube stays in frame. At 430 px the layout collapses to one column with no horizontal scroll.

## Project Structure

```text
3d-transform-library/
├── src/
│   ├── core/
│   │   ├── Vector3.js       # 3D vector math and matrix application
│   │   ├── Matrix4.js       # column-major 4x4 matrices
│   │   └── Transform.js     # position / rotation / scale composition
│   ├── utils/
│   │   └── MathUtils.js     # scalar helpers + 3D-to-2D projection
│   └── visualizer/
│       └── Canvas3D.js      # DPR-aware wireframe renderer
├── examples/
│   └── demo.html            # Transform Lab workbench
├── tests/
│   └── transform.test.js    # 43 assertions, zero dependencies
├── docs/
│   ├── assets/banner.webp
│   └── screenshots/         # real Chromium captures of the demo
├── .github/workflows/
│   ├── ci.yml               # npm test on push / PR
│   └── pages.yml            # deploys the static demo to GitHub Pages
└── package.json             # ES module metadata and subpath exports
```

## Testing & CI

```bash
npm test
# or: node tests/transform.test.js
```

The suite is a single self-contained Node script with a tiny `test()` / `assertClose()` harness. It prints one line per assertion, groups results by class (`Vector3`, `Matrix4`, `Transform`, `MathUtils`), and sets exit code 1 if anything fails.

Current result:

```text
Tests: 43   passed: 43   failed: 0
All tests passed.
```

The 43 assertions cover vector arithmetic, normalization edge cases, cross/dot products, matrix factories, rotation directions, matrix composition order, transform chaining, accumulative rotate/scale, reset behaviour, non-mutation of input arrays and every `MathUtils` helper. [`ci.yml`](.github/workflows/ci.yml) runs `npm test` on Node 22 for pushes and pull requests.

The `Canvas3D` drawing calls are exercised by the demo rather than mocked in Node; there is no headless browser test yet (see [Roadmap](#roadmap)).

## Honest Limits

- **Not a rendering engine.** No depth buffer, clipping, materials, textures, lighting, camera controls or scene graph. `Canvas3D` is a wireframe teaching/visualization tool.
- **No quaternions or Euler-order selection.** Rotation is fixed to `Rz · Ry · Rx` with radians internally; gimbal-lock handling is not provided.
- **No general matrix algebra.** No inverse, transpose, determinant, `lookAt`, perspective or orthographic projection matrix in `Matrix4`.
- **No TypeScript types, bundler config, npm publish or versioned releases.** The package metadata exists so the folder can be imported as an ES module package; it has not been published to npm.
- **No automated visual test.** The demo was verified manually with Chromium at 1440 px and 430 px widths; only the math is covered by CI.
- **No license file.** There is no `LICENSE` in the repository yet, so default copyright applies.
- **Canvas accessibility is limited to a text alternative.** Interactive controls are native inputs/buttons and the stage has an `aria-label`, but the wireframe itself has no screen-reader equivalent.

## Roadmap

- [ ] Add `Matrix4` inverse / transpose / determinant and a `lookAt` + perspective helper.
- [ ] Add quaternion rotation and configurable Euler order.
- [ ] Add a headless browser smoke test for `Canvas3D` and the demo controls.
- [ ] Publish typed ESM builds (`.d.ts`) and a small npm package.
- [ ] Add optional mesh helpers (boxes, pyramids, lines) to `Canvas3D`.
- [ ] Add a license file.

## Author

**Zyad Khaled** — [@ZyadKhaled-ZK](https://github.com/ZyadKhaled-ZK) · [Portfolio](https://zyadkhaled-zk.github.io/portfolio)

Built as a from-scratch 3D math and canvas visualization exercise: five small modules, one workbench, and a test file that runs with plain Node.
