import {LocationPoint} from '@data/models';

interface KalmanState {
  lat: number;
  lng: number;
  variance: number;
}

const MIN_ACCURACY = 1;

export class KalmanFilter {
  private state: KalmanState | null = null;
  private readonly qMetersPerSecond: number;

  constructor(qMetersPerSecond: number = 3) {
    this.qMetersPerSecond = qMetersPerSecond;
  }

  reset(): void {
    this.state = null;
  }

  filter(location: LocationPoint): LocationPoint {
    const accuracy = Math.max(location.accuracy, MIN_ACCURACY);

    if (!this.state) {
      this.state = {
        lat: location.latitude,
        lng: location.longitude,
        variance: accuracy * accuracy,
      };
      return location;
    }

    const timeDelta = this.state.variance > 0 ?
      Math.sqrt(this.state.variance) / this.qMetersPerSecond : 1;

    const variance = this.state.variance + timeDelta * this.qMetersPerSecond * this.qMetersPerSecond;

    const kalmanGain = variance / (variance + accuracy * accuracy);

    const filteredLat = this.state.lat + kalmanGain * (location.latitude - this.state.lat);
    const filteredLng = this.state.lng + kalmanGain * (location.longitude - this.state.lng);
    const filteredVariance = (1 - kalmanGain) * variance;

    this.state = {
      lat: filteredLat,
      lng: filteredLng,
      variance: filteredVariance,
    };

    return {
      ...location,
      latitude: filteredLat,
      longitude: filteredLng,
      isFiltered: true,
    };
  }

  getState(): KalmanState | null {
    return this.state ? {...this.state} : null;
  }
}

export const filterLocations = (
  locations: LocationPoint[],
  qMetersPerSecond: number = 3,
): LocationPoint[] => {
  const filter = new KalmanFilter(qMetersPerSecond);
  return locations.map(loc => filter.filter(loc));
};

export const isValidLocation = (
  location: LocationPoint,
  maxAccuracy: number = 50,
  minSpeed: number = 0,
  maxSpeed: number = 200,
): boolean => {
  if (location.accuracy > maxAccuracy) {
    return false;
  }

  if (location.speed !== null) {
    const speedKmh = location.speed * 3.6;
    if (speedKmh < minSpeed || speedKmh > maxSpeed) {
      return false;
    }
  }

  if (
    location.latitude < -90 ||
    location.latitude > 90 ||
    location.longitude < -180 ||
    location.longitude > 180
  ) {
    return false;
  }

  return true;
};

export const smoothPath = (
  path: LocationPoint[],
  windowSize: number = 3,
): LocationPoint[] => {
  if (path.length < windowSize) {
    return path;
  }

  const smoothed: LocationPoint[] = [];
  const halfWindow = Math.floor(windowSize / 2);

  for (let i = 0; i < path.length; i++) {
    const start = Math.max(0, i - halfWindow);
    const end = Math.min(path.length - 1, i + halfWindow);
    const window = path.slice(start, end + 1);

    const avgLat = window.reduce((sum, p) => sum + p.latitude, 0) / window.length;
    const avgLng = window.reduce((sum, p) => sum + p.longitude, 0) / window.length;

    smoothed.push({
      ...path[i],
      latitude: avgLat,
      longitude: avgLng,
      isFiltered: true,
    });
  }

  return smoothed;
};
