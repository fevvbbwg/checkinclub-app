import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, RacingTheme, Spacing } from '@/constants/theme';

interface TodayRaceSummaryProps {
    energy: number;
    currentStreak: number;
    totalDistance: number;
    completedCount: number;
    pendingCount: number;
    completionPercent: number;
    getGaugeWidth: (percent: number) => string | number;
}

export default function TodayRaceSummary({
                                             energy,
                                             currentStreak,
                                             totalDistance,
                                             completedCount,
                                             pendingCount,
                                             completionPercent,
                                             getGaugeWidth,
                                         }: TodayRaceSummaryProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View style={styles.section}>
            <View
                style={[
                    styles.heroCard,
                    { backgroundColor: C.bg300, borderColor: C.border100 },
                    theme.shadows.card,
                ]}
            >
                <View style={[S.rowBetween, { marginBottom: Spacing.lg }]}>
                    <View style={S.rowCenter}>
                        <Ionicons name="speedometer-outline" size={18} color={C.primary} />
                        <Text style={[S.h5, { marginLeft: Spacing.sm }]}>오늘의 레이스 요약</Text>
                    </View>

                    <View
                        style={[
                            styles.energyBadge,
                            { backgroundColor: C.bg400, borderColor: C.border100 },
                        ]}
                    >
                        <Ionicons
                            name="flash"
                            size={13}
                            color={RacingTheme.energyColor(energy ?? 100)}
                        />
                        <Text
                            style={[
                                S.caption,
                                {
                                    color: RacingTheme.energyColor(energy ?? 100),
                                    marginLeft: Spacing.xs,
                                    fontWeight: '700',
                                },
                            ]}
                        >
                            {energy ?? 100}
                        </Text>
                    </View>
                </View>

                <View style={styles.summaryGrid}>
                    <View
                        style={[
                            styles.summaryItem,
                            { backgroundColor: C.bg400, borderColor: C.border100 },
                        ]}
                    >
                        <Text style={[styles.summaryValue, { color: C.primary }]}>
                            {currentStreak ?? 0}
                        </Text>
                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                            연속 완주
                        </Text>
                    </View>

                    <View
                        style={[
                            styles.summaryItem,
                            { backgroundColor: C.bg400, borderColor: C.border100 },
                        ]}
                    >
                        <Text style={[styles.summaryValue, { color: C.primary }]}>
                            {totalDistance ?? 0}
                        </Text>
                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                            누적 거리
                        </Text>
                    </View>

                    <View
                        style={[
                            styles.summaryItem,
                            { backgroundColor: C.bg400, borderColor: C.border100 },
                        ]}
                    >
                        <Text style={[styles.summaryValue, { color: C.primary }]}>
                            {completedCount}
                        </Text>
                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                            오늘 완료
                        </Text>
                    </View>

                    <View
                        style={[
                            styles.summaryItem,
                            { backgroundColor: C.bg400, borderColor: C.border100 },
                        ]}
                    >
                        <Text style={[styles.summaryValue, { color: C.primary }]}>
                            {pendingCount}
                        </Text>
                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                            남은 체크인
                        </Text>
                    </View>
                </View>

                <View style={{ marginTop: Spacing.xl }}>
                    <View style={[S.rowBetween, { marginBottom: Spacing.sm }]}>
                        <Text style={[S.caption, { color: C.text300 }]}>오늘 진행률</Text>
                        <Text style={[S.caption, { color: C.primary, fontWeight: '700' }]}>
                            {completionPercent}%
                        </Text>
                    </View>
                    <View style={S.gaugeTrack}>
                        <View
                            style={[
                                S.gaugeFill,
                                { width: getGaugeWidth(completionPercent) },
                            ]}
                        />
                    </View>
                    <Text style={[S.caption, { color: C.text400, marginTop: Spacing.sm }]}>
                        {completedCount} / {completedCount + pendingCount} 체크인 완료
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    section: {
        marginBottom: Spacing.xxxl,
    },
    heroCard: {
        borderRadius: Radius.xl,
        borderWidth: 1,
        padding: Spacing.lg,
    },
    energyBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
    },
    summaryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    summaryItem: {
        width: '48%',
        borderWidth: 1,
        borderRadius: Radius.lg,
        paddingVertical: Spacing.lg,
        alignItems: 'center',
    },
    summaryValue: {
        fontSize: 24,
        fontWeight: '700',
    },
});
