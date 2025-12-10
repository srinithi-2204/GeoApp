import TrackingService from '@domain/services/TrackingService';
import AutoPauseService from '@domain/services/AutoPauseService';
import RouteService from '@domain/services/RouteService';
import RideRepository from '@data/repositories/ride.repository';
import {Ride, createNewRide, Waypoint} from '@data/models';
import uuid from 'react-native-uuid';

export interface StartRideParams {
  name: string;
  leaderId: string;
  type?: 'single_day' | 'multi_day';
  plannedWaypoints?: Waypoint[];
  autoPauseEnabled?: boolean;
}

export interface StartRideResult {
  success: boolean;
  ride: Ride | null;
  error?: string;
}

export const startRide = async (params: StartRideParams): Promise<StartRideResult> => {
  try {
    const existingRide = RideRepository.getActiveRide();
    if (existingRide) {
      return {
        success: false,
        ride: null,
        error: 'A ride is already in progress. Please finish or cancel it first.',
      };
    }

    const rideId = uuid.v4() as string;
    const ride = createNewRide(
      rideId,
      params.name,
      params.leaderId,
      params.type || 'single_day',
      params.plannedWaypoints || [],
    );

    ride.status = 'active';
    ride.startTime = Date.now();
    ride.days[0].startTime = Date.now();
    ride.days[0].status = 'active';

    if (params.autoPauseEnabled !== undefined) {
      ride.settings.autoPauseEnabled = params.autoPauseEnabled;
    }

    RideRepository.saveRide(ride);
    RideRepository.setCurrentRide(ride);

    if (params.plannedWaypoints && params.plannedWaypoints.length > 0) {
      RouteService.setWaypoints(params.plannedWaypoints);
    }

    if (ride.settings.autoPauseEnabled) {
      AutoPauseService.enable();
      AutoPauseService.reset();
    } else {
      AutoPauseService.disable();
    }

    await TrackingService.startTracking(rideId);

    return {
      success: true,
      ride,
    };
  } catch (error) {
    console.error('[StartRide] Error:', error);
    return {
      success: false,
      ride: null,
      error: error instanceof Error ? error.message : 'Failed to start ride',
    };
  }
};

export default startRide;
