import { FeedActivity, ProfileResponse } from '../types/profile';
import apiClient from './api';

const profileService = {
    async getMyProfile(): Promise<ProfileResponse> {
        const response = await apiClient.get('/profile/me');
        return response.data.data;
    },

    async getMyFeed(page = 0, size = 20): Promise<FeedActivity[]> {
        const response = await apiClient.get('/feeds/checkins', {
            params: { page, size },
        });
        return response.data.data;
    },
};

export default profileService;
