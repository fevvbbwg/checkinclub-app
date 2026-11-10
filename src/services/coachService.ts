import apiClient from './api';
import { AiConsent, Briefing, CoachStyle, DailyCondition, Situation, SituationType } from '@/types/coach';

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

    // 아직 입력하지 않았으면 null
    getTodayCondition: async (): Promise<DailyCondition | null> => {
        const response = await apiClient.get('/coach/condition/today');
        return response.data.data ?? null;
    },

    saveTodayCondition: async (score: number, note?: string | null): Promise<DailyCondition> => {
        const response = await apiClient.put('/coach/condition/today', { score, note: note || null });
        return response.data.data;
    },

    // 진행 중이거나 예정인 상황 모드
    getSituations: async (): Promise<Situation[]> => {
        const response = await apiClient.get('/coach/situations');
        return response.data.data ?? [];
    },

    addSituation: async (type: SituationType, endDate: string, note?: string | null): Promise<Situation> => {
        const response = await apiClient.post('/coach/situations', { type, endDate, note: note || null });
        return response.data.data;
    },

    endSituation: async (situationId: number): Promise<void> => {
        await apiClient.delete(`/coach/situations/${situationId}`);
    },

    getStyle: async (): Promise<CoachStyle> => {
        const response = await apiClient.get('/users/context/coach-style');
        return response.data.data.style;
    },

    setStyle: async (style: CoachStyle): Promise<CoachStyle> => {
        const response = await apiClient.put('/users/context/coach-style', { style });
        return response.data.data.style;
    },

    getConsent: async (): Promise<AiConsent> => {
        const response = await apiClient.get('/users/me/ai-consent');
        return response.data.data;
    },

    setConsent: async (trainingConsent: boolean): Promise<AiConsent> => {
        const response = await apiClient.put('/users/me/ai-consent', { trainingConsent });
        return response.data.data;
    },
};

/** 서버가 알려 준 이유가 있으면 그대로, 없으면 기본 문장 */
export const errorMessage = (e: any, fallback = '저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.'): string =>
    e?.response?.data?.message ?? fallback;

export default coachService;
