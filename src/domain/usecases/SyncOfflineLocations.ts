import {OfflineQueue, QueuedItem, LocationBatchPayload, RideUpdatePayload, SOSAlertPayload} from '@data/storage';
import {ENV} from '@config/env';

export interface SyncResult {
  success: boolean;
  syncedCount: number;
  failedCount: number;
  remainingCount: number;
  error?: string;
}

const sendToServer = async (
  endpoint: string,
  data: unknown,
): Promise<boolean> => {
  try {
    const response = await fetch(`${ENV.API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    return response.ok;
  } catch (error) {
    console.error('[SyncOfflineLocations] Network error:', error);
    return false;
  }
};

const processItem = async (item: QueuedItem): Promise<boolean> => {
  switch (item.type) {
    case 'location_batch': {
      const payload = item.data as LocationBatchPayload;
      return sendToServer('/tracking/locations', payload);
    }

    case 'ride_update': {
      const payload = item.data as RideUpdatePayload;
      return sendToServer(`/rides/${payload.rideId}/status`, payload);
    }

    case 'sos_alert': {
      const payload = item.data as SOSAlertPayload;
      return sendToServer('/sos/alert', payload);
    }

    case 'waypoint_visit': {
      return sendToServer('/tracking/waypoint', item.data);
    }

    default:
      console.warn('[SyncOfflineLocations] Unknown item type:', item.type);
      return true;
  }
};

export const syncOfflineLocations = async (): Promise<SyncResult> => {
  let syncedCount = 0;
  let failedCount = 0;

  try {
    const initialCount = OfflineQueue.size();

    if (initialCount === 0) {
      return {
        success: true,
        syncedCount: 0,
        failedCount: 0,
        remainingCount: 0,
      };
    }

    await OfflineQueue.processQueue(async (item) => {
      const success = await processItem(item);

      if (success) {
        syncedCount++;
      } else {
        failedCount++;
      }

      return success;
    });

    const remainingCount = OfflineQueue.size();

    return {
      success: failedCount === 0,
      syncedCount,
      failedCount,
      remainingCount,
    };
  } catch (error) {
    console.error('[SyncOfflineLocations] Error:', error);
    return {
      success: false,
      syncedCount,
      failedCount,
      remainingCount: OfflineQueue.size(),
      error: error instanceof Error ? error.message : 'Sync failed',
    };
  }
};

export const getOfflineQueueStatus = () => {
  const queue = OfflineQueue.getAll();

  return {
    totalItems: queue.length,
    locationBatches: queue.filter(i => i.type === 'location_batch').length,
    rideUpdates: queue.filter(i => i.type === 'ride_update').length,
    sosAlerts: queue.filter(i => i.type === 'sos_alert').length,
    waypointVisits: queue.filter(i => i.type === 'waypoint_visit').length,
  };
};

export const clearOfflineQueue = (): void => {
  OfflineQueue.clear();
};

export const hasPendingSOS = (): boolean => {
  return OfflineQueue.getByType('sos_alert').length > 0;
};

export default syncOfflineLocations;
