export const isValidLatitude = (lat: number): boolean => {
  return typeof lat === 'number' && lat >= -90 && lat <= 90;
};

export const isValidLongitude = (lng: number): boolean => {
  return typeof lng === 'number' && lng >= -180 && lng <= 180;
};

export const isValidCoordinate = (lat: number, lng: number): boolean => {
  return isValidLatitude(lat) && isValidLongitude(lng);
};

export const isValidSpeed = (speed: number | null, maxSpeed = 200): boolean => {
  if (speed === null) {
    return true;
  }
  const speedKmh = speed * 3.6;
  return speedKmh >= 0 && speedKmh <= maxSpeed;
};

export const isValidAccuracy = (accuracy: number, maxAccuracy = 100): boolean => {
  return accuracy >= 0 && accuracy <= maxAccuracy;
};

export const isValidTimestamp = (timestamp: number): boolean => {
  return (
    typeof timestamp === 'number' &&
    timestamp > 0 &&
    timestamp <= Date.now() + 60000
  );
};

export const isValidRideName = (name: string): boolean => {
  return typeof name === 'string' && name.trim().length >= 1 && name.length <= 100;
};

export const isValidWaypointName = (name: string): boolean => {
  return typeof name === 'string' && name.trim().length >= 1 && name.length <= 50;
};

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidUUID = (uuid: string): boolean => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

export const sanitizeString = (str: string): string => {
  return str.trim().replace(/[<>]/g, '');
};

export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};
