import networkClient, {ApiResponse} from '../network';

export interface SOSAlertRequest {
  rideId: string;
  riderId: string;
  location: {
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: number;
  };
  message?: string;
  type?: 'emergency' | 'mechanical' | 'medical' | 'other';
}

export interface SOSAlertResponse {
  id: string;
  rideId: string;
  riderId: string;
  riderName: string;
  location: {
    latitude: number;
    longitude: number;
  };
  message?: string;
  type: string;
  status: 'active' | 'acknowledged' | 'resolved';
  createdAt: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
}

export interface SOSAcknowledgeRequest {
  alertId: string;
  responderId: string;
  message?: string;
}

export interface SOSResolveRequest {
  alertId: string;
  resolvedBy: string;
  resolution?: string;
}

class SOSService {
  private readonly basePath = '/sos';

  async sendAlert(data: SOSAlertRequest): Promise<ApiResponse<SOSAlertResponse>> {
    return networkClient.post<SOSAlertResponse>(`${this.basePath}/alert`, data);
  }

  async acknowledgeAlert(
    data: SOSAcknowledgeRequest,
  ): Promise<ApiResponse<SOSAlertResponse>> {
    return networkClient.post<SOSAlertResponse>(
      `${this.basePath}/${data.alertId}/acknowledge`,
      data,
    );
  }

  async resolveAlert(
    data: SOSResolveRequest,
  ): Promise<ApiResponse<SOSAlertResponse>> {
    return networkClient.post<SOSAlertResponse>(
      `${this.basePath}/${data.alertId}/resolve`,
      data,
    );
  }

  async getActiveAlerts(rideId: string): Promise<ApiResponse<SOSAlertResponse[]>> {
    return networkClient.get<SOSAlertResponse[]>(
      `${this.basePath}/active?rideId=${rideId}`,
    );
  }

  async getAlertHistory(rideId: string): Promise<ApiResponse<SOSAlertResponse[]>> {
    return networkClient.get<SOSAlertResponse[]>(
      `${this.basePath}/history?rideId=${rideId}`,
    );
  }

  async cancelAlert(alertId: string): Promise<ApiResponse<void>> {
    return networkClient.post<void>(`${this.basePath}/${alertId}/cancel`);
  }
}

export const sosService = new SOSService();

export default sosService;
