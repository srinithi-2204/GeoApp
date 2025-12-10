export interface HeadingBeamOptions {
  heading: number;
  beamAngle?: number;
  beamLength?: number;
  beamColor?: string;
  beamOpacity?: number;
}

export interface HeadingBeamCoordinates {
  center: {latitude: number; longitude: number};
  leftPoint: {latitude: number; longitude: number};
  rightPoint: {latitude: number; longitude: number};
}

const EARTH_RADIUS = 6371000;

const degreesToRadians = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};

const radiansToDegrees = (radians: number): number => {
  return radians * (180 / Math.PI);
};

export const calculateDestinationPoint = (
  startLat: number,
  startLng: number,
  bearing: number,
  distance: number,
): {latitude: number; longitude: number} => {
  const lat1 = degreesToRadians(startLat);
  const lng1 = degreesToRadians(startLng);
  const bearingRad = degreesToRadians(bearing);
  const angularDistance = distance / EARTH_RADIUS;

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(angularDistance) +
      Math.cos(lat1) * Math.sin(angularDistance) * Math.cos(bearingRad),
  );

  const lng2 =
    lng1 +
    Math.atan2(
      Math.sin(bearingRad) * Math.sin(angularDistance) * Math.cos(lat1),
      Math.cos(angularDistance) - Math.sin(lat1) * Math.sin(lat2),
    );

  return {
    latitude: radiansToDegrees(lat2),
    longitude: radiansToDegrees(lng2),
  };
};

export const calculateHeadingBeam = (
  centerLat: number,
  centerLng: number,
  options: HeadingBeamOptions,
): HeadingBeamCoordinates => {
  const {heading, beamAngle = 60, beamLength = 50} = options;

  const halfAngle = beamAngle / 2;
  const leftBearing = (heading - halfAngle + 360) % 360;
  const rightBearing = (heading + halfAngle) % 360;

  const leftPoint = calculateDestinationPoint(
    centerLat,
    centerLng,
    leftBearing,
    beamLength,
  );

  const rightPoint = calculateDestinationPoint(
    centerLat,
    centerLng,
    rightBearing,
    beamLength,
  );

  return {
    center: {latitude: centerLat, longitude: centerLng},
    leftPoint,
    rightPoint,
  };
};

export const generateBeamPolygonCoordinates = (
  centerLat: number,
  centerLng: number,
  options: HeadingBeamOptions,
  segments: number = 10,
): Array<{latitude: number; longitude: number}> => {
  const {heading, beamAngle = 60, beamLength = 50} = options;

  const coordinates: Array<{latitude: number; longitude: number}> = [];

  coordinates.push({latitude: centerLat, longitude: centerLng});

  const halfAngle = beamAngle / 2;
  const startAngle = heading - halfAngle;
  const angleStep = beamAngle / segments;

  for (let i = 0; i <= segments; i++) {
    const currentAngle = (startAngle + i * angleStep + 360) % 360;
    const point = calculateDestinationPoint(
      centerLat,
      centerLng,
      currentAngle,
      beamLength,
    );
    coordinates.push(point);
  }

  coordinates.push({latitude: centerLat, longitude: centerLng});

  return coordinates;
};

export const normalizeHeading = (heading: number): number => {
  return ((heading % 360) + 360) % 360;
};

export const headingDifference = (heading1: number, heading2: number): number => {
  const diff = heading2 - heading1;
  return ((diff + 180) % 360) - 180;
};
