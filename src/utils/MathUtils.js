// src/utils/MathUtils.js
/**
 * Small, dependency-free math helpers shared by the core classes and the
 * canvas visualizer. Angles are radians unless the name ends in `Deg`.
 */
const MathUtils = {
  degToRad(degrees) {
    return (degrees * Math.PI) / 180;
  },

  radToDeg(radians) {
    return (radians * 180) / Math.PI;
  },

  clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  },

  lerp(a, b, t) {
    return a + (b - a) * t;
  },

  mapRange(value, inMin, inMax, outMin, outMax) {
    if (inMax === inMin) return outMin;
    const t = (value - inMin) / (inMax - inMin);
    return outMin + (outMax - outMin) * t;
  },

  approxEqual(a, b, epsilon = 1e-4) {
    return Math.abs(a - b) <= epsilon;
  },

  distance(x1, y1, z1, x2, y2, z2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dz = z2 - z1;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  },

  // Hermite smooth step for t in [0, 1]
  smoothStep(t) {
    const x = MathUtils.clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  },

  /**
   * Perspective projection of a 3D point to view space (origin at the screen
   * centre, y up). Returns the projected coordinates and the scale factor so
   * callers can size points and labels by depth.
   */
  project3DTo2D(x, y, z, fov = 500, viewDistance = 5) {
    const depth = viewDistance + z;
    const scale = depth > 0.1 ? fov / depth : fov / 0.1;
    return {
      x: x * scale,
      y: y * scale,
      scale,
    };
  },
};

export default MathUtils;
