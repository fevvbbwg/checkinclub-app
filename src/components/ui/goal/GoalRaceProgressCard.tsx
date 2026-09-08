import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';
import { getCharacterEmotion } from '@/utils/getCharacterEmotion';
import { AIDesignHistoryItem, GoalFeedResponse, GoalHeatmapResponse } from '@/types/goal';
import VerticalRaceTrack from './VerticalRaceTrack';
import { useTheme } from '@/context/ThemeContext';
import { Radius, Spacing } from '@/constants/theme';
import GlassView from '@components/common/GlassView';
import PixelIcon from '@components/pixel/PixelIcon';

type WeekDayStatus = 'completed' | 'today' | 'missed' | 'future' | 'none';

const MON3 = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function fmtRange(start?: string, end?: string) {
    const one = (v?: string) => {
        if (!v) return '';
        const d = new Date(v);
        return `${MON3[d.getMonth()]} ${d.getDate()}`;
    };
    const a = one(start);
    const b = one(end);
    return a && b ? `${a} \u2014 ${b}` : a || b;
}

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
        <View>
            <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>RACE {String(data.goalId).padStart(2, '0')}</Text>
                <Text style={styles.ddayPill}>
                    {data.daysRemaining > 0 ? `D-${data.daysRemaining}` : data.daysRemaining === 0 ? 'D-DAY' : 'END'}
                </Text>
            </View>

            <GlassView intensity={20} style={styles.heroCard}>
                <View style={styles.heroTop}>
                    <PixelIcon name="car" size={112} tint="#E8192C" />
                    <View style={styles.heroPctRow}>
                        <Text style={styles.heroPct}>{Math.round(progress)}</Text>
                        <Text style={styles.heroPctUnit}>%</Text>
                    </View>
                </View>

                <View style={styles.segTrack}>
                    {Array.from({ length: 30 }).map((_, i) => (
                        <View
                            key={i}
                            style={[
                                styles.seg,
                                { backgroundColor: i < Math.round((progress / 100) * 30) ? '#E8192C' : 'rgba(112, 96, 82, 0.22)' },
                            ]}
                        />
                    ))}
                </View>

                <View style={styles.heroFoot}>
                    <Text style={styles.heroFootText}>LAP {data.totalFeedCount} / {(data.feedItems ?? []).length || data.totalFeedCount}</Text>
                    <Text style={styles.heroFootText}>{fmtRange(data.startDate, data.targetDate)}</Text>
                </View>
            </GlassView>

            <Text style={styles.raceTitle} numberOfLines={2}>{data.goalTitle}</Text>

            <View style={styles.tileRow}>
                <GlassView intensity={14} style={styles.tile}>
                    <View style={styles.tileHead}>
                        <PixelIcon name="fire" size={13} tint="#6B7897" />
                        <Text style={styles.tileLabel}>STREAK</Text>
                    </View>
                    <Text style={styles.tileValue}>{data.currentStreak}</Text>
                </GlassView>
                <GlassView intensity={14} style={styles.tile}>
                    <View style={styles.tileHead}>
                        <PixelIcon name="check" size={13} tint="#6B7897" />
                        <Text style={styles.tileLabel}>DONE</Text>
                    </View>
                    <Text style={styles.tileValue}>{data.totalFeedCount}</Text>
                </GlassView>
                <GlassView intensity={14} style={styles.tile}>
                    <View style={styles.tileHead}>
                        <PixelIcon name="chart" size={13} tint="#6B7897" />
                        <Text style={styles.tileLabel}>POSTS</Text>
                    </View>
                    <Text style={styles.tileValue}>{(data.feedItems ?? []).length}</Text>
                </GlassView>
            </View>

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
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    metaLabel: { fontSize: 12, fontFamily: 'Mona', color: '#3D4A68', letterSpacing: 0.72 },
    ddayPill: { fontSize: 12, fontFamily: 'Mona', color: '#FCFCFA', backgroundColor: '#E8192C', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 7, letterSpacing: 0.72, overflow: 'hidden' },
    heroCard: {
        marginTop: 20, borderRadius: 28, paddingVertical: 22, paddingHorizontal: 20, gap: 16,
        backgroundColor: 'rgba(255, 254, 250, 0.19)',
        borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.80)',
        shadowColor: '#13285F', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.14, shadowRadius: 34, elevation: 3,
    },
    heroTop: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
    heroPctRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
    heroPct: { fontSize: 36, fontFamily: 'Mona', color: '#183472' },
    heroPctUnit: { fontSize: 12, fontFamily: 'Mona', color: '#3D4A68' },
    segTrack: { flexDirection: 'row', gap: 2, height: 15, padding: 4, borderRadius: 10, backgroundColor: 'rgba(112, 96, 82, 0.15)' },
    seg: { flex: 1, borderRadius: 1 },
    heroFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
    heroFootText: { fontSize: 12, fontFamily: 'Mona', color: '#3D4A68', letterSpacing: 0.72 },
    tileRow: { flexDirection: 'row', gap: 9, marginTop: 20 },
    tile: {
        flex: 1, borderRadius: 18, paddingVertical: 13, paddingHorizontal: 12, gap: 7,
        backgroundColor: 'rgba(255, 254, 250, 0.15)',
        borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.76)',
    },
    tileHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    tileLabel: { fontSize: 12, fontFamily: 'Mona', color: '#6B7897', letterSpacing: 0.6 },
    tileValue: { fontSize: 24, fontFamily: 'Mona', color: '#183472', letterSpacing: -0.72 },
    card: {
        borderRadius: Radius.xl,
        borderWidth: 1.5,
        padding: Spacing.lg,
    },
    raceLabel: {
        fontSize: 12,
        fontWeight: '400',
        letterSpacing: 1.5,
        marginBottom: 6,
    },
    raceTitle: {
        fontSize: 24,
        fontWeight: '400',
        fontFamily: 'Mona',
        color: '#183472',
        marginTop: 24,
        lineHeight: 30,
        letterSpacing: -0.48,
    },
    characterRow: {
        marginTop: 20,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 14,
        gap: 12,
    },
    characterSpeech: {
        flex: 1,
        borderWidth: 1.5,
        borderRadius: Radius.lg,
        padding: Spacing.md,
    },
    characterSpeechLabel: {
        fontSize: 12,
        fontWeight: '400',
        letterSpacing: 1,
        marginBottom: 4,
    },
    characterSpeechText: {
        fontSize: 12,
        lineHeight: 18,
        fontWeight: '400',
    },
    statsRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 16,
    },
    statCard: {
        flex: 1,
        borderWidth: 1.5,
        borderRadius: Radius.lg,
        padding: 14,
    },
    statLabel: {
        fontSize: 12,
        fontWeight: '400',
        letterSpacing: 1,
        marginBottom: 6,
    },
    statValue: {
        fontSize: 24,
        fontWeight: '400',
        marginBottom: 2,
    },
    statSub: { fontSize: 12 },
    trackWrapper: {
        borderRadius: Radius.lg,
        borderWidth: 1.5,
        padding: Spacing.md,
        marginBottom: 14,
    },
    weeklyCard: {
        borderRadius: Radius.lg,
        borderWidth: 1.5,
        padding: Spacing.md,
    },
    weeklyTitle: {
        fontSize: 12,
        fontWeight: '400',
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
        borderRadius: 20,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dayCircleText: { fontSize: 12, fontWeight: '400' },
    dayLabel: { fontSize: 12 },
});
