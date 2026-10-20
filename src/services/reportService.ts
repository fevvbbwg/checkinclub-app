import apiClient from './api';

export type ReportTargetType = 'USER' | 'CHECKIN' | 'CREW' | 'GOAL';

export async function submitReport(targetType: ReportTargetType, targetId: number, reason: string) {
    const response = await apiClient.post('/api/user/reports', {
        targetType, targetId, reason: reason.trim(),
    });
    return response.data?.data ?? response.data;
}

export async function submitDataRequest(requestType: 'EXPORT' | 'DELETE', reason: string) {
    const response = await apiClient.post('/api/user/data-requests', { requestType, reason });
    return response.data?.data ?? response.data;
}
