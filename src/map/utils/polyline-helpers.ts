import {LocationPoint} from '@data/models';

export interface PolylineCoordinate {
  latitude: number;
  longitude: number;
}

export const pathToPolylineCoordinates = (
  path: LocationPoint[],
): PolylineCoordinate[] => {
  return path.map(point => ({
    latitude: point.latitude,
    longitude: point.longitude,
  }));
};

export const simplifyPath = (
  path: LocationPoint[],
  tolerance: number = 0.00001,
): LocationPoint[] => {
  if (path.length <= 2) {
    return path;
  }

  const sqTolerance = tolerance * tolerance;

  const getSqDist = (p1: LocationPoint, p2: LocationPoint): number => {
    const dx = p1.latitude - p2.latitude;
    const dy = p1.longitude - p2.longitude;
    return dx * dx + dy * dy;
  };

  const getSqSegDist = (
    p: LocationPoint,
    p1: LocationPoint,
    p2: LocationPoint,
  ): number => {
    let x = p1.latitude;
    let y = p1.longitude;
    let dx = p2.latitude - x;
    let dy = p2.longitude - y;

    if (dx !== 0 || dy !== 0) {
      const t =
        ((p.latitude - x) * dx + (p.longitude - y) * dy) / (dx * dx + dy * dy);

      if (t > 1) {
        x = p2.latitude;
        y = p2.longitude;
      } else if (t > 0) {
        x += dx * t;
        y += dy * t;
      }
    }

    dx = p.latitude - x;
    dy = p.longitude - y;

    return dx * dx + dy * dy;
  };

  const simplifyDPStep = (
    points: LocationPoint[],
    first: number,
    last: number,
    simplified: LocationPoint[],
  ): void => {
    let maxSqDist = sqTolerance;
    let index = 0;

    for (let i = first + 1; i < last; i++) {
      const sqDist = getSqSegDist(points[i], points[first], points[last]);

      if (sqDist > maxSqDist) {
        index = i;
        maxSqDist = sqDist;
      }
    }

    if (maxSqDist > sqTolerance) {
      if (index - first > 1) {
        simplifyDPStep(points, first, index, simplified);
      }
      simplified.push(points[index]);
      if (last - index > 1) {
        simplifyDPStep(points, index, last, simplified);
      }
    }
  };

  const last = path.length - 1;
  const simplified: LocationPoint[] = [path[0]];
  simplifyDPStep(path, 0, last, simplified);
  simplified.push(path[last]);

  return simplified;
};

export const interpolatePoints = (
  start: PolylineCoordinate,
  end: PolylineCoordinate,
  numPoints: number,
): PolylineCoordinate[] => {
  const points: PolylineCoordinate[] = [];

  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    points.push({
      latitude: start.latitude + (end.latitude - start.latitude) * t,
      longitude: start.longitude + (end.longitude - start.longitude) * t,
    });
  }

  return points;
};

export const smoothPolyline = (
  coordinates: PolylineCoordinate[],
  smoothness: number = 0.2,
): PolylineCoordinate[] => {
  if (coordinates.length < 3) {
    return coordinates;
  }

  const smoothed: PolylineCoordinate[] = [coordinates[0]];

  for (let i = 1; i < coordinates.length - 1; i++) {
    const prev = coordinates[i - 1];
    const curr = coordinates[i];
    const next = coordinates[i + 1];

    smoothed.push({
      latitude:
        curr.latitude * (1 - smoothness) +
        ((prev.latitude + next.latitude) / 2) * smoothness,
      longitude:
        curr.longitude * (1 - smoothness) +
        ((prev.longitude + next.longitude) / 2) * smoothness,
    });
  }

  smoothed.push(coordinates[coordinates.length - 1]);

  return smoothed;
};

export const calculatePathBounds = (
  path: PolylineCoordinate[],
): {
  north: number;
  south: number;
  east: number;
  west: number;
  center: PolylineCoordinate;
} | null => {
  if (path.length === 0) {
    return null;
  }

  let north = -90;
  let south = 90;
  let east = -180;
  let west = 180;

  path.forEach(point => {
    if (point.latitude > north) north = point.latitude;
    if (point.latitude < south) south = point.latitude;
    if (point.longitude > east) east = point.longitude;
    if (point.longitude < west) west = point.longitude;
  });

  return {
    north,
    south,
    east,
    west,
    center: {
      latitude: (north + south) / 2,
      longitude: (east + west) / 2,
    },
  };
};

export const getPathSegment = (
  path: LocationPoint[],
  startIndex: number,
  endIndex: number,
): LocationPoint[] => {
  return path.slice(
    Math.max(0, startIndex),
    Math.min(path.length, endIndex + 1),
  );
};

export const splitPathByTime = (
  path: LocationPoint[],
  maxGapMs: number = 60000,
): LocationPoint[][] => {
  if (path.length === 0) {
    return [];
  }

  const segments: LocationPoint[][] = [];
  let currentSegment: LocationPoint[] = [path[0]];

  for (let i = 1; i < path.length; i++) {
    const timeDiff = path[i].timestamp - path[i - 1].timestamp;

    if (timeDiff > maxGapMs) {
      segments.push(currentSegment);
      currentSegment = [path[i]];
    } else {
      currentSegment.push(path[i]);
    }
  }

  if (currentSegment.length > 0) {
    segments.push(currentSegment);
  }

  return segments;
};
