import apiClient from './api';
import { Briefing } from '@/types/coach';

const coachService = {
    // 오늘의 브리핑. 서버가 하루 한 건을 저장하고, 컨디션 등이 바뀌면 다시 계산한다
    getTodayBriefing: async (): Promise<Briefing> => {
        const response = await apiClient.post('/coach/briefing/today');
        return response.data.data;
    },

    getBriefingHistory: async (days = 14): Promise<Briefing[]> => {
        const response = await apiClient.get('/coach/briefings', { params: { days } });
        return response.data.data ?? [];
    },
};

export default coachService;
