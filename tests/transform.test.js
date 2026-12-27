// tests/transform.test.js
/**
 * Unit tests for the 3D Transform Library.
 *
 * Run with:  npm test   (or: node tests/transform.test.js)
 * Exits with code 1 when any assertion fails, so CI can gate on it.
 */
import Vector3 from '../src/core/Vector3.js';
import Matrix4 from '../src/core/Matrix4.js';
import Transform from '../src/core/Transform.js';
import MathUtils from '../src/utils/MathUtils.js';

const EPSILON = 1e-3;
let passed = 0;
let failed = 0;
const failures = [];

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  ok   ${name}`);
  } catch (error) {
    failed++;
    failures.push(name);
    console.log(`  FAIL ${name}\n       ${error.message}`);
  }
}

function group(title) {
  console.log(`\n${title}`);
  console.log('-'.repeat(60));
}

function assertClose(actual, expected, message = '') {
  if (typeof actual !== 'number' || Math.abs(actual - expected) >= EPSILON) {
    throw new Error(`${message} expected ${expected}, got ${actual}`);
  }
}

function assertVector(v, x, y, z, message = '') {
  if (
    Math.abs(v.x - x) >= EPSILON ||
    Math.abs(v.y - y) >= EPSILON ||
    Math.abs(v.z - z) >= EPSILON
  ) {
    throw new Error(
      `${message} expected (${x}, ${y}, ${z}), got (${v.x}, ${v.y}, ${v.z})`
    );
  }
}

// ===== Vector3 =====
group('Vector3');

test('constructor stores x, y, z (defaults to 0, 0, 0)', () => {
  assertVector(new Vector3(1, 2, 3), 1, 2, 3, 'constructor');
  assertVector(new Vector3(), 0, 0, 0, 'defaults');
});

test('set() mutates and returns the same vector', () => {
  const v = new Vector3();
  const returned = v.set(4, 5, 6);
  assertVector(v, 4, 5, 6, 'set');
  if (returned !== v) throw new Error('set() must return this');
});

test('clone() returns an independent copy', () => {
  const v = new Vector3(1, 2, 3);
  const copy = v.clone();
  copy.x = 9;
  assertVector(v, 1, 2, 3, 'original');
  assertVector(copy, 9, 2, 3, 'clone');
});

test('add() is another vector', () => {
  const v1 = new Vector3(1, 2, 3);
  v1.add(new Vector3(4, 5, 6));
  assertVector(v1, 5, 7, 9, 'addition');
});

test('subtract() is another vector', () => {
  const v1 = new Vector3(5, 7, 9);
  v1.subtract(new Vector3(1, 2, 3));
  assertVector(v1, 4, 5, 6, 'subtraction');
});

test('multiplyScalar() scales all components', () => {
  const v = new Vector3(2, 3, 4);
  v.multiplyScalar(2);
  assertVector(v, 4, 6, 8, 'scalar multiplication');
});

test('length() is the Euclidean magnitude', () => {
  assertClose(new Vector3(3, 4, 0).length(), 5, 'length');
});

test('normalize() gives a unit vector', () => {
  const v = new Vector3(3, 4, 0);
  v.normalize();
  assertClose(v.length(), 1, 'normalized length');
  assertClose(v.x, 0.6, 'normalized x');
  assertClose(v.y, 0.8, 'normalized y');
});

test('normalize() leaves the zero vector alone', () => {
  const v = new Vector3(0, 0, 0).normalize();
  assertVector(v, 0, 0, 0, 'zero vector');
});

test('dot() of perpendicular unit vectors is 0', () => {
  assertClose(new Vector3(1, 0, 0).dot(new Vector3(0, 1, 0)), 0, 'dot');
});

test('cross() of X and Y is Z', () => {
  const v1 = new Vector3(1, 0, 0);
  v1.cross(new Vector3(0, 1, 0));
  assertVector(v1, 0, 0, 1, 'cross product');
});

test('distanceTo() measures between two points', () => {
  assertClose(
    new Vector3(0, 0, 0).distanceTo(new Vector3(3, 4, 0)),
    5,
    'distance'
  );
});

test('applyMatrix4() applies translation', () => {
  const m = new Matrix4().makeTranslation(1, 2, 3);
  const v = new Vector3(4, 5, 6).applyMatrix4(m);
  assertVector(v, 5, 7, 9, 'translated point');
});

test('toArray() and toString()', () => {
  const v = new Vector3(1, 2, 3);
  const array = v.toArray();
  if (array.join(',') !== '1,2,3') throw new Error('toArray mismatch');
  if (v.toString() !== 'Vector3(1.00, 2.00, 3.00)') {
    throw new Error(`toString mismatch: ${v.toString()}`);
  }
});

// ===== Matrix4 =====
group('Matrix4');

test('new Matrix4() is the identity', () => {
  const e = new Matrix4().elements;
  const expected = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  expected.forEach((value, index) => assertClose(e[index], value, `e[${index}]`));
});

test('makeTranslation() sets column 3 and fixes the row', () => {
  const m = new Matrix4().makeTranslation(1, 2, 3);
  assertClose(m.elements[12], 1, 'translation X');
  assertClose(m.elements[13], 2, 'translation Y');
  assertClose(m.elements[14], 3, 'translation Z');
  assertClose(m.elements[15], 1, 'homogeneous w');
});

test('makeScale() sets the diagonal', () => {
  const m = new Matrix4().makeScale(2, 3, 4);
  assertClose(m.elements[0], 2, 'scale X');
  assertClose(m.elements[5], 3, 'scale Y');
  assertClose(m.elements[10], 4, 'scale Z');
});

test('makeRotationZ(90deg) turns X into Y', () => {
  const m = new Matrix4().makeRotationZ(Math.PI / 2);
  const v = new Vector3(1, 0, 0).applyMatrix4(m);
  assertVector(v, 0, 1, 0, 'rotation Z');
});

test('makeRotationX(90deg) turns Y into Z', () => {
  const m = new Matrix4().makeRotationX(Math.PI / 2);
  const v = new Vector3(0, 1, 0).applyMatrix4(m);
  assertVector(v, 0, 0, 1, 'rotation X');
});

test('makeRotationY(90deg) turns X into -Z', () => {
  const m = new Matrix4().makeRotationY(Math.PI / 2);
  const v = new Vector3(1, 0, 0).applyMatrix4(m);
  assertVector(v, 0, 0, -1, 'rotation Y');
});

test('multiply() composes matrices (translate after scale)', () => {
  const m = new Matrix4().makeTranslation(1, 0, 0);
  const s = new Matrix4().makeScale(2, 2, 2);
  m.multiply(s);
  const v = new Vector3(1, 0, 0).applyMatrix4(m);
  assertVector(v, 3, 0, 0, 'scale then translate');
});

test('identity() and copy() return usable matrices', () => {
  const m = new Matrix4().makeTranslation(1, 2, 3).identity();
  assertClose(m.elements[12], 0, 'identity resets translation');
  const copy = new Matrix4().makeScale(2, 3, 4);
  const cloned = copy.clone();
  assertClose(cloned.elements[0], 2, 'clone');
  assertClose(copy.copy(new Matrix4()).elements[0], 1, 'copy');
});

test('every generated matrix is finite', () => {
  const m = new Matrix4()
    .makeRotationX(1)
    .multiply(new Matrix4().makeRotationY(2))
    .multiply(new Matrix4().makeRotationZ(3));
  if (!m.isFinite()) throw new Error('non-finite matrix element');
});

// ===== Transform =====
group('Transform');

test('identity transform leaves points untouched', () => {
  const result = new Transform().transformPoint(new Vector3(1, 2, 3));
  assertVector(result, 1, 2, 3, 'identity');
});

test('setPosition() translates points', () => {
  const t = new Transform().setPosition(1, 2, 3);
  assertVector(t.transformPoint(new Vector3(0, 0, 0)), 1, 2, 3, 'translation');
});

test('setRotationDegrees(0, 90, 0) turns X into -Z', () => {
  const t = new Transform().setRotationDegrees(0, 90, 0);
  assertVector(t.transformPoint(new Vector3(1, 0, 0)), 0, 0, -1, 'rotation Y');
});

test('setScale() scales points', () => {
  const t = new Transform().setScale(2, 2, 2);
  assertVector(t.transformPoint(new Vector3(1, 1, 1)), 2, 2, 2, 'scale');
});

test('setPosition + setScale applies scale before translation', () => {
  const t = new Transform().setPosition(1, 0, 0).setScale(2, 2, 2);
  assertVector(t.transformPoint(new Vector3(1, 0, 0)), 3, 0, 0, 'combined');
});

test('translate() is accumulative', () => {
  const t = new Transform().translate(1, 1, 1).translate(1, 1, 1);
  assertVector(t.position, 2, 2, 2, 'accumulated position');
});

test('rotateDegrees() is accumulative', () => {
  const t = new Transform().setRotationDegrees(45, 0, 0).rotateDegrees(45, 0, 0);
  assertClose(MathUtils.radToDeg(t.rotation.x), 90, 'accumulated rotation');
});

test('rotate() takes radians', () => {
  const t = new Transform().rotate(Math.PI / 2, 0, 0);
  assertClose(t.rotation.x, Math.PI / 2, 'radians');
});

test('scaleBy() multiplies the current scale', () => {
  const t = new Transform().setScale(2, 2, 2).scaleBy(2, 2, 2);
  assertVector(t.scale, 4, 4, 4, 'accumulated scale');
});

test('reset() restores position, rotation and scale', () => {
  const t = new Transform()
    .setPosition(1, 2, 3)
    .setRotation(1, 2, 3)
    .setScale(4, 5, 6)
    .reset();
  assertVector(t.position, 0, 0, 0, 'reset position');
  assertVector(t.rotation, 0, 0, 0, 'reset rotation');
  assertVector(t.scale, 1, 1, 1, 'reset scale');
  assertVector(t.transformPoint(new Vector3(2, 3, 4)), 2, 3, 4, 'matrix reset');
});

test('setters return the transform for chaining', () => {
  const t = new Transform();
  if (t.setPosition(0, 0, 0) !== t) throw new Error('setPosition must return this');
  if (t.setRotation(0, 0, 0) !== t) throw new Error('setRotation must return this');
  if (t.setScale(1, 1, 1) !== t) throw new Error('setScale must return this');
  if (t.translate(0, 0, 0) !== t) throw new Error('translate must return this');
});

test('transformPoints() maps every point without mutating the input', () => {
  const t = new Transform().setPosition(1, 1, 1);
  const input = [
    new Vector3(1, 0, 0),
    new Vector3(0, 1, 0),
    new Vector3(0, 0, 1),
  ];
  const results = t.transformPoints(input);
  assertVector(results[0], 2, 1, 1, 'result[0]');
  assertVector(results[1], 1, 2, 1, 'result[1]');
  assertVector(results[2], 1, 1, 2, 'result[2]');
  assertVector(input[0], 1, 0, 0, 'input unchanged');
});

test('matrix order is T * Rz * Ry * Rx * S (X rotates first)', () => {
  // (0,1,0) --Rx(90)--> (0,0,1) --Rz(90)--> (0,0,1).
  // Applying Z first would give (-1,0,0) instead.
  const t = new Transform().setRotationDegrees(90, 0, 90);
  assertVector(t.transformPoint(new Vector3(0, 1, 0)), 0, 0, 1, 'Rx then Rz');
});

// ===== MathUtils =====
group('MathUtils');

test('degToRad / radToDeg round-trip', () => {
  assertClose(MathUtils.degToRad(180), Math.PI, 'degToRad');
  assertClose(MathUtils.radToDeg(Math.PI), 180, 'radToDeg');
});

test('clamp() respects both bounds', () => {
  assertClose(MathUtils.clamp(15, 0, 10), 10, 'clamp max');
  assertClose(MathUtils.clamp(-5, 0, 10), 0, 'clamp min');
  assertClose(MathUtils.clamp(5, 0, 10), 5, 'clamp inside');
});

test('lerp() and mapRange() interpolate linearly', () => {
  assertClose(MathUtils.lerp(0, 10, 0.5), 5, 'lerp');
  assertClose(MathUtils.mapRange(5, 0, 10, 0, 100), 50, 'mapRange');
  assertClose(MathUtils.mapRange(5, 3, 3, 7, 9), 7, 'mapRange zero-width');
});

test('approxEqual() honors epsilon', () => {
  if (!MathUtils.approxEqual(1.0001, 1.0002, 0.001)) {
    throw new Error('expected numbers within epsilon to be equal');
  }
  if (MathUtils.approxEqual(1.1, 1.2, 0.001)) {
    throw new Error('expected numbers outside epsilon to differ');
  }
});

test('distance() is the 3D Euclidean distance', () => {
  assertClose(MathUtils.distance(0, 0, 0, 3, 4, 0), 5, 'distance');
});

test('smoothStep() is symmetric and clamped', () => {
  assertClose(MathUtils.smoothStep(0.5), 0.5, 'smoothStep mid');
  assertClose(MathUtils.smoothStep(0), 0, 'smoothStep start');
  assertClose(MathUtils.smoothStep(1), 1, 'smoothStep end');
  assertClose(MathUtils.smoothStep(-2), 0, 'smoothStep below');
  assertClose(MathUtils.smoothStep(2), 1, 'smoothStep above');
});

test('project3DTo2D() scales by fov / depth', () => {
  const projected = MathUtils.project3DTo2D(1, 1, 0, 500, 5);
  assertClose(projected.scale, 100, 'scale');
  assertClose(projected.x, 100, 'x');
  assertClose(projected.y, 100, 'y');
  const far = MathUtils.project3DTo2D(1, 0, 3, 500, 5);
  assertClose(far.scale, 62.5, 'farther points are smaller');
});

// ===== Summary =====
console.log('\n' + '='.repeat(60));
console.log(`Tests: ${passed + failed}   passed: ${passed}   failed: ${failed}`);
if (failed > 0) {
  console.log('Failed tests:');
  for (const name of failures) console.log(`  - ${name}`);
  process.exitCode = 1;
} else {
  console.log('All tests passed.');
}
