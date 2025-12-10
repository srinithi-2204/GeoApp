import LocalDB, {STORAGE_KEYS} from './local-db';
import {LocationPoint} from '@data/models';

export interface QueuedItem<T = unknown> {
  id: string;
  type: QueueItemType;
  data: T;
  timestamp: number;
  retryCount: number;
  maxRetries: number;
}

export type QueueItemType =
  | 'location_batch'
  | 'ride_update'
  | 'sos_alert'
  | 'waypoint_visit';

export interface LocationBatchPayload {
  rideId: string;
  riderId: string;
  locations: LocationPoint[];
}

export interface RideUpdatePayload {
  rideId: string;
  status: string;
  timestamp: number;
}

export interface SOSAlertPayload {
  rideId: string;
  riderId: string;
  location: LocationPoint;
  message?: string;
}

export interface WaypointVisitPayload {
  rideId: string;
  waypointId: string;
  visitedAt: number;
}

class OfflineQueue {
  private static instance: OfflineQueue;
  private processingQueue = false;
  private maxQueueSize = 1000;

  private constructor() {}

  static getInstance(): OfflineQueue {
    if (!OfflineQueue.instance) {
      OfflineQueue.instance = new OfflineQueue();
    }
    return OfflineQueue.instance;
  }

  private getQueue(): QueuedItem[] {
    return LocalDB.get<QueuedItem[]>(STORAGE_KEYS.OFFLINE_QUEUE) || [];
  }

  private setQueue(queue: QueuedItem[]): void {
    LocalDB.set(STORAGE_KEYS.OFFLINE_QUEUE, queue);
  }

  enqueue<T>(type: QueueItemType, data: T, maxRetries = 3): string {
    const queue = this.getQueue();

    if (queue.length >= this.maxQueueSize) {
      const oldestNonSOS = queue.findIndex(item => item.type !== 'sos_alert');
      if (oldestNonSOS !== -1) {
        queue.splice(oldestNonSOS, 1);
      }
    }

    const item: QueuedItem<T> = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      data,
      timestamp: Date.now(),
      retryCount: 0,
      maxRetries,
    };

    queue.push(item as QueuedItem);
    this.setQueue(queue);

    return item.id;
  }

  dequeue(id: string): void {
    const queue = this.getQueue();
    const filtered = queue.filter(item => item.id !== id);
    this.setQueue(filtered);
  }

  incrementRetry(id: string): boolean {
    const queue = this.getQueue();
    const item = queue.find(i => i.id === id);

    if (!item) {
      return false;
    }

    item.retryCount += 1;

    if (item.retryCount >= item.maxRetries) {
      this.dequeue(id);
      return false;
    }

    this.setQueue(queue);
    return true;
  }

  getNext(): QueuedItem | null {
    const queue = this.getQueue();

    const sosItems = queue.filter(item => item.type === 'sos_alert');
    if (sosItems.length > 0) {
      return sosItems[0];
    }

    return queue[0] || null;
  }

  getAll(): QueuedItem[] {
    return this.getQueue();
  }

  getByType(type: QueueItemType): QueuedItem[] {
    return this.getQueue().filter(item => item.type === type);
  }

  clear(): void {
    this.setQueue([]);
  }

  size(): number {
    return this.getQueue().length;
  }

  isEmpty(): boolean {
    return this.size() === 0;
  }

  async processQueue(
    processor: (item: QueuedItem) => Promise<boolean>,
  ): Promise<void> {
    if (this.processingQueue) {
      return;
    }

    this.processingQueue = true;

    try {
      while (!this.isEmpty()) {
        const item = this.getNext();
        if (!item) {
          break;
        }

        try {
          const success = await processor(item);
          if (success) {
            this.dequeue(item.id);
          } else {
            const shouldRetry = this.incrementRetry(item.id);
            if (!shouldRetry) {
              console.log(`[OfflineQueue] Item ${item.id} exceeded max retries`);
            }
            break;
          }
        } catch (error) {
          console.error('[OfflineQueue] Processing error:', error);
          this.incrementRetry(item.id);
          break;
        }
      }
    } finally {
      this.processingQueue = false;
    }
  }

  enqueueLocationBatch(payload: LocationBatchPayload): string {
    return this.enqueue('location_batch', payload);
  }

  enqueueRideUpdate(payload: RideUpdatePayload): string {
    return this.enqueue('ride_update', payload);
  }

  enqueueSOSAlert(payload: SOSAlertPayload): string {
    return this.enqueue('sos_alert', payload, 10);
  }

  enqueueWaypointVisit(payload: WaypointVisitPayload): string {
    return this.enqueue('waypoint_visit', payload);
  }
}

export default OfflineQueue.getInstance();
