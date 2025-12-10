import TrackingService from '@domain/services/TrackingService';
import RideRepository from '@data/repositories/ride.repository';
import {OfflineQueue} from '@data/storage';

export interface PauseRideResult {
  success: boolean;
  error?: string;
}

export const pauseRide = async (rideId?: string): Promise<PauseRideResult> => {
  try {
    const currentRide = rideId
      ? RideRepository.getRideById(rideId)
      : RideRepository.getCurrentRide();

    if (!currentRide) {
      return {
        success: false,
        error: 'No active ride found',
      };
    }

    if (currentRide.status !== 'active') {
      return {
        success: false,
        error: 'Ride is not active',
      };
    }

    await TrackingService.pauseTracking();

    const updatedRide = RideRepository.updateRide(currentRide.id, {
      status: 'paused',
    });

    if (updatedRide) {
      RideRepository.updateCurrentDay(currentRide.id, {
        status: 'paused',
      });
    }

    OfflineQueue.enqueueRideUpdate({
      rideId: currentRide.id,
      status: 'paused',
      timestamp: Date.now(),
    });

    return {
      success: true,
    };
  } catch (error) {
    console.error('[PauseRide] Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to pause ride',
    };
  }
};

export default pauseRide;
