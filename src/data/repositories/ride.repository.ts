import {LocalDB, STORAGE_KEYS} from '@data/storage';
import {Ride, RideDay, LocationPoint, Waypoint} from '@data/models';

class RideRepository {
  private static instance: RideRepository;

  private constructor() {}

  static getInstance(): RideRepository {
    if (!RideRepository.instance) {
      RideRepository.instance = new RideRepository();
    }
    return RideRepository.instance;
  }

  getCurrentRide(): Ride | null {
    return LocalDB.get<Ride>(STORAGE_KEYS.CURRENT_RIDE);
  }

  setCurrentRide(ride: Ride): void {
    LocalDB.set(STORAGE_KEYS.CURRENT_RIDE, ride);
  }

  clearCurrentRide(): void {
    LocalDB.delete(STORAGE_KEYS.CURRENT_RIDE);
  }

  getAllRides(): Ride[] {
    return LocalDB.get<Ride[]>(STORAGE_KEYS.RIDES_LIST) || [];
  }

  getRideById(id: string): Ride | null {
    const rides = this.getAllRides();
    return rides.find(ride => ride.id === id) || null;
  }

  saveRide(ride: Ride): void {
    const rides = this.getAllRides();
    const existingIndex = rides.findIndex(r => r.id === ride.id);

    if (existingIndex !== -1) {
      rides[existingIndex] = ride;
    } else {
      rides.push(ride);
    }

    LocalDB.set(STORAGE_KEYS.RIDES_LIST, rides);
  }

  deleteRide(id: string): void {
    const rides = this.getAllRides();
    const filtered = rides.filter(ride => ride.id !== id);
    LocalDB.set(STORAGE_KEYS.RIDES_LIST, filtered);
  }

  updateRide(id: string, updates: Partial<Ride>): Ride | null {
    const rides = this.getAllRides();
    const index = rides.findIndex(ride => ride.id === id);

    if (index === -1) {
      return null;
    }

    const updatedRide = {
      ...rides[index],
      ...updates,
      updatedAt: Date.now(),
    };

    rides[index] = updatedRide;
    LocalDB.set(STORAGE_KEYS.RIDES_LIST, rides);

    const currentRide = this.getCurrentRide();
    if (currentRide?.id === id) {
      this.setCurrentRide(updatedRide);
    }

    return updatedRide;
  }

  addDayToRide(rideId: string, day: RideDay): Ride | null {
    const ride = this.getRideById(rideId);
    if (!ride) {
      return null;
    }

    const updatedRide = {
      ...ride,
      days: [...ride.days, day],
      updatedAt: Date.now(),
    };

    this.saveRide(updatedRide);
    return updatedRide;
  }

  updateCurrentDay(
    rideId: string,
    updates: Partial<RideDay>,
  ): Ride | null {
    const ride = this.getRideById(rideId);
    if (!ride) {
      return null;
    }

    const currentDayIndex = ride.currentDayIndex;
    const updatedDays = [...ride.days];
    updatedDays[currentDayIndex] = {
      ...updatedDays[currentDayIndex],
      ...updates,
    };

    const updatedRide = {
      ...ride,
      days: updatedDays,
      updatedAt: Date.now(),
    };

    this.saveRide(updatedRide);
    return updatedRide;
  }

  addLocationToCurrentDay(
    rideId: string,
    location: LocationPoint,
  ): void {
    const ride = this.getRideById(rideId);
    if (!ride) {
      return;
    }

    const currentDay = ride.days[ride.currentDayIndex];
    const updatedPath = [...currentDay.path, location];

    this.updateCurrentDay(rideId, {path: updatedPath});
  }

  markWaypointVisited(
    rideId: string,
    waypointId: string,
  ): Ride | null {
    const ride = this.getRideById(rideId);
    if (!ride) {
      return null;
    }

    const currentDay = ride.days[ride.currentDayIndex];
    const updatedWaypoints = currentDay.waypoints.map(wp =>
      wp.id === waypointId
        ? {...wp, isVisited: true, visitedAt: Date.now()}
        : wp,
    );

    return this.updateCurrentDay(rideId, {waypoints: updatedWaypoints});
  }

  addWaypointToCurrentDay(
    rideId: string,
    waypoint: Waypoint,
  ): Ride | null {
    const ride = this.getRideById(rideId);
    if (!ride) {
      return null;
    }

    const currentDay = ride.days[ride.currentDayIndex];
    const updatedWaypoints = [...currentDay.waypoints, waypoint];

    return this.updateCurrentDay(rideId, {waypoints: updatedWaypoints});
  }

  calculateTotals(rideId: string): Ride | null {
    const ride = this.getRideById(rideId);
    if (!ride) {
      return null;
    }

    let totalDistance = 0;
    let totalDuration = 0;

    for (const day of ride.days) {
      totalDistance += day.distance;
      totalDuration += day.duration;
    }

    return this.updateRide(rideId, {
      totalDistance,
      totalDuration,
    });
  }

  getCompletedRides(): Ride[] {
    return this.getAllRides().filter(ride => ride.status === 'completed');
  }

  getActiveRide(): Ride | null {
    return this.getAllRides().find(
      ride => ride.status === 'active' || ride.status === 'paused',
    ) || null;
  }
}

export default RideRepository.getInstance();
