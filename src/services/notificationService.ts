import apiClient from './api';
import { AppNotification } from '../types/notification';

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
    /** 받은 알림 그대로 — 비어 있으면 빈 목록, 요청이 실패하면 던진다 */
    getNotifications: async (): Promise<AppNotification[]> => {
        const res = await apiClient.get('/notifications');
        return normalize(res.data?.data ?? res.data);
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
