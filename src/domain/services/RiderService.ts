import {Rider, LocationPoint, createRider, updateRiderLocation} from '@data/models';

export interface RiderUpdate {
  riderId: string;
  location: LocationPoint;
  status?: Rider['status'];
}

class RiderService {
  private static instance: RiderService;
  private riders: Map<string, Rider> = new Map();
  private updateListeners: Set<(riders: Rider[]) => void> = new Set();
  private staleThreshold = 60000;

  private constructor() {}

  static getInstance(): RiderService {
    if (!RiderService.instance) {
      RiderService.instance = new RiderService();
    }
    return RiderService.instance;
  }

  addRider(
    id: string,
    name: string,
    role: Rider['role'] = 'member',
    avatarUrl?: string,
  ): Rider {
    const rider = createRider(id, name, role, avatarUrl);
    this.riders.set(id, rider);
    this.notifyListeners();
    return rider;
  }

  removeRider(id: string): void {
    this.riders.delete(id);
    this.notifyListeners();
  }

  updateRiderLocation(riderId: string, location: LocationPoint): Rider | null {
    const rider = this.riders.get(riderId);
    if (!rider) {
      return null;
    }

    const updatedRider = updateRiderLocation(rider, location);
    this.riders.set(riderId, updatedRider);
    this.notifyListeners();

    return updatedRider;
  }

  updateRiderStatus(riderId: string, status: Rider['status']): Rider | null {
    const rider = this.riders.get(riderId);
    if (!rider) {
      return null;
    }

    const updatedRider = {...rider, status, lastSeenAt: Date.now()};
    this.riders.set(riderId, updatedRider);
    this.notifyListeners();

    return updatedRider;
  }

  batchUpdateRiders(updates: RiderUpdate[]): void {
    for (const update of updates) {
      const rider = this.riders.get(update.riderId);
      if (rider) {
        let updatedRider = updateRiderLocation(rider, update.location);
        if (update.status) {
          updatedRider = {...updatedRider, status: update.status};
        }
        this.riders.set(update.riderId, updatedRider);
      }
    }
    this.notifyListeners();
  }

  getRider(id: string): Rider | null {
    return this.riders.get(id) || null;
  }

  getAllRiders(): Rider[] {
    return Array.from(this.riders.values());
  }

  getActiveRiders(): Rider[] {
    return this.getAllRiders().filter(rider => rider.status === 'active');
  }

  getRidersByStatus(status: Rider['status']): Rider[] {
    return this.getAllRiders().filter(rider => rider.status === status);
  }

  getLeader(): Rider | null {
    return this.getAllRiders().find(rider => rider.role === 'leader') || null;
  }

  checkStaleRiders(): Rider[] {
    const now = Date.now();
    const staleRiders: Rider[] = [];

    this.riders.forEach(rider => {
      if (
        rider.status === 'active' &&
        now - rider.lastSeenAt > this.staleThreshold
      ) {
        const updatedRider = {...rider, status: 'offline' as const};
        this.riders.set(rider.id, updatedRider);
        staleRiders.push(updatedRider);
      }
    });

    if (staleRiders.length > 0) {
      this.notifyListeners();
    }

    return staleRiders;
  }

  clearRiders(): void {
    this.riders.clear();
    this.notifyListeners();
  }

  setRiders(riders: Rider[]): void {
    this.riders.clear();
    riders.forEach(rider => this.riders.set(rider.id, rider));
    this.notifyListeners();
  }

  onRidersUpdate(listener: (riders: Rider[]) => void): () => void {
    this.updateListeners.add(listener);
    return () => this.updateListeners.delete(listener);
  }

  private notifyListeners(): void {
    const riders = this.getAllRiders();
    this.updateListeners.forEach(listener => {
      try {
        listener(riders);
      } catch (error) {
        console.error('[RiderService] Update listener error:', error);
      }
    });
  }

  setStaleThreshold(ms: number): void {
    this.staleThreshold = ms;
  }

  getRiderCount(): number {
    return this.riders.size;
  }

  getActiveRiderCount(): number {
    return this.getActiveRiders().length;
  }
}

export default RiderService.getInstance();
