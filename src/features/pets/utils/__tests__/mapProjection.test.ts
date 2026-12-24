import { describe, expect, it } from '@jest/globals';
import { projectToRadius } from '../mapProjection';

const origin = { lat: 18.5204, lng: 73.8567 };

describe('projectToRadius', () => {
  it('puts the origin at the centre', () => {
    expect(projectToRadius(origin, origin, 10)).toEqual({ x: 0, y: -0 });
  });

  it('puts points north above the centre and east to the right', () => {
    const north = projectToRadius(origin, { lat: origin.lat + 0.02, lng: origin.lng }, 10);
    const east = projectToRadius(origin, { lat: origin.lat, lng: origin.lng + 0.02 }, 10);
    expect(north.y).toBeLessThan(0);
    expect(east.x).toBeGreaterThan(0);
  });

  it('pulls points beyond the radius onto the edge', () => {
    const far = projectToRadius(origin, { lat: origin.lat + 1, lng: origin.lng + 1 }, 5);
    expect(Math.hypot(far.x, far.y)).toBeCloseTo(1, 5);
  });
});
