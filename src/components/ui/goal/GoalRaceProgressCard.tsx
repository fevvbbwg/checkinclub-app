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
import Card from '@components/v3/Card';
import Bar from '@components/v3/Bar';
import { R, Type, V3 } from '@/constants/v3';

type WeekDayStatus = 'completed' | 'today' | 'missed' | 'future' | 'none';

function fmtRange(start?: string, end?: string) {
    const one = (v?: string) => {
        if (!v) return '';
        const d = new Date(v);
        return `${d.getMonth() + 1}.${d.getDate()}`;
    };
    const a = one(start);
    const b = one(end);
    return a && b ? `${a} ~ ${b}` : a || b;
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

    const raceTimeValue =
        data.status === 'COMPLETED' || (data.checkInRate ?? 0) >= 100
            ? '완주'
            : data.daysRemaining > 0
                ? `${data.daysRemaining}일`
                : (data.daysRemaining === 0 ? '오늘' : '종료');
    const raceTimeSub =
        data.status === 'COMPLETED' || (data.checkInRate ?? 0) >= 100
            ? '목표 달성'
            : data.daysRemaining > 0
                ? '결승까지'
                : (data.daysRemaining === 0 ? '오늘 마감' : '기간 종료');

    return (
        <View style={styles.root}>
            {/* 히어로 — 자동차가 트랙 위를 달리고 끝에 체커가 선다 */}
            <Card>
                <View style={styles.heroHead}>
                    <Text style={styles.heroLabel}>레이스 진행률</Text>
                    <Text style={styles.heroPct}>{Math.round(progress)}%</Text>
                </View>

                <Bar percent={progress} racer style={styles.heroBar} />

                <View style={styles.heroFoot}>
                    <Text style={styles.heroFootText}>
                        체크인 {data.totalFeedCount}회 · 구간 {completedSectors}/4
                    </Text>
                    <Text style={styles.heroFootText}>{fmtRange(data.startDate, data.targetDate)}</Text>
                </View>
            </Card>

            {/* 지표 — 예전엔 영문 라벨 6개가 두 줄로 흩어져 있었고 절반이 같은 숫자였다 */}
            <View style={styles.tileRow}>
                <Card style={styles.tile}>
                    <Text style={styles.tileLabel}>연속</Text>
                    <View style={styles.tileValueRow}>
                        <Text style={[styles.tileValue, styles.tileValueRed]}>{data.currentStreak}</Text>
                        <Text style={styles.tileUnit}>일</Text>
                    </View>
                    <Text style={styles.tileSub}>클린 랩</Text>
                </Card>
                <Card style={styles.tile}>
                    <Text style={styles.tileLabel}>완료</Text>
                    <View style={styles.tileValueRow}>
                        <Text style={styles.tileValue}>{data.totalFeedCount}</Text>
                        <Text style={styles.tileUnit}>회</Text>
                    </View>
                    <Text style={styles.tileSub}>누적 체크인</Text>
                </Card>
            </View>

            <View style={styles.tileRow}>
                <Card style={styles.tile}>
                    <Text style={styles.tileLabel}>남은 기간</Text>
                    <View style={styles.tileValueRow}>
                        <Text style={styles.tileValue}>{raceTimeValue}</Text>
                    </View>
                    <Text style={styles.tileSub}>{raceTimeSub}</Text>
                </Card>
                <Card style={styles.tile}>
                    <Text style={styles.tileLabel}>구간</Text>
                    <View style={styles.tileValueRow}>
                        <Text style={styles.tileValue}>{completedSectors}</Text>
                        <Text style={styles.tileUnit}>/ 4</Text>
                    </View>
                    <Text style={styles.tileSub}>코스 진행</Text>
                </Card>
            </View>

            {/* AI 감독관 — 홈의 코치 카드와 같은 톤 */}
            <Card style={styles.coachCard}>
                <Text style={styles.coachLabel}>AI 감독관</Text>
                <View style={styles.coachRow}>
                    <CheckinCarCharacter emotion={characterEmotion} width={56} height={56} />
                    <View style={styles.coachBubble}>
                        <Text style={styles.coachText}>
                            {characterEmotion === 'overjoyed' && '최고야! 이 기세 그대로 달려!'}
                            {characterEmotion === 'happy'     && '좋은 흐름이야. 계속 유지해봐!'}
                            {characterEmotion === 'annoyed'   && '조금 더 힘내봐. 아직 괜찮아.'}
                            {characterEmotion === 'angry'     && '지금 멈추면 안 돼!!'}
                            {characterEmotion === 'sad'       && '쉬어가도 돼. 다시 시작하면 돼.'}
                            {characterEmotion === 'instruct'  && '코스를 확인하고 다음 액션을 준비해!'}
                        </Text>
                    </View>
                </View>
            </Card>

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
    root: { gap: 12 },

    heroHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    heroLabel: { ...Type.h, color: V3.navy800 },
    heroPct: { ...Type.num, color: V3.red },
    heroBar: { marginTop: 16 },
    heroFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 10 },
    heroFootText: { ...Type.small, color: V3.ink3 },

    tileRow: { flexDirection: 'row', gap: 12 },
    tile: { flex: 1, alignItems: 'center', gap: 5, paddingVertical: 16 },
    tileLabel: { ...Type.bodyB, color: V3.navy700 },
    tileValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 3 },
    tileValue: { ...Type.num, color: V3.ink },
    tileValueRed: { color: V3.red },
    tileUnit: { ...Type.pixel, color: V3.ink3 },
    tileSub: { ...Type.small, color: V3.ink4 },

    coachCard: { backgroundColor: 'rgba(232, 238, 251, 0.66)', borderColor: '#D6E0F6' },
    coachLabel: { ...Type.bodyB, color: V3.navy700 },
    coachRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
    coachBubble: {
        flex: 1, backgroundColor: V3.card, borderRadius: R.md,
        paddingHorizontal: 14, paddingVertical: 12,
    },
    coachText: { ...Type.body, color: V3.ink2 },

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
        color: '#101B36',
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
