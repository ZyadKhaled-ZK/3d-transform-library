// src/visualizer/Canvas3D.js
import Vector3 from '../core/Vector3.js';
import MathUtils from '../utils/MathUtils.js';

/**
 * Dependency-free wireframe renderer on a 2D canvas.
 *
 * Sizes are given in CSS pixels; the backing store is multiplied by the
 * device pixel ratio so lines stay sharp on high-density screens.
 */
class Canvas3D {
  constructor(canvasId, width = 800, height = 600) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.fov = 500;
    this.viewDistance = 5;
    this.axisColors = {
      x: '#ff6b6b',
      y: '#4ecdc4',
      z: '#45b7d1',
    };
    this.colors = {
      background: '#101a2c',
      grid: '#1c2c48',
      axisLabel: '#9fb3d1',
    };
    this.setSize(width, height);
  }

  // Resize the logical viewport and its backing store
  setSize(width, height) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Fill the viewport with the background colour
  clear() {
    this.ctx.fillStyle = this.colors.background;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  // Project a 3D point to 2D canvas coordinates (origin at the centre, y down)
  project(point) {
    const projected = MathUtils.project3DTo2D(
      point.x,
      point.y,
      point.z,
      this.fov,
      this.viewDistance
    );

    return {
      x: projected.x + this.width / 2,
      y: -projected.y + this.height / 2,
      scale: projected.scale,
    };
  }

  // Draw a point
  drawPoint(point, color = '#ffffff', size = 5) {
    const p = this.project(point);
    if (p.scale <= 0) return;

    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.arc(p.x, p.y, Math.max(1, size * (p.scale / 100)), 0, Math.PI * 2);
    this.ctx.fill();
  }

  // Draw a line
  drawLine(start, end, color = '#ffffff', width = 2, dash = []) {
    const p1 = this.project(start);
    const p2 = this.project(end);

    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = width;
    this.ctx.setLineDash(dash);
    this.ctx.beginPath();
    this.ctx.moveTo(p1.x, p1.y);
    this.ctx.lineTo(p2.x, p2.y);
    this.ctx.stroke();
    if (dash.length > 0) this.ctx.setLineDash([]);
  }

  // Draw multiple connected points (path)
  drawPath(points, color = '#ffffff', width = 2, closed = false, dash = []) {
    if (points.length < 2) return;

    const projected = points.map((p) => this.project(p));

    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = width;
    this.ctx.setLineDash(dash);
    this.ctx.beginPath();
    this.ctx.moveTo(projected[0].x, projected[0].y);

    for (let i = 1; i < projected.length; i++) {
      this.ctx.lineTo(projected[i].x, projected[i].y);
    }

    if (closed) {
      this.ctx.closePath();
    }
    this.ctx.stroke();
    if (dash.length > 0) this.ctx.setLineDash([]);
  }

  // Draw coordinate axes
  drawAxes(length = 2) {
    const origin = new Vector3(0, 0, 0);

    this.drawLine(origin, new Vector3(length, 0, 0), this.axisColors.x, 3);
    this.drawLine(origin, new Vector3(0, length, 0), this.axisColors.y, 3);
    this.drawLine(origin, new Vector3(0, 0, length), this.axisColors.z, 3);

    this.drawAxisLabel(new Vector3(length + 0.25, 0, 0), 'X', this.axisColors.x);
    this.drawAxisLabel(new Vector3(0, length + 0.25, 0), 'Y', this.axisColors.y);
    this.drawAxisLabel(new Vector3(0, 0, length + 0.25), 'Z', this.axisColors.z);
  }

  // Draw an axis label next to a 3D point
  drawAxisLabel(point, text, color) {
    const p = this.project(point);
    this.ctx.fillStyle = color;
    this.ctx.font = 'bold 15px "Cascadia Mono", Consolas, monospace';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(text, p.x, p.y);
    this.ctx.textAlign = 'start';
    this.ctx.textBaseline = 'alphabetic';
  }

  // Draw a 3D grid on the z = 0 plane
  drawGrid(size = 4, divisions = 8) {
    const step = size / divisions;
    const half = size / 2;

    for (let i = 0; i <= divisions; i++) {
      const y = -half + i * step;
      this.drawLine(
        new Vector3(-half, y, 0),
        new Vector3(half, y, 0),
        this.colors.grid,
        1
      );
    }

    for (let i = 0; i <= divisions; i++) {
      const x = -half + i * step;
      this.drawLine(
        new Vector3(x, -half, 0),
        new Vector3(x, half, 0),
        this.colors.grid,
        1
      );
    }
  }

  // Draw a cube wireframe from 8 corner points
  drawCube(points, color = '#ffcc33', width = 2.5, dash = []) {
    this.drawPath([points[0], points[1], points[2], points[3]], color, width, true, dash);

    this.drawPath([points[4], points[5], points[6], points[7]], color, width, true, dash);

    this.drawLine(points[0], points[4], color, width, dash);
    this.drawLine(points[1], points[5], color, width, dash);
    this.drawLine(points[2], points[6], color, width, dash);
    this.drawLine(points[3], points[7], color, width, dash);

    if (dash.length === 0) {
      for (const point of points) {
        this.drawPoint(point, '#ffffff', 5);
      }
    }
  }

  // Draw text on the canvas at CSS pixel coordinates
  drawText(text, x, y, color = '#ffffff', size = 14) {
    this.ctx.fillStyle = color;
    this.ctx.font = `${size}px "Cascadia Mono", Consolas, monospace`;
    this.ctx.fillText(text, x, y);
  }

  // Default cube corners centred on the origin
  static createCubeVertices(size = 1) {
    const s = size / 2;
    return [
      new Vector3(-s, -s, -s),
      new Vector3(s, -s, -s),
      new Vector3(s, s, -s),
      new Vector3(-s, s, -s),
      new Vector3(-s, -s, s),
      new Vector3(s, -s, s),
      new Vector3(s, s, s),
      new Vector3(-s, s, s),
    ];
  }
}

export default Canvas3D;
