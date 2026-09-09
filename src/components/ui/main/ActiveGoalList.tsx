import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { GOAL_TYPE_INFO } from '../../../types/goal';
import { Radius, RacingTheme, Spacing } from '@/constants/theme';
import GoalStackModal from './GoalStackModal';
import { SegmentMask } from '../progress/SegmentProgress';

const GOLD = '#D4A017';

const TYPE_ICONS: Record<string, React.ComponentProps<typeof Ionicons>['name']> = {
    TYPE_A: 'flag',
    TYPE_B: 'bar-chart',
    TYPE_C: 'hammer',
    TYPE_D: 'flame',
};

interface ActiveGoalListProps {
    activeGoals: any[];
    getGaugeWidth: (percent: any) => any;
    expiredCount?: number;
}

export default function ActiveGoalList({ activeGoals, getGaugeWidth, expiredCount = 0 }: ActiveGoalListProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;
    const [stackModalVisible, setStackModalVisible] = useState(false);

    return (
        <View style={styles.section}>
            <GoalStackModal
                visible={stackModalVisible}
                onClose={() => setStackModalVisible(false)}
                activeGoals={activeGoals ?? []}
                getGaugeWidth={getGaugeWidth}
            />

            <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                <Text style={S.sectionTitle}>진행 중인 목표</Text>
                <TouchableOpacity
                    onPress={() => setStackModalVisible(true)}
                    style={styles.detailBtn}
                    activeOpacity={0.7}
                >
                    <Text style={[styles.detailBtnText, { color: C.primary }]}>자세히 보기</Text>
                    <Ionicons name="chevron-forward" size={13} color={C.primary} />
                </TouchableOpacity>
            </View>

            {activeGoals && activeGoals.length > 0 ? (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingRight: Spacing.xl, paddingBottom: 4 }}
                >
                    {activeGoals.map((goal: any) => {
                        const goalTypeKey = goal.goalType as keyof typeof RacingTheme.goalTypeColors;
                        const typeInfo = GOAL_TYPE_INFO[goalTypeKey];
                        const typeColor = RacingTheme.goalTypeColors[goalTypeKey];
                        const accentColor = typeColor?.color ?? C.primary;
                        const iconName = TYPE_ICONS[goalTypeKey] ?? 'flag';
                        const rate = goal.completionRate || 0;

                        return (
                            <TouchableOpacity
                                key={goal.goalId}
                                style={[styles.goalCard, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}
                                onPress={() =>
                                    router.push({
                                        pathname: '/goal/[goalId]/GoalRaceScreen',
                                        params: { goalId: String(goal.goalId) },
                                    })
                                }
                                activeOpacity={0.85}
                            >
                                <View style={[styles.accentBar, { backgroundColor: accentColor }]} />

                                <View style={styles.cardBody}>
                                    <View style={styles.typeRow}>
                                        <View style={[styles.typeIconWrap, { backgroundColor: typeColor?.bg ?? C.bg400 }]}>
                                            <Ionicons name={iconName} size={12} color={accentColor} />
                                        </View>
                                        <Text style={[styles.typeLabel, { color: accentColor }]}>
                                            {typeInfo?.label ?? goal.goalType}
                                        </Text>
                                    </View>

                                    <Text
                                        style={[styles.goalTitle, { color: C.text100 }]}
                                        numberOfLines={2}
                                    >
                                        {goal.title}
                                    </Text>

                                    <View style={styles.progressSection}>
                                        <View style={styles.progressHeader}>
                                            <Text style={[styles.progressLabel, { color: C.text300 }]}>달성률</Text>
                                            <Text style={[styles.progressRate, { color: accentColor }]}>{rate}%</Text>
                                        </View>
                                        <View style={[styles.progressTrack, { backgroundColor: C.border100 }]}>
                                            <View
                                                style={[
                                                    styles.progressFill,
                                                    { width: `${Math.min(rate, 100)}%` as any, backgroundColor: accentColor },
                                                ]}
                                            />
                                            <SegmentMask />
                                        </View>
                                    </View>

                                    <View style={styles.footer}>
                                        <View style={[styles.dDayBadge, { borderColor: accentColor }]}>
                                            <Text style={[styles.dDayText, { color: accentColor }]}>
                                                {goal.daysRemaining > 0 ? `D-${goal.daysRemaining}` : '진행 중'}
                                            </Text>
                                        </View>
                                        {goal.progressMessage ? (
                                            <Text
                                                style={[styles.progressMsg, { color: C.text400 }]}
                                                numberOfLines={2}
                                            >
                                                {goal.progressMessage}
                                            </Text>
                                        ) : null}
                                    </View>
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            ) : (
                <View style={S.emptyBox}>
                    <Ionicons name="flag-outline" size={32} color={C.text400} />
                    <Text style={[S.emptyText, { marginTop: Spacing.md }]}>진행 중인 목표가 없어요</Text>
                    <Text style={S.emptySubText}>아래 버튼에서 새 레이스를 추가해보세요.</Text>
                </View>
            )}

            <TouchableOpacity
                style={styles.archiveBtn}
                onPress={() => router.push('/goal/GoalArchiveScreen')}
                activeOpacity={0.75}
            >
                <Ionicons name="archive-outline" size={14} color={GOLD} />
                <Text style={styles.archiveBtnText}>완료된 레이스 보기</Text>
                {expiredCount > 0 && (
                    <View style={styles.archiveBadge}>
                        <Text style={styles.archiveBadgeText}>{expiredCount}</Text>
                    </View>
                )}
                <Ionicons name="chevron-forward" size={13} color={GOLD} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    section: { marginBottom: Spacing.xxxl },

    goalCard: {
        width: 192,
        borderRadius: Radius.xl,
        borderWidth: 1.5,
        marginRight: Spacing.md,
        overflow: 'hidden',
    },
    accentBar: {
        height: 5,
        width: '100%',
    },
    cardBody: {
        padding: Spacing.md,
        gap: Spacing.sm,
    },

    typeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
    },
    typeIconWrap: {
        width: 22,
        height: 22,
        borderRadius: Radius.sm,
        alignItems: 'center',
        justifyContent: 'center',
    },
    typeLabel: {
        fontSize: 12,
        fontWeight: '400',
        letterSpacing: 0.2,
    },

    goalTitle: {
        fontSize: 12,
        fontWeight: '400',
        lineHeight: 18,
        fontFamily: 'Mona',
    },


    footer: {
        gap: Spacing.xs,
        marginTop: 2,
    },
    dDayBadge: {
        alignSelf: 'flex-start',
        borderWidth: 1.5,
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 2,
    },
    dDayText: {
        fontSize: 12,
        fontWeight: '400',
        letterSpacing: 0.3,
    },
    progressMsg: {
        fontSize: 12,
        lineHeight: 18,
    },

    progressSection: { gap: Spacing.xs, marginTop: 2 },
    progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    progressLabel: { fontSize: 12, fontWeight: '400' },
    progressRate: { fontSize: 12, fontWeight: '400' },
    progressTrack: { height: 7, borderRadius: Radius.full, overflow: 'hidden' },
    progressFill: { height: '100%', borderRadius: Radius.full },
    archiveBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: Spacing.md, alignSelf: 'flex-start' },
    archiveBtnText: { fontSize: 12, color: GOLD, fontWeight: '400' },
    archiveBadge: { backgroundColor: GOLD, borderRadius: 8, paddingHorizontal: 5, paddingVertical: 1 },
    archiveBadgeText: { fontSize: 12, color: '#101B36', fontWeight: '400' },
    detailBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    detailBtnText: { fontSize: 12, fontWeight: '400' },
});