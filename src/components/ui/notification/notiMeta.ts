import type React from 'react';
import type { Ionicons } from '@expo/vector-icons';
import { NotiCategory, NotiType } from '@/types/notification';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

interface NotiVisual {
    icon: IconName;
    /** AI 감독관 · 반응처럼 '나를 향한' 알림만 빨강, 나머지는 회색 */
    tone: 'red' | 'gray';
    label: string;
}

export const NOTI_META: Record<NotiType, NotiVisual> = {
    AI_INTERVENTION: { icon: 'sparkles', tone: 'red', label: 'AI 감독관' },
    AI_REPORT: { icon: 'stats-chart', tone: 'red', label: 'AI 리포트' },
    CHECKIN_CREATED: { icon: 'checkmark-circle', tone: 'gray', label: '체크인' },
    CHECKIN_STATUS: { icon: 'flash', tone: 'gray', label: '체크인' },
    CREW_ACTIVITY: { icon: 'people', tone: 'gray', label: '크루' },
    COMMENT: { icon: 'chatbubble-ellipses', tone: 'gray', label: '댓글' },
    REACTION: { icon: 'heart', tone: 'red', label: '좋아요' },
    SYSTEM: { icon: 'megaphone', tone: 'gray', label: '소식' },
};

const CATEGORY_OF: Record<NotiType, NotiCategory> = {
    AI_INTERVENTION: 'AI',
    AI_REPORT: 'AI',
    CHECKIN_CREATED: 'CHECKIN',
    CHECKIN_STATUS: 'CHECKIN',
    CREW_ACTIVITY: 'CREW',
    COMMENT: 'COMMENT',
    REACTION: 'LIKE',
    SYSTEM: 'ALL',
};

export function notiCategory(type: NotiType): NotiCategory {
    return CATEGORY_OF[type] ?? 'ALL';
}

export const NOTI_FILTERS: { key: NotiCategory; label: string }[] = [
    { key: 'ALL', label: '전체' },
    { key: 'AI', label: 'AI 리포트' },
    { key: 'CHECKIN', label: '체크인' },
    { key: 'CREW', label: '크루' },
    { key: 'COMMENT', label: '댓글' },
    { key: 'LIKE', label: '좋아요' },
];

export function timeAgo(iso: string): string {
    const d = new Date(iso).getTime();
    if (isNaN(d)) return '';
    const diff = Math.max(0, Date.now() - d);
    const min = Math.floor(diff / 60000);
    if (min < 1) return '방금';
    if (min < 60) return `${min}분 전`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}시간 전`;
    const day = Math.floor(hr / 24);
    if (day === 1) return '어제';
    if (day < 7) return `${day}일 전`;
    const dt = new Date(iso);
    return `${dt.getMonth() + 1}월 ${dt.getDate()}일`;
}

export function dayBucket(iso: string): '오늘' | '이전 7일' | '지난 알림' {
    const d = new Date(iso).getTime();
    const diff = Date.now() - d;
    const day = diff / 86400000;
    if (day < 1) return '오늘';
    if (day < 7) return '이전 7일';
    return '지난 알림';
}
