import React from 'react';
import { ScrollView, StyleSheet, Text, View, DimensionValue } from 'react-native'; // DimensionValue 추가
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { GOAL_TYPE_INFO } from '../../../types/goal';
import { Radius, RacingTheme, Spacing } from '@/constants/theme';

interface ActiveGoalListProps {
    activeGoals: any[];
    getGaugeWidth: (percent: any) => any; // 타입을 유연하게 변경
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
                    {activeGoals?.length || 0}개 진행 중
                </Text>
            </View>

            {activeGoals && activeGoals.length > 0 ? (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingRight: Spacing.xl }}
                >
                    {activeGoals.map((goal: any) => {
                        const goalTypeKey = goal.goalType as keyof typeof RacingTheme.goalTypeColors;
                        const typeInfo = GOAL_TYPE_INFO[goalTypeKey];
                        const typeColor = RacingTheme.goalTypeColors[goalTypeKey];

                        // 💡 게이지 너비를 미리 계산해서 변수에 담습니다.
                        const calculatedWidth = getGaugeWidth(goal.completionRate || 0) as DimensionValue;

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
                                    <View style={[styles.goalTypeBadge, { backgroundColor: typeColor?.bg || C.bg400 }]}>
                                        <Text style={[S.caption, { color: typeColor?.color || C.text200, fontWeight: '700' }]}>
                                            {typeInfo?.label ?? goal.goalType}
                                        </Text>
                                    </View>
                                    <Text style={[S.caption, { color: C.primary, fontWeight: '700' }]}>
                                        {goal.completionRate}%
                                    </Text>
                                </View>

                                <Text style={[S.h5, { marginBottom: Spacing.sm, lineHeight: 21 }]} numberOfLines={2}>
                                    {goal.title}
                                </Text>

                                <View style={S.gaugeTrack}>
                                    {/* 💡 스타일 객체를 분리하지 않고 하나로 합쳐서 에러를 방지합니다. */}
                                    <View style={{ ...S.gaugeFill, width: calculatedWidth }} />
                                </View>

                                <Text style={[S.caption, { color: C.text100, fontWeight: '700', marginTop: Spacing.md }]}>
                                    {goal.daysRemaining > 0 ? `D-${goal.daysRemaining}` : '진행 중'}
                                </Text>

                                <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs, lineHeight: 16 }]} numberOfLines={3}>
                                    {goal.progressMessage}
                                </Text>
                            </View>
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
        </View>
    );
}

const styles = StyleSheet.create({
    section: { marginBottom: Spacing.xxxl },
    goalCard: { width: 180, minHeight: 210, borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, marginRight: Spacing.md },
    goalTypeBadge: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: Radius.sm, alignSelf: 'flex-start' },
});