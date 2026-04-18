import api from './api';
import { FeedActivity, ProfileResponse } from '../types/profile';

const getMyProfile = async (): Promise<ProfileResponse> => {
    try {
        const response = await api.get('/api/profile/me');
        return response.data.data;
    } catch (error) {
        console.error('프로필 정보를 불러오는데 실패했습니다:', error);
        throw error;
    }
};

// 🏁 [추가] 서버에 체크인 요청을 보내는 함수
const doCheckin = async (): Promise<void> => {
    try {
        await api.post('/api/profile/checkin');
    } catch (error) {
        console.error('체크인 요청 실패:', error);
        throw error;
    }
};

const getMyFeed = async (): Promise<FeedActivity[]> => {
    try {
        return [];
    } catch (error) {
        console.error('피드 정보를 불러오는데 실패했습니다:', error);
        throw error;
    }
};

const profileService = {
    getMyProfile,
    getMyFeed,
    doCheckin, // 추가
};

export default profileService;