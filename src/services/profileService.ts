import api from './api';
import { FeedActivity, ProfileResponse } from '../types/profile';

const getMyProfile = async (): Promise<ProfileResponse> => {
    try {
        const response = await api.get('/profile/me');


        return response.data.data;
    } catch (error) {
        console.error('프로필 정보를 불러오는데 실패했습니다:', error);
        throw error;
    }
};


const getMyFeed = async (): Promise<FeedActivity[]> => {
    try {
        // TODO: 백엔드에 피드 조회 API(/profile/feed 등) 완성

        return [];
    } catch (error) {
        console.error('피드 정보를 불러오는데 실패했습니다:', error);
        throw error;
    }
};

const profileService = {
    getMyProfile,
    getMyFeed,
};

export default profileService;
