import { NotiCategory, NotiType } from '@/types/notification';

interface NotiVisual {
    icon: string;
    bg: string;
    accent: string;
    label: string;
}

export const NOTI_META: Record<NotiType, NotiVisual> = {
    AI_INTERVENTION: { icon: 'coach', bg: '#ECE4FF', accent: '#7E54C9', label: 'AI 감독관' },
    AI_REPORT: { icon: 'chart', bg: '#ECE4FF', accent: '#7E54C9', label: 'AI 리포트' },
    CHECKIN_CREATED: { icon: 'check', bg: '#DCF6EA', accent: '#27C36A', label: '체크인' },
    CHECKIN_STATUS: { icon: 'bolt', bg: '#FFE3EC', accent: '#FF3048', label: '체크인' },
    CREW_ACTIVITY: { icon: 'people', bg: '#E2ECFF', accent: '#5B8DEF', label: '크루' },
    COMMENT: { icon: 'comment', bg: '#F1EBFF', accent: '#7E54C9', label: '댓글' },
    REACTION: { icon: 'heart', bg: '#FFE3EC', accent: '#FF6F8B', label: '좋아요' },
    SYSTEM: { icon: 'mega', bg: '#FFF0DA', accent: '#F39B28', label: '소식' },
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
