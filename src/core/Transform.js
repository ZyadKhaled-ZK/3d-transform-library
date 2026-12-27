// src/core/Transform.js
import Vector3 from './Vector3.js';
import Matrix4 from './Matrix4.js';
import MathUtils from '../utils/MathUtils.js';

/**
 * Position / rotation (XYZ Euler, radians) / scale transform.
 *
 * The composed matrix is:
 *   M = T * Rz * Ry * Rx * S
 * so points are scaled first, then rotated around X, Y, Z, then translated.
 * Every setter returns `this`, so calls can be chained.
 */
class Transform {
  constructor() {
    this.position = new Vector3(0, 0, 0);
    this.rotation = new Vector3(0, 0, 0);
    this.scale = new Vector3(1, 1, 1);
    this.matrix = new Matrix4();
  }

  setPosition(x, y, z) {
    this.position.set(x, y, z);
    return this.updateMatrix();
  }

  setRotation(x, y, z) {
    this.rotation.set(x, y, z);
    return this.updateMatrix();
  }

  setRotationDegrees(x, y, z) {
    this.rotation.set(
      MathUtils.degToRad(x),
      MathUtils.degToRad(y),
      MathUtils.degToRad(z)
    );
    return this.updateMatrix();
  }

  setScale(x, y, z) {
    this.scale.set(x, y, z);
    return this.updateMatrix();
  }

  // Add to the current position
  translate(x, y, z) {
    this.position.x += x;
    this.position.y += y;
    this.position.z += z;
    return this.updateMatrix();
  }

  // Add to the current rotation (radians)
  rotate(x, y, z) {
    this.rotation.x += x;
    this.rotation.y += y;
    this.rotation.z += z;
    return this.updateMatrix();
  }

  // Add to the current rotation (degrees)
  rotateDegrees(x, y, z) {
    return this.rotate(
      MathUtils.degToRad(x),
      MathUtils.degToRad(y),
      MathUtils.degToRad(z)
    );
  }

  // Multiply the current scale
  scaleBy(x, y, z) {
    this.scale.x *= x;
    this.scale.y *= y;
    this.scale.z *= z;
    return this.updateMatrix();
  }

  // Back to position 0, rotation 0, scale 1
  reset() {
    this.position.set(0, 0, 0);
    this.rotation.set(0, 0, 0);
    this.scale.set(1, 1, 1);
    return this.updateMatrix();
  }

  // Rebuild `this.matrix` from the current components
  updateMatrix() {
    const translation = new Matrix4().makeTranslation(
      this.position.x,
      this.position.y,
      this.position.z
    );
    const rotationX = new Matrix4().makeRotationX(this.rotation.x);
    const rotationY = new Matrix4().makeRotationY(this.rotation.y);
    const rotationZ = new Matrix4().makeRotationZ(this.rotation.z);
    const scale = new Matrix4().makeScale(
      this.scale.x,
      this.scale.y,
      this.scale.z
    );

    this.matrix
      .identity()
      .multiply(translation)
      .multiply(rotationZ)
      .multiply(rotationY)
      .multiply(rotationX)
      .multiply(scale);

    return this;
  }

  // Transform a copy of `point` and return the new Vector3
  transformPoint(point) {
    const result = point.clone();
    result.applyMatrix4(this.matrix);
    return result;
  }

  // Transform every point in an array
  transformPoints(points) {
    return points.map((point) => this.transformPoint(point));
  }
}

export default Transform;
