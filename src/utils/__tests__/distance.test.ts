import { distanceBetweenKm } from '../distance';

describe('distanceBetweenKm', () => {
  it('measures the straight line between two points', () => {
    const pune = { lat: 18.5204, lng: 73.8567 };
    const mumbai = { lat: 19.076, lng: 72.8777 };
    expect(distanceBetweenKm(pune, mumbai)).toBeCloseTo(120.2, 0);
    expect(distanceBetweenKm(pune, pune)).toBe(0);
  });

  it('is unknown without coordinates', () => {
    expect(distanceBetweenKm(undefined, { lat: 1, lng: 1 })).toBeUndefined();
    expect(distanceBetweenKm({ lat: 1, lng: 1 }, {})).toBeUndefined();
  });
});
