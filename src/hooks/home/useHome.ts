import { useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

export type PeriodType = 'week' | 'month';

const DUMMY_WEEKLY = [
    { day: '월', count: 3, rate: 100 },
    { day: '화', count: 2, rate: 67 },
    { day: '수', count: 0, rate: 0 },
    { day: '목', count: 3, rate: 100 },
    { day: '금', count: 2, rate: 67 },
    { day: '토', count: 0, rate: 0 },
    { day: '일', count: 1, rate: 33 },
];

const DUMMY_MONTHLY = Array.from({ length: 4 }, (_, i) => ({
    day: `${i + 1}주`,
    count: Math.floor(Math.random() * 5) + 1,
    rate: Math.floor(Math.random() * 40) + 60,
}));

export const useHome = () => {
    const [period, setPeriod] = useState<PeriodType>('week');
    const [loading, setLoading] = useState(false);

    // TODO: 나중에  백엔드 API 연동 예정
    const summary = {
        currentStreak: 7,
        weekSuccessRate: 82,
        totalCheckins: 124,
        recentComment: '저녁 시간대 미완료 비율이 높아요',
        thisMonthCheckins: 18,
        bestStreak: 21,
        successCount: 98,
        failCount: 26,
        lateCount: 5,
        totalDistance: 1240,
    };

    const pattern = {
        bestDay: '화요일',
        worstDay: '일요일',
        bestTime: '오전 8~10시',
        worstTime: '밤 9시 이후',
        recentTwoWeekRate: 68,
        failPatternDetected: 1,
    };

    const goalRates = [
        { title: '운동', rate: 90 },
        { title: '독서', rate: 45 },
        { title: '물 마시기', rate: 78 },
        { title: '일기 쓰기', rate: 52 },
    ];

    const heatmap = [
        [1, 1, 0, 1, 1, 0, 1],
        [0, 1, 1, 1, 1, 1, 0],
        [1, 1, 0, 1, 0, 1, 0],
    ];

    const aiReport = {
        good: '이번 주는 초반 흐름이 좋았어요.',
        bad: '후반부에 야간 체크인 누락이 늘었어요. 주말 루틴이 조금 흔들리고 있어요.',
        strategy: '주말 체크인 난이도를 낮추고, 밤 리마인더 시간을 앞당기는 것을 추천해요.',
    };

    const chartData = period === 'week' ? DUMMY_WEEKLY : DUMMY_MONTHLY;
    const maxCount = Math.max(...chartData.map(d => d.count), 1);

    return {
        period, setPeriod,
        loading, summary,
        pattern, goalRates,
        heatmap, aiReport,
        chartData, maxCount,
    };
};