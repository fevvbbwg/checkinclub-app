import apiClient from './api';

export interface CrewCreateRequest {
    name: string;
    description?: string;
    crewGoal: string;
    isPublic: boolean;
    crewType: string;
    maxMembers: number;
    recruitStartDate: string;
    recruitEndDate: string;
    startDate: string;
    endDate: string;
    coverImageUrl?: string;
}

export interface CrewJoinRequest {
    survey: {
        lifestyle: string;
        availableTime: string;
        hardTime: string;
        experienceLevel: string;
        pastAttempt: string;
        motivation: string;
    };
}

export interface CrewJoinResponse {
    crewId: number;
    personalGoalId: number;
    crewStartDate: string;
    actions: Array<{
        actionId: number;
        title: string;
        nextCheckinDue: string;
    }>;
}

export interface CrewMyListResponse {
    crewId: number;
    crewName: string;
    progress: string;
    currentMembersCount: number;
    maxMembers: number;
    role: string;
    isLeader: boolean;
    status?: string;
    coverImageUrl?: string;
}

export interface CrewMemberResponse {
    userId: number;
    username: string;
    nickname: string;
    profileImageUrl: string | null;
    role: 'LEADER' | 'RACER';
    joinedAt: string;
}

const SERVER_BASE_URL = process.env.EXPO_PUBLIC_API_URL || '';

const crewService = {
    uploadCrewImage: async (photoUri: string): Promise<string> => {
        const formData = new FormData();

        formData.append('file', {
            uri: photoUri,
            name: `crew_cover_${Date.now()}.jpg`,
            type: 'image/jpeg',
        } as any);

        const response = await apiClient.post(
            '/files/crew-image',
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );

        const imagePath = response.data.data.imageUrl;

        if (imagePath.startsWith('http')) {
            return imagePath;
        }

        return `${SERVER_BASE_URL}${imagePath}`;
    },

    createCrew: async (data: CrewCreateRequest): Promise<any> => {
        const response = await apiClient.post('/crew', data);
        return response.data.data;
    },

    createInvite: async (crewId: number, data: any): Promise<any> => {
        const response = await apiClient.post(`/crew/${crewId}/invites`, data);
        return response.data.data;
    },

    joinByInvite: async (data: any): Promise<any> => {
        const response = await apiClient.post('/crew/join/invite', data);
        return response.data.data;
    },

    joinCrew: async (crewId: number, data: CrewJoinRequest): Promise<CrewJoinResponse> => {
        const response = await apiClient.post(`/crew/${crewId}/join`, data);
        return response.data.data;
    },

    leaveCrew: async (crewId: number): Promise<any> => {
        const response = await apiClient.post(`/crews/${crewId}/leave`);
        return response.data;
    },

    getMyCrews: async (): Promise<CrewMyListResponse[]> => {
        const response = await apiClient.get<CrewMyListResponse[]>('/query/crews/joined/me');
        return response.data;
    },

    getAllCrews: async (): Promise<CrewMyListResponse[]> => {
        const response = await apiClient.get<CrewMyListResponse[]>('/query/crews');
        return response.data;
    },

    getCrewDetail: async (crewId: number): Promise<any> => {
        const response = await apiClient.get(`/query/crews/${crewId}`);
        return response.data;
    },

    getCrewLeaderboard: async (crewId: number): Promise<any> => {
        const response = await apiClient.get(`/crews/${crewId}/leaderboard`);
        return response.data.data;
    },

    getCrewMembers: async (crewId: number): Promise<CrewMemberResponse[]> => {
        const response = await apiClient.get(`/query/crews/${crewId}/members`);
        return response.data;
    },

    kickMember: async (crewId: number, userId: number): Promise<any> => {
        const response = await apiClient.post(`/crew/${crewId}/kick/${userId}`);
        return response.data;
    },
};

export default crewService;
