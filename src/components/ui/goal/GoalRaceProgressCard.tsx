import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';
import { getCharacterEmotion } from '@/utils/getCharacterEmotion';
import { AIDesignHistoryItem, GoalFeedResponse, GoalHeatmapResponse } from '@/types/goal';
import VerticalRaceTrack from './VerticalRaceTrack';
import { useTheme } from '@/context/ThemeContext';
import { Radius, Spacing } from '@/constants/theme';

type WeekDayStatus = 'completed' | 'today' | 'missed' | 'future' | 'none';

const getWeekDates = (): string[] => {
    const today = new Date();
    const dow = today.getDay();
    const mondayOffset = dow === 0 ? 6 : dow - 1;
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() - mondayOffset + i);
        return d.toISOString().slice(0, 10);
    });
};

interface Props {
    data: GoalFeedResponse;
    heatmap: GoalHeatmapResponse | null;
    aiHistory?: AIDesignHistoryItem[];
}

export function GoalRaceProgressCard({ data, heatmap, aiHistory = [] }: Props) {
    const { theme } = useTheme();
    const C = theme.colors;

    const progress = Math.min(Math.max(data.completionRate ?? 0, 0), 100);
    const hasConsecutiveFailures = (data.currentStreak ?? 0) === 0 && progress > 0;
    const characterEmotion = getCharacterEmotion(progress, hasConsecutiveFailures);

    const todayStr  = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const weekDates = useMemo(getWeekDates, []);
    const dayLabels = ['월', '화', '수', '목', '금', '토', '일'];
    const completedSectors = Math.min(Math.ceil((progress / 100) * 4), 4);

    const getWeekDayStatus = (dateStr: string): WeekDayStatus => {
        if (dateStr > todayStr) return 'future';
        const d = heatmap?.days.find(d => d.date === dateStr);
        if (dateStr === todayStr) return d && d.completionRate >= 100 ? 'completed' : 'today';
        if (!d || d.totalTaskCount === 0) return 'none';
        return d.completionRate >= 100 ? 'completed' : 'missed';
    };

    return (
        <View style={[styles.card, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
            <Text style={[styles.raceLabel, { color: C.text400 }]}>RACE PROGRESS</Text>
            <Text style={[styles.raceTitle, { color: C.text100 }]} numberOfLines={2}>
                {data.goalTitle}
            </Text>

            <View style={styles.characterRow}>
                <CheckinCarCharacter emotion={characterEmotion} width={80} height={80} />
                <View style={[styles.characterSpeech, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                    <Text style={[styles.characterSpeechLabel, { color: C.text400 }]}>AI 감독관</Text>
                    <Text style={[styles.characterSpeechText, { color: C.text300 }]}>
                        {characterEmotion === 'overjoyed' && '최고야! 이 기세 그대로 달려!'}
                        {characterEmotion === 'happy'     && '좋은 흐름이야. 계속 유지해봐!'}
                        {characterEmotion === 'annoyed'   && '조금 더 힘내봐. 아직 괜찮아.'}
                        {characterEmotion === 'angry'     && '지금 멈추면 안 돼!!'}
                        {characterEmotion === 'sad'       && '쉬어가도 돼. 다시 시작하면 돼.'}
                        {characterEmotion === 'instruct'  && '코스를 확인하고 다음 액션을 준비해!'}
                    </Text>
                </View>
            </View>

            <View style={styles.statsRow}>
                <View style={[styles.statCard, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                    <Text style={[styles.statLabel, { color: C.text400 }]}>LAP TIME</Text>
                    <Text style={[styles.statValue, { color: C.primary }]}>{data.currentStreak}일</Text>
                    <Text style={[styles.statSub, { color: C.text400 }]}>연속 클린</Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                    <Text style={[styles.statLabel, { color: C.text400 }]}>RACE TIME</Text>
                    <Text style={[styles.statValue, { color: C.text100 }]}>
                        {data.status === 'COMPLETED' || (data.checkInRate ?? 0) >= 100
                            ? '완주!'
                            : data.daysRemaining > 0
                                ? `${data.daysRemaining}일`
                                : (data.daysRemaining === 0 ? 'D-day' : '레이스 종료')}
                    </Text>
                    <Text style={[styles.statSub, { color: C.text400 }]}>
                        {data.status === 'COMPLETED' || (data.checkInRate ?? 0) >= 100
                            ? '목표 달성'
                            : data.daysRemaining > 0
                                ? '결승까지'
                                : (data.daysRemaining === 0 ? '오늘 마감' : '기간 종료')}
                    </Text>
                </View>
                <View style={[styles.statCard, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                    <Text style={[styles.statLabel, { color: C.text400 }]}>SECTOR</Text>
                    <Text style={[styles.statValue, { color: C.info }]}>{completedSectors}/4</Text>
                    <Text style={[styles.statSub, { color: C.text400 }]}>구간 완료</Text>
                </View>
            </View>

            <View style={[styles.trackWrapper, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                <VerticalRaceTrack
                    heatmap={heatmap}
                    feedItems={data.feedItems ?? []}
                    aiHistory={aiHistory}
                    completionRate={progress}
                />
            </View>

            <View style={[styles.weeklyCard, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                <Text style={[styles.weeklyTitle, { color: C.text400 }]}>이번 주 랩 기록</Text>
                <View style={styles.weekRow}>
                    {weekDates.map((dateStr, idx) => {
                        const status = getWeekDayStatus(dateStr);
                        const circleBg =
                            status === 'completed' ? C.successBg :
                            status === 'today'     ? C.primaryGlow : C.bg300;
                        const circleBorder =
                            status === 'completed' ? C.successBorder :
                            status === 'today'     ? C.primaryBorder : C.border100;
                        const textColor =
                            status === 'completed' ? C.success :
                            status === 'today'     ? C.primary :
                            status === 'missed'    ? C.danger : C.text400;
                        return (
                            <View key={dateStr} style={styles.dayItem}>
                                <View style={[styles.dayCircle, { backgroundColor: circleBg, borderColor: circleBorder }]}>
                                    <Text style={[styles.dayCircleText, { color: textColor }]}>
                                        {status === 'completed' ? '✓' :
                                         status === 'today'     ? '진행' :
                                         status === 'missed'    ? '✕' : '—'}
                                    </Text>
                                </View>
                                <Text style={[styles.dayLabel, {
                                    color:      status === 'today' ? C.primary : C.text400,
                                    fontWeight: status === 'today' ? '700' : '400',
                                }]}>
                                    {dayLabels[idx]}
                                </Text>
                            </View>
                        );
                    })}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: Radius.xl,
        borderWidth: 1,
        padding: Spacing.lg,
    },
    raceLabel: {
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 1.5,
        marginBottom: 6,
    },
    raceTitle: {
        fontSize: 22,
        fontWeight: '800',
        fontFamily: 'Pretendard-Bold',
        marginBottom: 14,
        lineHeight: 28,
    },
    characterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 14,
        gap: 12,
    },
    characterSpeech: {
        flex: 1,
        borderWidth: 1,
        borderRadius: Radius.lg,
        padding: Spacing.md,
    },
    characterSpeechLabel: {
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 1,
        marginBottom: 4,
    },
    characterSpeechText: {
        fontSize: 13,
        lineHeight: 18,
        fontWeight: '500',
    },
    statsRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 16,
    },
    statCard: {
        flex: 1,
        borderWidth: 1,
        borderRadius: Radius.lg,
        padding: 14,
    },
    statLabel: {
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 1,
        marginBottom: 6,
    },
    statValue: {
        fontSize: 22,
        fontWeight: '800',
        marginBottom: 2,
    },
    statSub: { fontSize: 10 },
    trackWrapper: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.md,
        marginBottom: 14,
    },
    weeklyCard: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.md,
    },
    weeklyTitle: {
        fontSize: 11,
        fontWeight: '600',
        marginBottom: 14,
    },
    weekRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    dayItem: {
        alignItems: 'center',
        gap: 6,
    },
    dayCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dayCircleText: { fontSize: 10, fontWeight: '700' },
    dayLabel: { fontSize: 10 },
});
