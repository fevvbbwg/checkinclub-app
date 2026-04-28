import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/context/ThemeContext';
import HappyCar from '../../../assets/characters/01_happy_car.svg';

const { width: SW } = Dimensions.get('window');

const CAR_W = 96;
const CAR_H = 82;
const CAR_BOTTOM_INSET = Math.round(CAR_H * (1 - 181 / 220));
const ROAD_H = 52;
const TRACK_H = CAR_H + ROAD_H - CAR_BOTTOM_INSET;

const DRIVE_MS = 2400;

export default function AppLoadingScreen() {
    const colors = useColors();

    const carX      = useSharedValue(-CAR_W - 20);
    const carBounce = useSharedValue(0);
    const dashX     = useSharedValue(0);
    const d1        = useSharedValue(0.25);
    const d2        = useSharedValue(0.25);
    const d3        = useSharedValue(0.25);

    useEffect(() => {
        carX.value = withRepeat(
            withTiming(SW + CAR_W + 20, { duration: DRIVE_MS, easing: Easing.linear }),
            -1, false,
        );

        carBounce.value = withRepeat(
            withSequence(
                withTiming(-4, { duration: 210, easing: Easing.out(Easing.sin) }),
                withTiming(0,  { duration: 210, easing: Easing.in(Easing.sin) }),
            ),
            -1, false,
        );

        dashX.value = withRepeat(
            withTiming(-48, { duration: 560, easing: Easing.linear }),
            -1, false,
        );

        const dotSeq = withSequence(
            withTiming(1,    { duration: 330 }),
            withTiming(0.25, { duration: 330 }),
            withTiming(0.25, { duration: 660 }),
        );
        d1.value = withRepeat(dotSeq, -1);
        d2.value = withDelay(330, withRepeat(dotSeq, -1));
        d3.value = withDelay(660, withRepeat(dotSeq, -1));
    }, []);

    const carStyle       = useAnimatedStyle(() => ({ transform: [{ translateX: carX.value }, { translateY: carBounce.value }] }));
    const speedLineStyle = useAnimatedStyle(() => ({ transform: [{ translateX: carX.value - 90 }] }));
    const dashStyle      = useAnimatedStyle(() => ({ transform: [{ translateX: dashX.value }] }));
    const d1Style        = useAnimatedStyle(() => ({ opacity: d1.value }));
    const d2Style        = useAnimatedStyle(() => ({ opacity: d2.value }));
    const d3Style        = useAnimatedStyle(() => ({ opacity: d3.value }));

    return (
        <View style={[styles.root, { backgroundColor: colors.bg100 }]}>
            <View style={[styles.glow, { backgroundColor: colors.primaryGlow }]} />

            <View style={styles.logoArea}>
                <View style={[styles.logoRing, { borderColor: colors.primaryBorder }]}>
                    <View style={[styles.logoCircle, {
                        backgroundColor: colors.bg200,
                        borderColor: colors.primary,
                    }]}>
                        <Ionicons name="car-sport-outline" size={40} color={colors.primary} />
                    </View>
                </View>

                <Text style={styles.appName}>
                    <Text style={{ color: colors.primary }}>{'CHECK-IN\n'}</Text>
                    <Text style={{ color: colors.text100 }}>CLUB</Text>
                </Text>
            </View>

            <View style={[styles.trackSection, { width: SW }]}>

                <Animated.View style={[styles.speedLines, speedLineStyle]}>
                    <View style={[styles.sl, styles.sl1, { backgroundColor: colors.primary + '55' }]} />
                    <View style={[styles.sl, styles.sl2, { backgroundColor: colors.primary + '35' }]} />
                    <View style={[styles.sl, styles.sl3, { backgroundColor: colors.primaryBorder }]} />
                </Animated.View>

                <Animated.View style={[styles.car, carStyle]}>
                    <HappyCar width={CAR_W} height={CAR_H} />
                </Animated.View>

                <View style={[styles.road, { backgroundColor: colors.bg400 }]}>
                    <View style={[styles.roadEdge, { top: 0, backgroundColor: colors.border100 }]} />

                    <View style={styles.dashClip}>
                        <Animated.View style={[styles.dashRow, dashStyle]}>
                            {Array.from({ length: 18 }).map((_, i) => (
                                <View key={i} style={[styles.dash, { backgroundColor: colors.border300 }]} />
                            ))}
                        </Animated.View>
                    </View>

                    <View style={[styles.roadEdge, { bottom: 0, backgroundColor: colors.border100 }]} />
                </View>
            </View>

            <View style={styles.loadingRow}>
                <Text style={[styles.loadingText, { color: colors.text400 }]}>잠시만요</Text>
                {[d1Style, d2Style, d3Style].map((s, i) => (
                    <Animated.View key={i} style={[styles.dot, s]}>
                        <View style={[styles.dotInner, { backgroundColor: colors.primary }]} />
                    </Animated.View>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    glow: {
        position: 'absolute',
        width: 320,
        height: 320,
        borderRadius: 160,
        top: '20%',
        alignSelf: 'center',
    },

    logoArea: {
        alignItems: 'center',
        marginBottom: 72,
    },
    logoRing: {
        width: 88,
        height: 88,
        borderRadius: 44,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    logoCircle: {
        width: 68,
        height: 68,
        borderRadius: 34,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    appName: {
        fontFamily: 'SB어그로M',
        fontSize: 30,
        textAlign: 'center',
        lineHeight: 40,
        letterSpacing: 0.5,
    },

    trackSection: {
        height: TRACK_H,
        overflow: 'hidden',
    },
    car: {
        position: 'absolute',
        bottom: ROAD_H - CAR_BOTTOM_INSET,
        left: 0,
        zIndex: 10,
    },
    speedLines: {
        position: 'absolute',
        bottom: ROAD_H - CAR_BOTTOM_INSET + 20,
        left: 0,
        zIndex: 9,
        gap: 6,
    },
    sl: {
        height: 4,
        borderRadius: 2,
    },
    sl1: { width: 46 },
    sl2: { width: 30, marginLeft: 6 },
    sl3: { width: 18, marginLeft: 14 },
    road: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: ROAD_H,
        justifyContent: 'center',
        overflow: 'hidden',
    },
    roadEdge: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 3,
    },
    dashClip: {
        overflow: 'hidden',
        height: 6,
    },
    dashRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingLeft: 0,
    },
    dash: {
        width: 28,
        height: 5,
        borderRadius: 2.5,
        marginHorizontal: 10,
    },

    loadingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 44,
        gap: 6,
    },
    loadingText: {
        fontFamily: '이서윤체',
        fontSize: 14,
        marginRight: 2,
    },
    dot: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    dotInner: {
        width: 7,
        height: 7,
        borderRadius: 3.5,
    },
});
