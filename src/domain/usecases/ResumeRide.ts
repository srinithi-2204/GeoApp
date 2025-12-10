import TrackingService from '@domain/services/TrackingService';
import AutoPauseService from '@domain/services/AutoPauseService';
import RideRepository from '@data/repositories/ride.repository';
import {OfflineQueue} from '@data/storage';

export interface ResumeRideResult {
  success: boolean;
  error?: string;
}

export const resumeRide = async (rideId?: string): Promise<ResumeRideResult> => {
  try {
    const currentRide = rideId
      ? RideRepository.getRideById(rideId)
      : RideRepository.getCurrentRide();

    if (!currentRide) {
      return {
        success: false,
        error: 'No ride found',
      };
    }

    if (currentRide.status !== 'paused') {
      return {
        success: false,
        error: 'Ride is not paused',
      };
    }

    await TrackingService.resumeTracking();

    AutoPauseService.forceResume();

    const updatedRide = RideRepository.updateRide(currentRide.id, {
      status: 'active',
    });

    if (updatedRide) {
      RideRepository.updateCurrentDay(currentRide.id, {
        status: 'active',
      });
    }

    OfflineQueue.enqueueRideUpdate({
      rideId: currentRide.id,
      status: 'active',
      timestamp: Date.now(),
    });

    return {
      success: true,
    };
  } catch (error) {
    console.error('[ResumeRide] Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to resume ride',
    };
  }
};

export default resumeRide;
