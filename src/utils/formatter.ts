export const formatSpeed = (
  metersPerSecond: number,
  unit: 'metric' | 'imperial' = 'metric',
): string => {
  if (unit === 'imperial') {
    const mph = metersPerSecond * 2.237;
    return `${mph.toFixed(1)} mph`;
  }
  const kmh = metersPerSecond * 3.6;
  return `${kmh.toFixed(1)} km/h`;
};

export const formatAltitude = (
  meters: number,
  unit: 'metric' | 'imperial' = 'metric',
): string => {
  if (unit === 'imperial') {
    const feet = meters * 3.28084;
    return `${Math.round(feet)} ft`;
  }
  return `${Math.round(meters)} m`;
};

export const formatAccuracy = (meters: number): string => {
  if (meters < 1) {
    return '< 1 m';
  }
  return `± ${Math.round(meters)} m`;
};

export const formatHeading = (degrees: number): string => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(degrees / 45) % 8;
  return `${Math.round(degrees)}° ${directions[index]}`;
};

export const formatPercentage = (value: number, decimals = 0): string => {
  return `${(value * 100).toFixed(decimals)}%`;
};

export const formatNumber = (
  value: number,
  options?: Intl.NumberFormatOptions,
): string => {
  return new Intl.NumberFormat('en-US', options).format(value);
};

export const formatCompactNumber = (value: number): string => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toString();
};

export const formatCoordinate = (
  value: number,
  type: 'latitude' | 'longitude',
): string => {
  const direction =
    type === 'latitude' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';
  return `${Math.abs(value).toFixed(6)}° ${direction}`;
};

export const formatBatteryLevel = (level: number): string => {
  return `${Math.round(level * 100)}%`;
};

export const truncateString = (
  str: string,
  maxLength: number,
  suffix = '...',
): string => {
  if (str.length <= maxLength) {
    return str;
  }
  return str.slice(0, maxLength - suffix.length) + suffix;
};

export const capitalizeFirst = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const formatInitials = (name: string): string => {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};
