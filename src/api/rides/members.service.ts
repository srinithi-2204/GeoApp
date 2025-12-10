import networkClient, {ApiResponse} from '../network';

export interface RideMember {
  id: string;
  userId: string;
  name: string;
  avatarUrl?: string;
  role: 'leader' | 'member';
  status: 'active' | 'paused' | 'offline' | 'sos';
  joinedAt: string;
  lastSeenAt: string;
  location?: {
    latitude: number;
    longitude: number;
    accuracy: number;
    speed?: number;
    heading?: number;
    timestamp: number;
  };
  stats: {
    distance: number;
    duration: number;
    avgSpeed: number;
    currentSpeed: number;
  };
}

export interface MemberLocationUpdate {
  riderId: string;
  latitude: number;
  longitude: number;
  accuracy: number;
  speed?: number;
  heading?: number;
  timestamp: number;
}

export interface InviteMemberRequest {
  rideId: string;
  userId?: string;
  email?: string;
  role?: 'member';
}

class MembersService {
  private readonly basePath = '/rides';

  async getMembers(rideId: string): Promise<ApiResponse<RideMember[]>> {
    return networkClient.get<RideMember[]>(`${this.basePath}/${rideId}/members`);
  }

  async getMemberLocations(
    rideId: string,
  ): Promise<ApiResponse<MemberLocationUpdate[]>> {
    return networkClient.get<MemberLocationUpdate[]>(
      `${this.basePath}/${rideId}/members/locations`,
    );
  }

  async inviteMember(data: InviteMemberRequest): Promise<ApiResponse<void>> {
    return networkClient.post<void>(
      `${this.basePath}/${data.rideId}/members/invite`,
      data,
    );
  }

  async removeMember(rideId: string, memberId: string): Promise<ApiResponse<void>> {
    return networkClient.delete<void>(
      `${this.basePath}/${rideId}/members/${memberId}`,
    );
  }

  async updateMemberRole(
    rideId: string,
    memberId: string,
    role: 'leader' | 'member',
  ): Promise<ApiResponse<RideMember>> {
    return networkClient.patch<RideMember>(
      `${this.basePath}/${rideId}/members/${memberId}`,
      {role},
    );
  }

  async transferLeadership(
    rideId: string,
    newLeaderId: string,
  ): Promise<ApiResponse<void>> {
    return networkClient.post<void>(
      `${this.basePath}/${rideId}/transfer-leadership`,
      {newLeaderId},
    );
  }

  async getMemberStats(
    rideId: string,
    memberId: string,
  ): Promise<ApiResponse<RideMember['stats']>> {
    return networkClient.get<RideMember['stats']>(
      `${this.basePath}/${rideId}/members/${memberId}/stats`,
    );
  }

  async broadcastMessage(
    rideId: string,
    message: string,
  ): Promise<ApiResponse<void>> {
    return networkClient.post<void>(`${this.basePath}/${rideId}/broadcast`, {
      message,
    });
  }
}

export const membersService = new MembersService();

export default membersService;
