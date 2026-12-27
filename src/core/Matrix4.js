// src/core/Matrix4.js
/**
 * 4x4 matrix stored column-major in `elements`, matching the layout
 * Vector3.applyMatrix4 expects (translation in elements 12, 13, 14).
 *
 * Composition is right-handed: `a.multiply(b)` means "apply b first,
 * then a" when used on a column vector.
 */
class Matrix4 {
  constructor() {
    this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  }

  // Reset to the identity matrix
  identity() {
    this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    return this;
  }

  // Copy another matrix into this one
  copy(m) {
    this.elements = m.elements.slice();
    return this;
  }

  // Return an independent copy
  clone() {
    const m = new Matrix4();
    m.elements = this.elements.slice();
    return m;
  }

  // Multiply: this = this * m
  multiply(m) {
    const ae = this.elements;
    const be = m.elements;
    const te = [];

    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 4; row++) {
        te[col * 4 + row] =
          ae[row] * be[col * 4] +
          ae[4 + row] * be[col * 4 + 1] +
          ae[8 + row] * be[col * 4 + 2] +
          ae[12 + row] * be[col * 4 + 3];
      }
    }

    this.elements = te;
    return this;
  }

  // Set a translation matrix
  makeTranslation(x, y, z) {
    this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
    return this;
  }

  // Set a scale matrix
  makeScale(x, y, z) {
    this.elements = [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
    return this;
  }

  // Set a rotation matrix around the X axis (radians)
  makeRotationX(theta) {
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    this.elements = [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
    return this;
  }

  // Set a rotation matrix around the Y axis (radians)
  makeRotationY(theta) {
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    this.elements = [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
    return this;
  }

  // Set a rotation matrix around the Z axis (radians)
  makeRotationZ(theta) {
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    this.elements = [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    return this;
  }

  // True when every element is finite
  isFinite() {
    return this.elements.every(Number.isFinite);
  }
}

export default Matrix4;
