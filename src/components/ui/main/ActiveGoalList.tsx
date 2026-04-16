import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { GOAL_TYPE_INFO } from '../../../types/goal';
import { Radius, RacingTheme, Spacing } from '@/constants/theme';

interface ActiveGoalListProps {
    activeGoals: any[];
    getGaugeWidth: (percent: number) => string | number;
}

export default function ActiveGoalList({ activeGoals, getGaugeWidth }: ActiveGoalListProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View style={styles.section}>
            <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                <Text style={S.sectionTitle}>진행 중인 목표</Text>
                <Text style={[S.caption, { color: C.text400 }]}>
                    {activeGoals.length}개 진행 중
                </Text>
            </View>

            {activeGoals.length > 0 ? (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingRight: Spacing.xl }}
                >
                    {activeGoals.map((goal: any) => {
                        const typeInfo = GOAL_TYPE_INFO[goal.goalType];
                        const typeColor =
                            RacingTheme.goalTypeColors[
                                goal.goalType as keyof typeof RacingTheme.goalTypeColors
                                ];

                        return (
                            <View
                                key={goal.goalId}
                                style={[
                                    styles.goalCard,
                                    { backgroundColor: C.bg300, borderColor: C.border100 },
                                    theme.shadows.card,
                                ]}
                            >
                                <View style={[S.rowBetween, { marginBottom: Spacing.sm }]}>
                                    <View
                                        style={[
                                            styles.goalTypeBadge,
                                            { backgroundColor: typeColor?.bg },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                S.caption,
                                                { color: typeColor?.color, fontWeight: '700' },
                                            ]}
                                        >
                                            {typeInfo?.label ?? goal.goalType}
                                        </Text>
                                    </View>

                                    <Text
                                        style={[
                                            S.caption,
                                            { color: C.primary, fontWeight: '700' },
                                        ]}
                                    >
                                        {goal.completionRate}%
                                    </Text>
                                </View>

                                <Text
                                    style={[S.h5, { marginBottom: Spacing.sm, lineHeight: 21 }]}
                                    numberOfLines={2}
                                >
                                    {goal.title}
                                </Text>

                                <View style={S.gaugeTrack}>
                                    <View
                                        style={[
                                            S.gaugeFill,
                                            { width: getGaugeWidth(goal.completionRate) },
                                        ]}
                                    />
                                </View>

                                <Text
                                    style={[
                                        S.caption,
                                        {
                                            color: C.text100,
                                            fontWeight: '700',
                                            marginTop: Spacing.md,
                                        },
                                    ]}
                                >
                                    {goal.daysRemaining > 0 ? `D-${goal.daysRemaining}` : '진행 중'}
                                </Text>

                                <Text
                                    style={[
                                        S.caption,
                                        {
                                            color: C.text400,
                                            marginTop: Spacing.xs,
                                            lineHeight: 16,
                                        },
                                    ]}
                                    numberOfLines={3}
                                >
                                    {goal.progressMessage}
                                </Text>
                            </View>
                        );
                    })}
                </ScrollView>
            ) : (
                <View style={S.emptyBox}>
                    <Ionicons name="flag-outline" size={32} color={C.text400} />
                    <Text style={[S.emptyText, { marginTop: Spacing.md }]}>
                        진행 중인 목표가 없어요
                    </Text>
                    <Text style={S.emptySubText}>
                        아래 버튼에서 새 레이스를 추가해보세요.
                    </Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    section: {
        marginBottom: Spacing.xxxl,
    },
    goalCard: {
        width: 180,
        minHeight: 210,
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.md,
        marginRight: Spacing.md,
    },
    goalTypeBadge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: Radius.sm,
        alignSelf: 'flex-start',
    },
});
