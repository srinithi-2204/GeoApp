import RiderService, {RiderUpdate} from '@domain/services/RiderService';
import {Rider, LocationPoint} from '@data/models';

export interface UpdateActiveRidersParams {
  updates: RiderUpdate[];
}

export interface UpdateActiveRidersResult {
  success: boolean;
  updatedRiders: Rider[];
  staleRiders: Rider[];
  error?: string;
}

export const updateActiveRiders = (
  params: UpdateActiveRidersParams,
): UpdateActiveRidersResult => {
  try {
    RiderService.batchUpdateRiders(params.updates);

    const staleRiders = RiderService.checkStaleRiders();

    const updatedRiders = RiderService.getAllRiders();

    return {
      success: true,
      updatedRiders,
      staleRiders,
    };
  } catch (error) {
    console.error('[UpdateActiveRiders] Error:', error);
    return {
      success: false,
      updatedRiders: [],
      staleRiders: [],
      error: error instanceof Error ? error.message : 'Failed to update riders',
    };
  }
};

export interface AddRiderParams {
  id: string;
  name: string;
  role?: Rider['role'];
  avatarUrl?: string;
  initialLocation?: LocationPoint;
}

export const addRider = (params: AddRiderParams): Rider => {
  const rider = RiderService.addRider(
    params.id,
    params.name,
    params.role || 'member',
    params.avatarUrl,
  );

  if (params.initialLocation) {
    RiderService.updateRiderLocation(params.id, params.initialLocation);
  }

  return rider;
};

export const removeRider = (riderId: string): void => {
  RiderService.removeRider(riderId);
};

export const setRiderSOS = (riderId: string): Rider | null => {
  return RiderService.updateRiderStatus(riderId, 'sos');
};

export const clearRiderSOS = (riderId: string): Rider | null => {
  return RiderService.updateRiderStatus(riderId, 'active');
};

export default updateActiveRiders;
