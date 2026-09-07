import React, { FC, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { DashboardAnalysisResponse, GoalRateDto } from '../../../types/dashboard';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing, Typography } from '@/constants/theme';
import { SegmentMask } from '../progress/SegmentProgress';

interface DashboardContainerProps {
    dashboard: DashboardAnalysisResponse | null;
    loading: boolean;
    refetch: () => Promise<void>;
}

const DashboardContainer: FC<DashboardContainerProps> = ({
                                                             dashboard,
                                                             loading,
                                                             refetch,
                                                         }) => {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const [chartTab, setChartTab] = useState<'count' | 'rate'>('count');

    const ui = useMemo(() => createDashboardStyles(C), [C]);

    const weeklyChartData = useMemo(() => {
        if (!dashboard) return [];
        return dashboard.weeklyData ?? [];
    }, [dashboard]);

    if (loading && !dashboard) {
        return (
            <View style={S.loadingBox}>
                <ActivityIndicator size="large" color={C.primary} />
                <Text style={S.loadingText}>대시보드를 불러오는 중이에요...</Text>
            </View>
        );
    }

    if (!dashboard) {
        return (
            <View style={S.loadingBox}>
                <Text style={ui.emptyTitle}>대시보드 데이터를 불러오지 못했어요.</Text>
                <Pressable style={[S.btnPrimary, ui.retryButton, theme.shadows.red]} onPress={refetch}>
                    <Text style={S.btnPrimaryText}>다시 시도</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <ScrollView
            style={S.screen}
            contentContainerStyle={ui.scrollContent}
            refreshControl={
                <RefreshControl
                    refreshing={loading}
                    onRefresh={refetch}
                    tintColor={C.primary}
                />
            }
            showsVerticalScrollIndicator={false}
        >
            <View style={ui.heroSection}>
                <View style={ui.heroBadge}>
                    <Text style={ui.heroBadgeText}>Check-In Club</Text>
                </View>
                <Text style={ui.heroTitle}>내 차고</Text>
                <Text style={ui.heroSubtitle}>{dashboard.recentComment}</Text>
            </View>

            {/* 🚀 차량 성장 통합 UI 추가 */}
            <View style={[S.card, ui.vehicleCard, theme.shadows.card]}>
                <View style={ui.vehicleHeaderRow}>
                    <View style={ui.vehicleLevelBadge}>
                        <Text style={ui.vehicleLevelText}>Lv.{dashboard.vehicleLevel ?? 1}</Text>
                    </View>
                    <Text style={ui.vehicleName}>{dashboard.vehicleName ?? '낡은 카트'}</Text>
                </View>

                <View style={ui.vehicleExpContainer}>
                    <View style={ui.vehicleExpHeader}>
                        <Text style={ui.vehicleExpLabel}>성장 진행도 (누적 EXP)</Text>
                        <Text style={ui.vehicleExpValue}>{dashboard.exp ?? 0}</Text>
                    </View>
                    <View style={ui.vehicleExpTrack}>
                        <View
                            style={[
                                ui.vehicleExpFill,
                                // 임시 로직: 다음 레벨업까지의 퍼센트를 계산 (현재는 1000 기준으로 임시 작성, 백엔드 기획에 맞춰 수정)
                                { width: `${Math.min(((dashboard.exp ?? 0) / 1000) * 100, 100)}%` }
                            ]}
                        />
                    </View>
                </View>
            </View>

            <View style={ui.summaryGrid}>
                <SummaryCard
                    title="현재 스트릭"
                    value={`${dashboard.currentStreak}일`}
                    subText="지금 페이스"
                    ui={ui}
                    S={S}
                    shadow={theme.shadows.card}
                />
                <SummaryCard
                    title="이번 주 성공률"
                    value={`${dashboard.weekSuccessRate}%`}
                    subText="이번 주 기준"
                    ui={ui}
                    S={S}
                    shadow={theme.shadows.card}
                />
                <SummaryCard
                    title="총 체크인"
                    value={`${dashboard.totalCheckins}회`}
                    subText="누적 기록"
                    ui={ui}
                    S={S}
                    shadow={theme.shadows.card}
                />
                <SummaryCard
                    title="최고 기록"
                    value={`${dashboard.bestStreak}일`}
                    subText="최고 페이스"
                    ui={ui}
                    S={S}
                    shadow={theme.shadows.card}
                />
            </View>

            <View style={S.sectionContainer}>
                <Text style={S.sectionTitle}>체크인 추이</Text>

                <View style={ui.tabRow}>
                    <TabButton
                        label="체크인 수"
                        active={chartTab === 'count'}
                        onPress={() => setChartTab('count')}
                        ui={ui}
                    />
                    <TabButton
                        label="성공률"
                        active={chartTab === 'rate'}
                        onPress={() => setChartTab('rate')}
                        ui={ui}
                    />
                </View>

                <View style={[S.card, ui.chartCard, theme.shadows.card]}>
                    <View style={ui.barChartRow}>
                        {weeklyChartData.map((item, index) => {
                            const value = chartTab === 'count' ? item.doneCount : item.rate;
                            const maxValue =
                                chartTab === 'count'
                                    ? Math.max(...weeklyChartData.map(v => v.doneCount), 1)
                                    : 100;

                            const heightPercent = Math.max((value / maxValue) * 100, value > 0 ? 12 : 4);

                            return (
                                <View key={`${item.label}-${index}`} style={ui.barItem}>
                                    <Text style={ui.barValueText}>
                                        {chartTab === 'count' ? item.doneCount : `${item.rate}%`}
                                    </Text>
                                    <View style={ui.barTrack}>
                                        <View style={[ui.barFill, { height: `${heightPercent}%` }]} />
                                    </View>
                                    <Text style={ui.barLabel}>{item.label}</Text>
                                </View>
                            );
                        })}
                    </View>

                    <Text style={ui.chartDescription}>
                        성공 {dashboard.successCount}회 · 실패 {dashboard.failCount}회
                    </Text>
                </View>
            </View>

            <View style={S.sectionContainer}>
                <Text style={S.sectionTitle}>패턴 분석</Text>
                <View style={[S.card, ui.infoCard, theme.shadows.card]}>
                    <PatternRow label="가장 잘 지키는 요일" value={dashboard.pattern.bestDay} ui={ui} />
                    <PatternRow label="가장 자주 놓치는 요일" value={dashboard.pattern.worstDay} ui={ui} />
                    <PatternRow label="강한 시간대" value={dashboard.pattern.bestTimeRange} ui={ui} />
                    <PatternRow label="약한 시간대" value={dashboard.pattern.worstTimeRange} ui={ui} />
                    <PatternRow label="최근 2주 평균 달성률" value={`${dashboard.pattern.recentTwoWeekRate}%`} ui={ui} />
                    <PatternRow label="3일 이상 흔들린 패턴" value={`${dashboard.pattern.failPatternCount}회`} ui={ui} />
                </View>
            </View>

            <View style={S.sectionContainer}>
                <Text style={S.sectionTitle}>AI 감독관 리포트</Text>
                <View style={[S.cardRed, ui.aiCard, theme.shadows.red]}>
                    <AiBlock title="잘한 점" content={dashboard.aiGoodPoint} ui={ui} />
                    <AiBlock title="개선 포인트" content={dashboard.aiBadPoint} ui={ui} />
                    <AiBlock title="다음 전략" content={dashboard.aiStrategy} ui={ui} />
                </View>
            </View>

            <View style={S.sectionContainer}>
                <Text style={S.sectionTitle}>세부 통계</Text>
                <View style={ui.summaryGrid}>
                    <SummaryCard
                        title="성공 수"
                        value={`${dashboard.successCount}회`}
                        subText="완료 체크인"
                        ui={ui}
                        S={S}
                        shadow={theme.shadows.card}
                    />
                    <SummaryCard
                        title="실패 수"
                        value={`${dashboard.failCount}회`}
                        subText="누락 체크인"
                        ui={ui}
                        S={S}
                        shadow={theme.shadows.card}
                    />
                    <SummaryCard
                        title="지각 수"
                        value={`${dashboard.lateCount}회`}
                        subText="늦은 체크인"
                        ui={ui}
                        S={S}
                        shadow={theme.shadows.card}
                    />
                    <SummaryCard
                        title="총 주행거리"
                        value={`${dashboard.totalDistance}km`}
                        subText="누적 거리"
                        ui={ui}
                        S={S}
                        shadow={theme.shadows.card}
                    />
                </View>
            </View>

            <View style={S.sectionContainer}>
                <Text style={S.sectionTitle}>목표별 달성률</Text>
                <View style={[S.card, ui.infoCard, theme.shadows.card]}>
                    {dashboard.goalRates.length === 0 ? (
                        <Text style={S.emptyText}>아직 진행 중인 목표가 없어요.</Text>
                    ) : (
                        dashboard.goalRates.map((goal) => (
                            <GoalRateBar key={goal.goalId} goal={goal} ui={ui} />
                        ))
                    )}
                </View>
            </View>

            <View style={S.sectionContainer}>
                <Text style={S.sectionTitle}>활동 히트맵</Text>
                <View style={[S.card, ui.heatmapCard, theme.shadows.card]}>
                    {dashboard.heatmap.map((week, weekIndex) => (
                        <View key={`week-${weekIndex}`} style={ui.heatmapRow}>
                            {week.map((active, dayIndex) => (
                                <View
                                    key={`cell-${weekIndex}-${dayIndex}`}
                                    style={[
                                        ui.heatmapCell,
                                        active ? ui.heatmapCellActive : ui.heatmapCellInactive,
                                    ]}
                                />
                            ))}
                        </View>
                    ))}
                    <Text style={ui.heatmapCaption}>최근 3주 체크인 흐름이에요.</Text>
                </View>
            </View>
        </ScrollView>
    );
};

const SummaryCard = ({
                         title,
                         value,
                         subText,
                         ui,
                         S,
                         shadow,
                     }: any) => (
    <View style={[S.card, ui.summaryCard, shadow]}>
        <Text style={ui.summaryTitle}>{title}</Text>
        <Text style={ui.summaryValue}>{value}</Text>
        <Text style={ui.summarySubText}>{subText}</Text>
    </View>
);

const PatternRow = ({ label, value, ui }: { label: string; value: string; ui: any }) => (
    <View style={ui.patternRow}>
        <Text style={ui.patternLabel}>{label}</Text>
        <Text style={ui.patternValue}>{value}</Text>
    </View>
);

const AiBlock = ({ title, content, ui }: { title: string; content: string; ui: any }) => (
    <View style={ui.aiBlock}>
        <Text style={ui.aiBlockTitle}>{title}</Text>
        <Text style={ui.aiBlockContent}>{content}</Text>
    </View>
);

const GoalRateBar = ({ goal, ui }: { goal: GoalRateDto; ui: any }) => (
    <View style={ui.goalRateItem}>
        <View style={ui.goalRateHeader}>
            <Text style={ui.goalRateTitle}>{goal.title}</Text>
            <Text style={ui.goalRatePercent}>{goal.rate}%</Text>
        </View>
        <View style={ui.goalRateTrack}>
            <View style={[ui.goalRateFill, { width: `${Math.max(0, Math.min(goal.rate, 100))}%` }]} />
            <SegmentMask />
        </View>
        <Text style={ui.goalRateType}>{goal.goalType ?? '타입 없음'}</Text>
    </View>
);

const TabButton = ({
                       label,
                       active,
                       onPress,
                       ui,
                   }: {
    label: string;
    active: boolean;
    onPress: () => void;
    ui: any;
}) => (
    <Pressable onPress={onPress} style={[ui.tabButton, active && ui.tabButtonActive]}>
        <Text style={[ui.tabButtonText, active && ui.tabButtonTextActive]}>{label}</Text>
    </Pressable>
);

const createDashboardStyles = (C: any) =>
    StyleSheet.create({
        scrollContent: {
            flexGrow: 1,
            paddingHorizontal: Spacing.xl,
            paddingTop: Spacing.xl,
            paddingBottom: 120,
        },
        heroSection: {
            marginBottom: Spacing.lg,
        },
        heroBadge: {
            alignSelf: 'flex-start',
            backgroundColor: C.primaryGlow,
            borderColor: C.primaryBorder,
            borderWidth: 1.5,
            borderRadius: Radius.full,
            paddingHorizontal: 12,
            paddingVertical: 6,
            marginBottom: 12,
        },
        heroBadgeText: {
            ...Typography.caption,
            color: C.primary,
            fontWeight: '400',
            letterSpacing: 1,
        },
        heroTitle: {
            ...Typography.h1,
            color: C.text100,
            marginBottom: 8,
        },
        heroSubtitle: {
            ...Typography.body,
            color: C.text300,
        },
        // 🚀 추가된 차량 UI 스타일
        vehicleCard: {
            backgroundColor: C.bg400,
            borderRadius: Radius.xl,
            padding: Spacing.xl,
            marginBottom: Spacing.xl,
            borderWidth: 1.5,
            borderColor: C.border100,
        },
        vehicleHeaderRow: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: Spacing.lg,
        },
        vehicleLevelBadge: {
            backgroundColor: C.primary,
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: Radius.sm,
            marginRight: 10,
        },
        vehicleLevelText: {
            ...Typography.bodyS,
            color: '#FFFFFF',
            fontWeight: '400',
        },
        vehicleName: {
            ...Typography.h4,
            color: C.text100,
            fontWeight: '400',
        },
        vehicleExpContainer: {
            marginTop: 4,
        },
        vehicleExpHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: 8,
        },
        vehicleExpLabel: {
            ...Typography.caption,
            color: C.text300,
        },
        vehicleExpValue: {
            ...Typography.body,
            color: C.primary,
            fontWeight: '400',
        },
        vehicleExpTrack: {
            height: 12,
            backgroundColor: C.bg500,
            borderRadius: Radius.full,
            overflow: 'hidden',
        },
        vehicleExpFill: {
            height: '100%',
            backgroundColor: C.primary,
            borderRadius: Radius.full,
        },
        summaryGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
        },
        summaryCard: {
            width: '48%',
            padding: Spacing.xl,
            marginBottom: Spacing.md,
            borderRadius: Radius.xl,
        },
        summaryTitle: {
            ...Typography.bodyS,
            color: C.text300,
            marginBottom: 8,
        },
        summaryValue: {
            fontSize: 24,
            fontWeight: '400',
            color: C.text100,
        },
        summarySubText: {
            ...Typography.caption,
            color: C.text400,
            marginTop: 6,
        },
        tabRow: {
            flexDirection: 'row',
            marginBottom: Spacing.md,
        },
        tabButton: {
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: Radius.full,
            backgroundColor: C.bg400,
            borderWidth: 1.5,
            borderColor: C.border100,
            marginRight: 8,
        },
        tabButtonActive: {
            backgroundColor: C.primary,
            borderColor: C.primary,
        },
        tabButtonText: {
            ...Typography.bodyS,
            color: C.text300,
            fontWeight: '400',
        },
        tabButtonTextActive: {
            color: '#FFFFFF',
        },
        chartCard: {
            borderRadius: Radius.xl,
        },
        barChartRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            height: 180,
        },
        barItem: {
            width: '12%',
            alignItems: 'center',
        },
        barValueText: {
            ...Typography.caption,
            color: C.text300,
            marginBottom: 8,
        },
        barTrack: {
            width: 24,
            height: 110,
            backgroundColor: C.bg500,
            borderRadius: Radius.full,
            justifyContent: 'flex-end',
            overflow: 'hidden',
        },
        barFill: {
            width: '100%',
            backgroundColor: C.primary,
            borderRadius: Radius.full,
            minHeight: 6,
        },
        barLabel: {
            ...Typography.caption,
            color: C.text300,
            marginTop: 8,
        },
        chartDescription: {
            ...Typography.bodyS,
            color: C.text300,
            marginTop: Spacing.md,
        },
        infoCard: {
            borderRadius: Radius.xl,
        },
        patternRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingVertical: 10,
            borderBottomWidth: 1.5,
            borderBottomColor: C.border100,
        },
        patternLabel: {
            ...Typography.bodyS,
            color: C.text300,
        },
        patternValue: {
            ...Typography.bodyS,
            color: C.text100,
            fontWeight: '400',
        },
        aiCard: {
            borderRadius: Radius.xl,
        },
        aiBlock: {
            marginBottom: Spacing.md,
        },
        aiBlockTitle: {
            ...Typography.h5,
            color: C.primary,
            marginBottom: 6,
        },
        aiBlockContent: {
            ...Typography.bodyS,
            color: C.text200,
        },
        goalRateItem: {
            marginBottom: Spacing.lg,
        },
        goalRateHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 8,
        },
        goalRateTitle: {
            ...Typography.body,
            color: C.text100,
            flex: 1,
            marginRight: 12,
            fontWeight: '400',
        },
        goalRatePercent: {
            ...Typography.body,
            color: C.text100,
            fontWeight: '400',
        },
        goalRateTrack: {
            height: 10,
            backgroundColor: C.gaugeTrack,
            borderRadius: Radius.full,
            overflow: 'hidden',
        },
        goalRateFill: {
            height: '100%',
            backgroundColor: C.primary,
            borderRadius: Radius.full,
        },
        goalRateType: {
            ...Typography.caption,
            color: C.text400,
            marginTop: 6,
        },
        heatmapCard: {
            borderRadius: Radius.xl,
        },
        heatmapRow: {
            flexDirection: 'row',
            marginBottom: 8,
        },
        heatmapCell: {
            width: 18,
            height: 18,
            borderRadius: 6,
            marginRight: 8,
        },
        heatmapCellActive: {
            backgroundColor: C.primary,
        },
        heatmapCellInactive: {
            backgroundColor: C.bg500,
        },
        heatmapCaption: {
            ...Typography.bodyS,
            color: C.text300,
            marginTop: 8,
        },
        emptyTitle: {
            ...Typography.h4,
            color: C.text100,
            marginBottom: Spacing.lg,
        },
        retryButton: {
            width: 140,
        },
    });

export default DashboardContainer;