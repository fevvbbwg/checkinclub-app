import apiClient from './api';
import { AppNotification } from '../types/notification';

const ago = (min: number) => new Date(Date.now() - min * 60000).toISOString();

const MOCK: AppNotification[] = [
    { id: 1001, type: 'CHECKIN_STATUS', title: '오늘의 체크인 현황 🏁', body: '오늘 2/3 완료! 남은 1개를 마저 인증해볼까요?', createdAt: ago(15), read: false, link: '/main/MainScreen' },
    { id: 1002, type: 'REACTION', title: '민지님이 좋아해요', body: '회원님의 "레퍼런스 3개 분석" 인증을 좋아합니다.', createdAt: ago(48), read: false, link: '/crew' },
    { id: 1003, type: 'COMMENT', title: '준호님의 댓글', body: '"저도 같이 달려요! 내일 같이 인증해요 🔥"', createdAt: ago(95), read: false, link: '/crew' },
    { id: 1004, type: 'AI_REPORT', title: '이번 주 AI 분석 리포트 도착', body: '종합 점수 85점, Great! 활동 패턴 인사이트를 확인해보세요.', createdAt: ago(180), read: true, link: '/main/MainScreen' },
    { id: 1005, type: 'CREW_ACTIVITY', title: '스터디 크루 새 소식', body: '민지님이 새 코스를 시작했어요. 응원의 한마디 어때요?', createdAt: ago(320), read: true, link: '/crew' },
    { id: 1006, type: 'CHECKIN_CREATED', title: '연속 5일 달성 🎉', body: '5일 연속 클린 인증 중! 이 기세 그대로 달려요.', createdAt: ago(1500), read: true, link: '/main/MainScreen' },
    { id: 1007, type: 'AI_INTERVENTION', title: 'AI 감독관의 코스 제안', body: '최근 흐름을 분석했어요. 난이도를 한 단계 조정해볼까요?', createdAt: ago(2880), read: true, link: '/main/MainScreen' },
    { id: 1008, type: 'SYSTEM', title: 'CheckInClub 업데이트', body: '새 도트 디자인과 알림 센터가 추가됐어요!', createdAt: ago(4320), read: true },
];

function normalize(raw: any): AppNotification[] {
    if (!Array.isArray(raw)) return [];
    return raw
        .map((n) => ({
            id: Number(n.id ?? n.notificationId ?? 0),
            type: (n.type ?? 'SYSTEM') as AppNotification['type'],
            title: String(n.title ?? ''),
            body: String(n.body ?? n.message ?? ''),
            createdAt: String(n.createdAt ?? n.created_at ?? new Date().toISOString()),
            read: Boolean(n.read ?? n.isRead ?? false),
            link: n.link ?? n.deepLink ?? undefined,
        }))
        .filter((n) => n.title.length > 0);
}

const notificationService = {
    getNotifications: async (): Promise<AppNotification[]> => {
        try {
            const res = await apiClient.get('/notifications');
            const data = normalize(res.data?.data ?? res.data);
            return data.length > 0 ? data : MOCK;
        } catch {
            return MOCK;
        }
    },

    markRead: async (id: number): Promise<void> => {
        try {
            await apiClient.patch(`/notifications/${id}/read`);
        } catch {}
    },

    markAllRead: async (): Promise<void> => {
        try {
            await apiClient.patch('/notifications/read-all');
        } catch {}
    },
};

export default notificationService;
