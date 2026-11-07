import { clampLevel } from '@components/race/carShapes';
import React, { FC, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, {
    FadeIn,
    FadeInDown,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSpring,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { DashboardAnalysisResponse, GoalRateDto } from '../../../types/dashboard';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Button from '@components/v4/Button';
import Progress from '@components/v4/Progress';
import Segment from '@components/v4/Segment';
import MorphText from '@components/v4/MorphText';
import Supervisor from '@components/supervisor/Supervisor';
import { useSupervisor } from '@/context/SupervisorContext';
import { R4, Spring, T, V4 } from '@/constants/v4';

interface DashboardContainerProps {
    dashboard: DashboardAnalysisResponse | null;
    loading: boolean;
    refetch: () => Promise<void>;
}

const rise = (i: number) => FadeInDown.delay(60 + Math.min(i, 8) * 60).springify().damping(18).stiffness(170);

const BAR_H = 110;

const DashboardContainer: FC<DashboardContainerProps> = ({
                                                             dashboard,
                                                             loading,
                                                             refetch,
                                                         }) => {
    const { supervisor } = useSupervisor();
    const [chartTab, setChartTab] = useState<'count' | 'rate'>('count');

    const weeklyChartData = useMemo(() => {
        if (!dashboard) return [];
        return dashboard.weeklyData ?? [];
    }, [dashboard]);

    if (loading && !dashboard) {
        return (
            <View style={styles.center}>
                <ActivityIndicator color={V4.red} />
                <Text style={styles.centerText}>대시보드를 불러오는 중이에요...</Text>
            </View>
        );
    }

    if (!dashboard) {
        return (
            <View style={styles.center}>
                <Supervisor config={supervisor} size={110} mood="sleepy" />
                <Text style={styles.emptyTitle}>대시보드 데이터를 불러오지 못했어요.</Text>
                <Button label="다시 시도" onPress={refetch} style={styles.retry} />
            </View>
        );
    }

    const maxCount = Math.max(...weeklyChartData.map((v) => v.doneCount), 1);
    const expPct = Math.min(((dashboard.exp ?? 0) / 1000) * 100, 100);

    return (
        <Screen
            aura
            title="내 레이스 분석"
            subtitle={dashboard.recentComment}
            refreshing={loading}
            onRefresh={refetch}
        >
            {/* 차량 — 내 감독관이 운전석 대신 차고를 지킨다 */}
            <Animated.View entering={rise(0)}>
                <Card padding={20}>
                    <View style={styles.vehicleRow}>
                        <Supervisor config={supervisor} size={76} glow={0.5} />
                        <View style={styles.flex}>
                            <View style={styles.lv}>
                                <Text style={styles.lvText}>LV {clampLevel(dashboard.vehicleLevel)}</Text>
                            </View>
                            <Text style={styles.vehicleName}>{dashboard.vehicleName ?? '낡은 카트'}</Text>
                        </View>
                    </View>
                    <View style={styles.expHead}>
                        <Text style={styles.caption}>성장 진행도 (누적 EXP)</Text>
                        <MorphText value={dashboard.exp ?? 0} style={styles.expValue} />
                    </View>
                    <Progress percent={expPct} height={10} delay={200} />
                </Card>
            </Animated.View>

            <Animated.View entering={rise(1)} style={styles.grid}>
                <Stat title="현재 스트릭" value={dashboard.currentStreak} unit="일" sub="지금 페이스" hot />
                <Stat title="이번 주 성공률" value={dashboard.weekSuccessRate} unit="%" sub="이번 주 기준" />
                <Stat title="총 체크인" value={dashboard.totalCheckins} unit="회" sub="누적 기록" />
                <Stat title="최고 기록" value={dashboard.bestStreak} unit="일" sub="최고 페이스" />
            </Animated.View>

            {/* 체크인 추이 */}
            <Animated.View entering={rise(2)} style={styles.section}>
                <Text style={styles.sectionTitle}>체크인 추이</Text>
                <Segment
                    tabs={['체크인 수', '성공률']}
                    active={chartTab === 'count' ? 0 : 1}
                    onChange={(i) => setChartTab(i === 0 ? 'count' : 'rate')}
                />
                <Card>
                    <Animated.View key={chartTab} entering={FadeIn.duration(200)} style={styles.bars}>
                        {weeklyChartData.map((item, index) => {
                            const value = chartTab === 'count' ? item.doneCount : item.rate;
                            const maxValue = chartTab === 'count' ? maxCount : 100;
                            const heightPercent = Math.max((value / maxValue) * 100, value > 0 ? 12 : 4);
                            return (
                                <ChartBar
                                    key={`${item.label}-${index}`}
                                    label={item.label}
                                    valueText={chartTab === 'count' ? String(item.doneCount) : `${item.rate}%`}
                                    percent={heightPercent}
                                    delay={index * 50}
                                    id={`dash-${chartTab}-${index}`}
                                />
                            );
                        })}
                    </Animated.View>
                    <Text style={styles.chartNote}>
                        성공 {dashboard.successCount}회 · 실패 {dashboard.failCount}회
                    </Text>
                </Card>
            </Animated.View>

            {/* 패턴 */}
            <Animated.View entering={rise(3)} style={styles.section}>
                <Text style={styles.sectionTitle}>패턴 분석</Text>
                <Card padding={0}>
                    <PatternRow label="가장 잘 지키는 요일" value={dashboard.pattern.bestDay} />
                    <PatternRow label="가장 자주 놓치는 요일" value={dashboard.pattern.worstDay} divider />
                    <PatternRow label="강한 시간대" value={dashboard.pattern.bestTimeRange} divider />
                    <PatternRow label="약한 시간대" value={dashboard.pattern.worstTimeRange} divider />
                    <PatternRow label="최근 2주 평균 달성률" value={`${dashboard.pattern.recentTwoWeekRate}%`} divider />
                    <PatternRow label="3일 이상 흔들린 패턴" value={`${dashboard.pattern.failPatternCount}회`} divider />
                </Card>
            </Animated.View>

            {/* AI 감독관 리포트 */}
            <Animated.View entering={rise(4)} style={styles.section}>
                <Text style={styles.sectionTitle}>AI 감독관 리포트</Text>
                <Card tone="red" padding={18} style={styles.aiCard}>
                    <View style={styles.aiHead}>
                        <Ionicons name="sparkles" size={14} color={V4.red} />
                        <Text style={styles.aiLabel}>AI 감독관</Text>
                    </View>
                    <AiBlock title="잘한 점" content={dashboard.aiGoodPoint} />
                    <AiBlock title="개선 포인트" content={dashboard.aiBadPoint} />
                    <AiBlock title="다음 전략" content={dashboard.aiStrategy} last />
                </Card>
            </Animated.View>

            {/* 세부 통계 */}
            <Animated.View entering={rise(5)} style={styles.section}>
                <Text style={styles.sectionTitle}>세부 통계</Text>
                <View style={styles.grid}>
                    <Stat title="성공 수" value={dashboard.successCount} unit="회" sub="완료 체크인" hot />
                    <Stat title="실패 수" value={dashboard.failCount} unit="회" sub="누락 체크인" />
                    <Stat title="지각 수" value={dashboard.lateCount} unit="회" sub="늦은 체크인" />
                    <Stat title="총 주행거리" value={dashboard.totalDistance} unit="km" sub="누적 거리" />
                </View>
            </Animated.View>

            {/* 목표별 달성률 */}
            <Animated.View entering={rise(6)} style={styles.section}>
                <Text style={styles.sectionTitle}>목표별 달성률</Text>
                <Card>
                    {dashboard.goalRates.length === 0 ? (
                        <Text style={styles.empty}>아직 진행 중인 목표가 없어요.</Text>
                    ) : (
                        dashboard.goalRates.map((goal, i) => (
                            <GoalRateBar key={goal.goalId} goal={goal} index={i} />
                        ))
                    )}
                </Card>
            </Animated.View>

            {/* 히트맵 */}
            <Animated.View entering={rise(7)} style={styles.section}>
                <Text style={styles.sectionTitle}>활동 히트맵</Text>
                <Card>
                    {dashboard.heatmap.map((week, weekIndex) => (
                        <Animated.View
                            key={`week-${weekIndex}`}
                            entering={FadeIn.delay(weekIndex * 90).duration(260)}
                            style={styles.heatRow}
                        >
                            {week.map((active, dayIndex) => (
                                <View
                                    key={`cell-${weekIndex}-${dayIndex}`}
                                    style={[styles.heatCell, active ? styles.heatOn : styles.heatOff]}
                                />
                            ))}
                        </Animated.View>
                    ))}
                    <Text style={styles.chartNote}>최근 3주 체크인 흐름이에요.</Text>
                </Card>
            </Animated.View>
        </Screen>
    );
};

function Stat({ title, value, unit, sub, hot }: { title: string; value: number; unit: string; sub: string; hot?: boolean }) {
    return (
        <Card tone="soft" padding={16} style={styles.stat}>
            <Text style={styles.caption}>{title}</Text>
            <View style={styles.statRow}>
                <MorphText value={value ?? 0} style={[styles.statValue, hot && { color: V4.red }]} />
                <Text style={styles.statUnit}>{unit}</Text>
            </View>
            <Text style={styles.statSub}>{sub}</Text>
        </Card>
    );
}

/** 막대 하나. 빨강에서 산호로 번지는 기둥이 바닥에서 스프링으로 솟는다 */
function ChartBar({ label, valueText, percent, delay, id }: { label: string; valueText: string; percent: number; delay: number; id: string }) {
    const h = useSharedValue(0);
    useEffect(() => {
        h.value = withDelay(delay, withSpring((BAR_H * percent) / 100, Spring.gentle));
    }, [percent, delay, h]);
    const fill = useAnimatedStyle(() => ({ height: Math.max(0, h.value) }));

    return (
        <View style={styles.barItem}>
            <Text style={styles.barValue}>{valueText}</Text>
            <View style={styles.barTrack}>
                <Animated.View style={[styles.barFill, fill]}>
                    <Svg width="100%" height={BAR_H} style={styles.barSvg}>
                        <Defs>
                            <LinearGradient id={id} x1="0" y1="1" x2="0" y2="0">
                                <Stop offset="0" stopColor={V4.red} />
                                <Stop offset="1" stopColor={V4.coral} />
                            </LinearGradient>
                        </Defs>
                        <Rect width="100%" height={BAR_H} fill={`url(#${id})`} />
                    </Svg>
                </Animated.View>
            </View>
            <Text style={styles.barLabel}>{label}</Text>
        </View>
    );
}

function PatternRow({ label, value, divider }: { label: string; value: string; divider?: boolean }) {
    return (
        <View style={[styles.patternRow, divider && styles.divider]}>
            <Text style={styles.patternLabel}>{label}</Text>
            <Text style={styles.patternValue}>{value}</Text>
        </View>
    );
}

function AiBlock({ title, content, last }: { title: string; content: string; last?: boolean }) {
    return (
        <View style={[styles.aiBlock, last && styles.aiBlockLast]}>
            <Text style={styles.aiTitle}>{title}</Text>
            <Text style={styles.aiText}>{content}</Text>
        </View>
    );
}

function GoalRateBar({ goal, index }: { goal: GoalRateDto; index: number }) {
    return (
        <View style={[styles.goalItem, index > 0 && styles.goalGap]}>
            <View style={styles.goalHead}>
                <Text style={styles.goalTitle} numberOfLines={1}>{goal.title}</Text>
                <Text style={styles.goalPct}>{goal.rate}%</Text>
            </View>
            <Progress percent={Math.max(0, Math.min(goal.rate, 100))} height={8} delay={120 + index * 70} />
            <Text style={styles.statSub}>{goal.goalType ?? '타입 없음'}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, backgroundColor: V4.bg, padding: 24 },
    centerText: { ...T.small, color: V4.ink3 },
    emptyTitle: { ...T.h, color: V4.ink, textAlign: 'center' },
    retry: { width: 160 },

    vehicleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    lv: { alignSelf: 'flex-start', backgroundColor: V4.ink, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 4 },
    lvText: { ...T.caption, color: V4.bg },
    vehicleName: { ...T.h, color: V4.ink, marginTop: 6 },
    expHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 18, marginBottom: 8 },
    expValue: { ...T.bodyB, color: V4.red },
    caption: { ...T.caption, color: V4.ink3 },

    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    stat: { width: '48%', flexGrow: 1, gap: 4 },
    statRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
    statValue: { ...T.num, color: V4.ink },
    statUnit: { ...T.small, color: V4.ink3, marginBottom: 3 },
    statSub: { ...T.caption, color: V4.ink4, marginTop: 4 },

    section: { gap: 10, marginTop: 8 },
    sectionTitle: { ...T.h, color: V4.ink },

    bars: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: BAR_H + 52 },
    barItem: { flex: 1, alignItems: 'center' },
    barValue: { ...T.caption, color: V4.ink3, marginBottom: 6 },
    barTrack: {
        width: 22, height: BAR_H, borderRadius: R4.full, overflow: 'hidden',
        backgroundColor: V4.surface2, justifyContent: 'flex-end',
    },
    barFill: { width: '100%', borderRadius: R4.full, overflow: 'hidden' },
    barSvg: { position: 'absolute', bottom: 0 },
    barLabel: { ...T.caption, color: V4.ink3, marginTop: 8 },
    chartNote: { ...T.small, color: V4.ink3, marginTop: 12 },

    patternRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingHorizontal: 18, paddingVertical: 13 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    patternLabel: { ...T.small, color: V4.ink3 },
    patternValue: { ...T.bodyB, fontSize: 14, color: V4.ink },

    aiCard: { gap: 2 },
    aiHead: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 10 },
    aiLabel: { ...T.caption, color: V4.red },
    aiBlock: { marginBottom: 14 },
    aiBlockLast: { marginBottom: 0 },
    aiTitle: { ...T.bodyB, color: V4.red, marginBottom: 4 },
    aiText: { ...T.small, fontSize: 14, lineHeight: 21, color: V4.ink2 },

    empty: { ...T.body, color: V4.ink3 },
    goalItem: { gap: 8 },
    goalGap: { marginTop: 18 },
    goalHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
    goalTitle: { flex: 1, ...T.bodyB, color: V4.ink },
    goalPct: { ...T.bodyB, color: V4.ink },

    heatRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
    heatCell: { width: 22, height: 22, borderRadius: 6 },
    heatOn: { backgroundColor: V4.red },
    heatOff: { backgroundColor: V4.surface2 },
});

export default DashboardContainer;
