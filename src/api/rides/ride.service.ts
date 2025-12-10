import networkClient, {ApiResponse} from '../network';
import {Ride, LocationPoint} from '@data/models';

export interface CreateRideRequest {
  name: string;
  description?: string;
  type: 'single_day' | 'multi_day';
  plannedRoute?: {
    coordinates: Array<{latitude: number; longitude: number}>;
    waypoints: Array<{
      name: string;
      latitude: number;
      longitude: number;
      type: string;
    }>;
  };
}

export interface UpdateRideRequest {
  status?: string;
  totalDistance?: number;
  totalDuration?: number;
}

export interface RideResponse {
  id: string;
  name: string;
  status: string;
  leaderId: string;
  memberIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface LocationBatchRequest {
  rideId: string;
  riderId: string;
  locations: Array<{
    latitude: number;
    longitude: number;
    altitude?: number;
    accuracy: number;
    speed?: number;
    heading?: number;
    timestamp: number;
  }>;
}

class RideService {
  private readonly basePath = '/rides';

  async createRide(data: CreateRideRequest): Promise<ApiResponse<RideResponse>> {
    return networkClient.post<RideResponse>(this.basePath, data);
  }

  async getRide(rideId: string): Promise<ApiResponse<RideResponse>> {
    return networkClient.get<RideResponse>(`${this.basePath}/${rideId}`);
  }

  async updateRide(
    rideId: string,
    data: UpdateRideRequest,
  ): Promise<ApiResponse<RideResponse>> {
    return networkClient.patch<RideResponse>(`${this.basePath}/${rideId}`, data);
  }

  async deleteRide(rideId: string): Promise<ApiResponse<void>> {
    return networkClient.delete<void>(`${this.basePath}/${rideId}`);
  }

  async startRide(rideId: string): Promise<ApiResponse<RideResponse>> {
    return networkClient.post<RideResponse>(`${this.basePath}/${rideId}/start`);
  }

  async pauseRide(rideId: string): Promise<ApiResponse<RideResponse>> {
    return networkClient.post<RideResponse>(`${this.basePath}/${rideId}/pause`);
  }

  async resumeRide(rideId: string): Promise<ApiResponse<RideResponse>> {
    return networkClient.post<RideResponse>(`${this.basePath}/${rideId}/resume`);
  }

  async finishRide(rideId: string): Promise<ApiResponse<RideResponse>> {
    return networkClient.post<RideResponse>(`${this.basePath}/${rideId}/finish`);
  }

  async sendLocations(data: LocationBatchRequest): Promise<ApiResponse<void>> {
    return networkClient.post<void>('/tracking/locations', data);
  }

  async getMyRides(): Promise<ApiResponse<RideResponse[]>> {
    return networkClient.get<RideResponse[]>(`${this.basePath}/my`);
  }

  async getActiveRides(): Promise<ApiResponse<RideResponse[]>> {
    return networkClient.get<RideResponse[]>(`${this.basePath}/active`);
  }

  async joinRide(rideId: string): Promise<ApiResponse<RideResponse>> {
    return networkClient.post<RideResponse>(`${this.basePath}/${rideId}/join`);
  }

  async leaveRide(rideId: string): Promise<ApiResponse<void>> {
    return networkClient.post<void>(`${this.basePath}/${rideId}/leave`);
  }
}

export const rideService = new RideService();

export default rideService;
