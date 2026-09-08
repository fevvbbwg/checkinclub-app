import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withSpring,
    withDelay,
    Easing,
    interpolate,
} from 'react-native-reanimated';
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

const GAUGE_W = 200;
const GAUGE_H = GAUGE_W / 2;
const THICKNESS = 14;

function SpeedometerGauge({ percent, primaryColor, trackColor }: { percent: number; primaryColor: string; trackColor: string }) {
    const progress = useSharedValue(0);

    useEffect(() => {
        const targetPercent = Math.min(Math.max(percent, 0), 100) / 100;
        
        progress.value = withDelay(
            300,
            withTiming(targetPercent, {
                duration: 1200,
                easing: Easing.out(Easing.cubic),
            })
        );
    }, [percent]);


    const needleStyle = useAnimatedStyle(() => ({
        transform: [
            { 
                rotate: `${interpolate(
                    withSpring(progress.value, { 
                        damping: 12, 
                        stiffness: 90,
                        mass: 0.8
                    }), 
                    [0, 1], [-90, 90]
                )}deg` 
            },
        ],
    }));

    const leftFillStyle = useAnimatedStyle(() => {
        const deg = interpolate(progress.value, [0, 0.5, 1], [0, 180, 180]);
        return { transform: [{ rotate: `${deg}deg` }] };
    });
    const rightFillStyle = useAnimatedStyle(() => {
        const deg = interpolate(progress.value, [0, 0.5, 1], [0, 0, 180]);
        return { transform: [{ rotate: `${deg}deg` }] };
    });

    return (
        <View style={{ alignItems: 'center', marginVertical: Spacing.md }}>
            <View style={{ width: GAUGE_W, height: GAUGE_H, overflow: 'hidden' }}>
                <View style={[gaugeStyles.fullCircle, { borderColor: trackColor }]} />

                <View style={[gaugeStyles.halfClipLeft, { overflow: 'hidden', position: 'absolute', top: 0, left: 0 }]}>
                    <Animated.View style={[gaugeStyles.halfArc, { borderColor: primaryColor }, leftFillStyle]} />
                </View>

                <View style={[gaugeStyles.halfClipRight, { overflow: 'hidden', position: 'absolute', top: 0, left: GAUGE_W / 2 }]}>
                    <Animated.View style={[gaugeStyles.halfArcRight, { borderColor: primaryColor }, rightFillStyle]} />
                </View>

                <Animated.View
                    style={[
                        gaugeStyles.needle,
                        { backgroundColor: primaryColor },
                        needleStyle,
                    ]}
                />

                <View style={[gaugeStyles.centerDot, { backgroundColor: primaryColor }]} />
            </View>

            <Text style={[gaugeStyles.percentText, { color: primaryColor }]}>
                {percent}%
            </Text>
            <Text style={gaugeStyles.labelText}>오늘 완주율</Text>
        </View>
    );
}

const gaugeStyles = StyleSheet.create({
    fullCircle: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: GAUGE_W,
        height: GAUGE_W,
        borderRadius: GAUGE_W / 2,
        borderWidth: THICKNESS,
    },
    halfClipLeft: {
        width: GAUGE_W / 2,
        height: GAUGE_H,
    },
    halfArc: {
        width: GAUGE_W,
        height: GAUGE_W,
        borderRadius: GAUGE_W / 2,
        borderWidth: THICKNESS,
        transformOrigin: `${GAUGE_W / 2}px ${GAUGE_W / 2}px`,
    },
    halfClipRight: {
        width: GAUGE_W / 2,
        height: GAUGE_H,
    },
    halfArcRight: {
        width: GAUGE_W,
        height: GAUGE_W,
        borderRadius: GAUGE_W / 2,
        borderWidth: THICKNESS,
        marginLeft: -GAUGE_W / 2,
        transformOrigin: `${GAUGE_W / 2}px ${GAUGE_W / 2}px`,
    },
    needle: {
        position: 'absolute',
        bottom: 0,
        left: GAUGE_W / 2 - 2,
        width: 4,
        height: GAUGE_H - 20,
        borderRadius: 6,
        transformOrigin: 'bottom center',
    },
    centerDot: {
        position: 'absolute',
        bottom: -6,
        left: GAUGE_W / 2 - 8,
        width: 16,
        height: 16,
        borderRadius: 8,
    },
    percentText: {
        fontSize: 24,
        fontWeight: '400',
        marginTop: -4,
    },
    labelText: {
        fontSize: 12,
        color: '#9AA5BD',
        marginTop: 2,
    },
});

export default function TodayRaceSummary({
    energy,
    currentStreak,
    totalDistance,
    completedCount,
    pendingCount,
    completionPercent,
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
                <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                    <View style={S.rowCenter}>
                        <Ionicons name="speedometer-outline" size={18} color={C.primary} />
                        <Text style={[S.h5, { marginLeft: Spacing.sm }]}>오늘의 레이스 요약</Text>
                    </View>
                    <View style={[styles.energyBadge, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                        <Ionicons name="flash" size={13} color={RacingTheme.energyColor(energy ?? 100)} />
                        <Text style={[S.caption, { color: RacingTheme.energyColor(energy ?? 100), marginLeft: Spacing.xs, fontWeight: '400' }]}>
                            {energy ?? 100}
                        </Text>
                    </View>
                </View>

                <SpeedometerGauge
                    percent={completionPercent}
                    primaryColor={C.primary}
                    trackColor={C.gaugeTrack}
                />

                <View style={styles.summaryGrid}>
                    <View style={[styles.summaryItem, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                        <Text style={[styles.summaryValue, { color: C.primary }]}>{currentStreak ?? 0}</Text>
                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>연속 완주</Text>
                    </View>
                    <View style={[styles.summaryItem, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                        <Text style={[styles.summaryValue, { color: C.primary }]}>{totalDistance ?? 0}</Text>
                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>누적 거리</Text>
                    </View>
                    <View style={[styles.summaryItem, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                        <Text style={[styles.summaryValue, { color: C.primary }]}>{completedCount}</Text>
                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>오늘 완료</Text>
                    </View>
                    <View style={[styles.summaryItem, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                        <Text style={[styles.summaryValue, { color: C.primary }]}>{pendingCount}</Text>
                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>남은 체크인</Text>
                    </View>
                </View>

                <Text style={[S.caption, { color: C.text400, marginTop: Spacing.md, textAlign: 'center' }]}>
                    {completedCount} / {completedCount + pendingCount} 체크인 완료
                </Text>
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
        borderWidth: 1.5,
        padding: Spacing.lg,
    },
    energyBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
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
        borderWidth: 1.5,
        borderRadius: Radius.lg,
        paddingVertical: Spacing.lg,
        alignItems: 'center',
    },
    summaryValue: {
        fontSize: 24,
        fontWeight: '400',
    },
});
