import apiClient from './api';

export interface CrewCreateRequest {
    name: string;
    isPublic: boolean;
    maxMembers: number;
    crewType: string;
    description?: string;
    trackTheme?: string;
}
export interface CrewMyListResponse {
    id: number;
    name: string;
    crewType: string;

}

const crewService = {
    // [1] 크루 생성 (백엔드 매핑: POST /crew)
    createCrew: async (data: CrewCreateRequest): Promise<any> => {
        const response = await apiClient.post('/crew', data);
        return response.data.data;
    },

    // [2] 초대 코드 생성 (백엔드 매핑: POST /crew/{crewId}/invites)
    createInvite: async (crewId: number, data: any): Promise<any> => {
        const response = await apiClient.post(`/crew/${crewId}/invites`, data);
        return response.data.data;
    },

    // [3] 초대 코드로 가입 (백엔드 매핑: POST /crew/join/invite)
    joinByInvite: async (data: any): Promise<any> => {
        const response = await apiClient.post('/crew/join/invite', data);
        return response.data.data;
    },

    // [4] 크루 탈퇴 (백엔드 매핑: POST /crew/{crewId}/leave)
    leaveCrew: async (crewId: number): Promise<any> => {
        const response = await apiClient.post(`/crew/${crewId}/leave`);
        return response.data.data;
    },
    // [5] 내가 가입한 크루 목록 조회
    getMyCrews: async (): Promise<CrewMyListResponse[]> => {
        // 백엔드 @RequestMapping("/api/query/crews") + @GetMapping("/me")
        const response = await apiClient.get<CrewMyListResponse[]>('/api/query/crews/me');

        return response.data;
    },
    // [6] 크루 상세 정보 조회 (백엔드 매핑: GET /api/query/crews/{crewId})
    getCrewDetail: async (crewId: number): Promise<any> => {
        const response = await apiClient.get(`/api/query/crews/${crewId}`);
        return response.data;
    },
};

export default crewService;
