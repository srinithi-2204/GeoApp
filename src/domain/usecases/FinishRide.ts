import TrackingService, {TrackingStats} from '@domain/services/TrackingService';
import AutoPauseService from '@domain/services/AutoPauseService';
import RouteService from '@domain/services/RouteService';
import RideRepository from '@data/repositories/ride.repository';
import {OfflineQueue} from '@data/storage';
import {Ride} from '@data/models';

export interface FinishRideResult {
  success: boolean;
  ride: Ride | null;
  stats: TrackingStats | null;
  error?: string;
}

export const finishRide = async (rideId?: string): Promise<FinishRideResult> => {
  try {
    const currentRide = rideId
      ? RideRepository.getRideById(rideId)
      : RideRepository.getCurrentRide();

    if (!currentRide) {
      return {
        success: false,
        ride: null,
        stats: null,
        error: 'No active ride found',
      };
    }

    if (currentRide.status !== 'active' && currentRide.status !== 'paused') {
      return {
        success: false,
        ride: null,
        stats: null,
        error: 'Ride is not active or paused',
      };
    }

    const stats = await TrackingService.stopTracking();

    AutoPauseService.reset();
    AutoPauseService.disable();

    const now = Date.now();
    const currentDayIndex = currentRide.currentDayIndex;
    const path = TrackingService.getPath();

    RideRepository.updateCurrentDay(currentRide.id, {
      endTime: now,
      distance: stats.distance,
      duration: stats.duration,
      path: path,
      status: 'completed',
    });

    const updatedRide = RideRepository.updateRide(currentRide.id, {
      status: 'completed',
      endTime: now,
    });

    if (updatedRide) {
      RideRepository.calculateTotals(currentRide.id);
    }

    RideRepository.clearCurrentRide();

    RouteService.reset();

    OfflineQueue.enqueueRideUpdate({
      rideId: currentRide.id,
      status: 'completed',
      timestamp: now,
    });

    if (path.length > 0) {
      OfflineQueue.enqueueLocationBatch({
        rideId: currentRide.id,
        riderId: currentRide.leaderId,
        locations: path,
      });
    }

    const finalRide = RideRepository.getRideById(currentRide.id);

    return {
      success: true,
      ride: finalRide,
      stats,
    };
  } catch (error) {
    console.error('[FinishRide] Error:', error);
    return {
      success: false,
      ride: null,
      stats: null,
      error: error instanceof Error ? error.message : 'Failed to finish ride',
    };
  }
};

export default finishRide;
