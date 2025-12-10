import {LocationPoint, Waypoint, createWaypoint} from '@data/models';
import {calculateDistance, haversineDistance} from '@utils/distance';

export interface RouteInfo {
  totalDistance: number;
  remainingDistance: number;
  nextWaypoint: Waypoint | null;
  distanceToNextWaypoint: number;
  visitedWaypoints: number;
  totalWaypoints: number;
  progress: number;
}

class RouteService {
  private static instance: RouteService;
  private plannedRoute: LocationPoint[] = [];
  private waypoints: Waypoint[] = [];
  private waypointReachedListeners: Set<(waypoint: Waypoint) => void> = new Set();
  private waypointProximityThreshold = 50;

  private constructor() {}

  static getInstance(): RouteService {
    if (!RouteService.instance) {
      RouteService.instance = new RouteService();
    }
    return RouteService.instance;
  }

  setPlannedRoute(coordinates: Array<{latitude: number; longitude: number}>): void {
    this.plannedRoute = coordinates.map((coord, index) => ({
      id: `route-point-${index}`,
      latitude: coord.latitude,
      longitude: coord.longitude,
      altitude: null,
      accuracy: 0,
      speed: null,
      heading: null,
      timestamp: Date.now(),
      isFiltered: false,
    }));
  }

  setWaypoints(waypoints: Waypoint[]): void {
    this.waypoints = waypoints.sort((a, b) => a.order - b.order);
  }

  addWaypoint(
    name: string,
    latitude: number,
    longitude: number,
    type: Waypoint['type'] = 'checkpoint',
  ): Waypoint {
    const id = `waypoint-${Date.now()}`;
    const order = this.waypoints.length;
    const waypoint = createWaypoint(id, name, latitude, longitude, type, order);
    this.waypoints.push(waypoint);
    return waypoint;
  }

  removeWaypoint(id: string): void {
    this.waypoints = this.waypoints.filter(wp => wp.id !== id);
    this.reorderWaypoints();
  }

  private reorderWaypoints(): void {
    this.waypoints.forEach((wp, index) => {
      wp.order = index;
    });
  }

  checkWaypointProximity(currentLocation: LocationPoint): Waypoint | null {
    for (const waypoint of this.waypoints) {
      if (waypoint.isVisited) {
        continue;
      }

      const distance = haversineDistance(
        currentLocation.latitude,
        currentLocation.longitude,
        waypoint.latitude,
        waypoint.longitude,
      );

      const threshold = waypoint.radius || this.waypointProximityThreshold;

      if (distance <= threshold) {
        this.markWaypointVisited(waypoint.id);
        return waypoint;
      }
    }

    return null;
  }

  markWaypointVisited(waypointId: string): Waypoint | null {
    const waypoint = this.waypoints.find(wp => wp.id === waypointId);
    if (!waypoint) {
      return null;
    }

    waypoint.isVisited = true;
    waypoint.visitedAt = Date.now();

    this.waypointReachedListeners.forEach(listener => {
      try {
        listener(waypoint);
      } catch (error) {
        console.error('[RouteService] Waypoint reached listener error:', error);
      }
    });

    return waypoint;
  }

  getRouteInfo(currentLocation: LocationPoint | null): RouteInfo {
    const totalDistance = calculateDistance(this.plannedRoute);
    const visitedWaypoints = this.waypoints.filter(wp => wp.isVisited).length;
    const totalWaypoints = this.waypoints.length;

    const nextWaypoint = this.getNextWaypoint();
    let distanceToNextWaypoint = 0;

    if (currentLocation && nextWaypoint) {
      distanceToNextWaypoint = haversineDistance(
        currentLocation.latitude,
        currentLocation.longitude,
        nextWaypoint.latitude,
        nextWaypoint.longitude,
      );
    }

    let remainingDistance = 0;
    if (currentLocation && nextWaypoint) {
      remainingDistance = this.calculateRemainingDistance(currentLocation);
    }

    const progress = totalWaypoints > 0 ? visitedWaypoints / totalWaypoints : 0;

    return {
      totalDistance,
      remainingDistance,
      nextWaypoint,
      distanceToNextWaypoint,
      visitedWaypoints,
      totalWaypoints,
      progress,
    };
  }

  private calculateRemainingDistance(currentLocation: LocationPoint): number {
    const unvisitedWaypoints = this.waypoints.filter(wp => !wp.isVisited);
    if (unvisitedWaypoints.length === 0) {
      return 0;
    }

    let distance = haversineDistance(
      currentLocation.latitude,
      currentLocation.longitude,
      unvisitedWaypoints[0].latitude,
      unvisitedWaypoints[0].longitude,
    );

    for (let i = 1; i < unvisitedWaypoints.length; i++) {
      distance += haversineDistance(
        unvisitedWaypoints[i - 1].latitude,
        unvisitedWaypoints[i - 1].longitude,
        unvisitedWaypoints[i].latitude,
        unvisitedWaypoints[i].longitude,
      );
    }

    return distance;
  }

  getNextWaypoint(): Waypoint | null {
    return this.waypoints.find(wp => !wp.isVisited) || null;
  }

  getAllWaypoints(): Waypoint[] {
    return [...this.waypoints];
  }

  getVisitedWaypoints(): Waypoint[] {
    return this.waypoints.filter(wp => wp.isVisited);
  }

  getPlannedRoute(): LocationPoint[] {
    return [...this.plannedRoute];
  }

  onWaypointReached(listener: (waypoint: Waypoint) => void): () => void {
    this.waypointReachedListeners.add(listener);
    return () => this.waypointReachedListeners.delete(listener);
  }

  setWaypointProximityThreshold(meters: number): void {
    this.waypointProximityThreshold = meters;
  }

  reset(): void {
    this.plannedRoute = [];
    this.waypoints = [];
  }

  resetWaypointsVisited(): void {
    this.waypoints.forEach(wp => {
      wp.isVisited = false;
      wp.visitedAt = undefined;
    });
  }
}

export default RouteService.getInstance();
