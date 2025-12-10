import {LocationPoint} from '@data/models';

const EARTH_RADIUS = 6371000;

const degreesToRadians = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

export const haversineDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number => {
  const phi1 = degreesToRadians(lat1);
  const phi2 = degreesToRadians(lat2);
  const deltaPhi = degreesToRadians(lat2 - lat1);
  const deltaLambda = degreesToRadians(lon2 - lon1);

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) *
      Math.cos(phi2) *
      Math.sin(deltaLambda / 2) *
      Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS * c;
};

export const calculateDistance = (path: LocationPoint[]): number => {
  if (path.length < 2) {
    return 0;
  }

  let totalDistance = 0;

  for (let i = 1; i < path.length; i++) {
    const prev = path[i - 1];
    const curr = path[i];
    totalDistance += haversineDistance(
      prev.latitude,
      prev.longitude,
      curr.latitude,
      curr.longitude,
    );
  }

  return totalDistance;
};

export const calculateBearing = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number => {
  const phi1 = degreesToRadians(lat1);
  const phi2 = degreesToRadians(lat2);
  const deltaLambda = degreesToRadians(lon2 - lon1);

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  const bearing = (Math.atan2(y, x) * 180) / Math.PI;
  return (bearing + 360) % 360;
};

export const metersToKilometers = (meters: number): number => {
  return meters / 1000;
};

export const metersToMiles = (meters: number): number => {
  return meters / 1609.344;
};

export const formatDistance = (
  meters: number,
  unit: 'metric' | 'imperial' = 'metric',
): string => {
  if (unit === 'imperial') {
    const miles = metersToMiles(meters);
    if (miles < 0.1) {
      return `${Math.round(meters * 3.28084)} ft`;
    }
    return `${miles.toFixed(2)} mi`;
  }

  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${metersToKilometers(meters).toFixed(2)} km`;
};

export const isWithinRadius = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  radiusMeters: number,
): boolean => {
  return haversineDistance(lat1, lon1, lat2, lon2) <= radiusMeters;
};

export const getMidpoint = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): {latitude: number; longitude: number} => {
  const phi1 = degreesToRadians(lat1);
  const lambda1 = degreesToRadians(lon1);
  const phi2 = degreesToRadians(lat2);
  const lambda2 = degreesToRadians(lon2);

  const bx = Math.cos(phi2) * Math.cos(lambda2 - lambda1);
  const by = Math.cos(phi2) * Math.sin(lambda2 - lambda1);

  const phi3 = Math.atan2(
    Math.sin(phi1) + Math.sin(phi2),
    Math.sqrt((Math.cos(phi1) + bx) * (Math.cos(phi1) + bx) + by * by),
  );
  const lambda3 = lambda1 + Math.atan2(by, Math.cos(phi1) + bx);

  return {
    latitude: (phi3 * 180) / Math.PI,
    longitude: (lambda3 * 180) / Math.PI,
  };
};
