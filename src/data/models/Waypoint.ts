export type WaypointType =
  | 'start'
  | 'end'
  | 'checkpoint'
  | 'fuel'
  | 'rest'
  | 'scenic'
  | 'danger'
  | 'custom';

export interface Waypoint {
  id: string;
  name: string;
  description?: string;
  type: WaypointType;
  latitude: number;
  longitude: number;
  order: number;
  isVisited: boolean;
  visitedAt?: number;
  radius: number;
  imageUrl?: string;
  metadata?: Record<string, unknown>;
}

export const createWaypoint = (
  id: string,
  name: string,
  latitude: number,
  longitude: number,
  type: WaypointType = 'checkpoint',
  order: number = 0,
): Waypoint => ({
  id,
  name,
  type,
  latitude,
  longitude,
  order,
  isVisited: false,
  radius: 50,
});

export const WAYPOINT_ICONS: Record<WaypointType, string> = {
  start: 'flag-checkered',
  end: 'flag',
  checkpoint: 'map-marker',
  fuel: 'gas-pump',
  rest: 'coffee',
  scenic: 'camera',
  danger: 'exclamation-triangle',
  custom: 'map-pin',
};

export const WAYPOINT_COLORS: Record<WaypointType, string> = {
  start: '#4CAF50',
  end: '#F44336',
  checkpoint: '#2196F3',
  fuel: '#FF9800',
  rest: '#9C27B0',
  scenic: '#00BCD4',
  danger: '#FF5722',
  custom: '#607D8B',
};
