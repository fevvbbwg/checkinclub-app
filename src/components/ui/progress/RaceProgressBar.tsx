import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withRepeat,
    withSequence,
    withTiming,
    Easing,
    runOnJS,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

const CAR_W = 38;
const CAR_H = 22;
const TRACK_H = 12;

function CheckerFlag({ size = 28 }: { size?: number }) {
    const cell = size / 4;
    const cells = Array.from({ length: 16 }, (_, i) => {
        const row = Math.floor(i / 4);
        const col = i % 4;
        const black = (row + col) % 2 === 0;
        return { i, black };
    });
    return (
        <View style={{
            width: size, height: size,
            flexDirection: 'row', flexWrap: 'wrap',
            borderRadius: size / 2, overflow: 'hidden',
            borderWidth: 2, borderColor: '#555',
            shadowColor: '#000', shadowOpacity: 0.5,
            shadowRadius: 4, shadowOffset: { width: 0, height: 1 },
            elevation: 4,
        }}>
            {cells.map(({ i, black }) => (
                <View key={i} style={{ width: cell, height: cell, backgroundColor: black ? '#111111' : '#FFFFFF' }} />
            ))}
        </View>
    );
}

function RacingCar({ color }: { color: string }) {
    return (
        <View style={carStyles.car}>
            <View style={[carStyles.body, { backgroundColor: color }]}>
                <View style={carStyles.windshield} />
                <View style={carStyles.intake} />
            </View>
            <View style={[carStyles.spoilerFront, { backgroundColor: color }]} />
            <View style={[carStyles.spoilerRear, { backgroundColor: color }]} />
            <View style={[carStyles.wheelFront, { borderColor: color }]}>
                <View style={[carStyles.hubcap, { backgroundColor: color }]} />
            </View>
            <View style={[carStyles.wheelRear, { borderColor: color }]}>
                <View style={[carStyles.hubcap, { backgroundColor: color }]} />
            </View>
            <View style={carStyles.exhaustRow}>
                <View style={[carStyles.flame1, { backgroundColor: '#FF6B00' }]} />
                <View style={[carStyles.flame2, { backgroundColor: '#F39B28' }]} />
            </View>
        </View>
    );
}

const carStyles = StyleSheet.create({
    car: { width: CAR_W, height: CAR_H, position: 'relative' },
    body: {
        position: 'absolute', left: 6, top: 3, right: 2, height: 11,
        borderRadius: 6, borderTopLeftRadius: 2, borderTopRightRadius: 6,
    },
    windshield: {
        position: 'absolute', right: 5, top: 1, width: 9, height: 7,
        backgroundColor: 'rgba(180,230,255,0.7)', borderRadius: 6,
    },
    intake: {
        position: 'absolute', left: 6, top: 3, width: 5, height: 3,
        backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 1,
    },
    spoilerFront: { position: 'absolute', right: 0, top: 9, width: 4, height: 3, borderRadius: 1, opacity: 0.85 },
    spoilerRear:  { position: 'absolute', left: 4, top: 9, width: 3, height: 4, borderRadius: 1, opacity: 0.75 },
    wheelFront: {
        position: 'absolute', right: 3, bottom: 0, width: 9, height: 9,
        borderRadius: 6, borderWidth: 2, backgroundColor: '#1a1a1a',
    },
    wheelRear: {
        position: 'absolute', left: 6, bottom: 0, width: 10, height: 10,
        borderRadius: 6, borderWidth: 2, backgroundColor: '#1a1a1a',
    },
    hubcap: { position: 'absolute', top: 2, left: 2, width: 3, height: 3, borderRadius: 6, opacity: 0.6 },
    exhaustRow: { position: 'absolute', left: 0, bottom: 4, flexDirection: 'row', gap: 1 },
    flame1: { width: 5, height: 4, borderRadius: 6, opacity: 0.9 },
    flame2: { width: 3, height: 3, borderRadius: 1.5, opacity: 0.7 },
});

interface RaceProgressBarProps {
    rate: number;
    accentColor: string;
}

export default function RaceProgressBar({ rate, accentColor }: RaceProgressBarProps) {
    const [trackWidth, setTrackWidth] = useState(0);
    const isComplete = rate >= 100;

    const carX    = useSharedValue(0);
    const bounceY = useSharedValue(0);
    const jumpY   = useSharedValue(0);
    const flagScale = useSharedValue(1);

    useEffect(() => {
        if (trackWidth <= 0) return;
        const maxX   = trackWidth - CAR_W;
        const target = Math.max(0, Math.min((rate / 100) * trackWidth - CAR_W / 2, maxX));
        carX.value   = withSpring(target, { damping: 16, stiffness: 80 });
    }, [rate, trackWidth]);

    useEffect(() => {
        if (isComplete) return;
        bounceY.value = withRepeat(
            withSequence(
                withTiming(-2, { duration: 180, easing: Easing.out(Easing.quad) }),
                withTiming(0,  { duration: 180, easing: Easing.in(Easing.quad) }),
            ),
            -1,
            false,
        );
    }, [isComplete]);

    useEffect(() => {
        if (!isComplete) return;
        bounceY.value = withTiming(0, { duration: 100 });
        jumpY.value = withRepeat(
            withSequence(
                withTiming(-14, { duration: 220, easing: Easing.out(Easing.quad) }),
                withTiming(0,   { duration: 260, easing: Easing.bounce }),
                withTiming(0,   { duration: 300 }),
            ),
            -1,
            false,
        );
        flagScale.value = withRepeat(
            withSequence(
                withTiming(1.25, { duration: 300, easing: Easing.out(Easing.quad) }),
                withTiming(1,    { duration: 300, easing: Easing.in(Easing.quad) }),
            ),
            -1,
            false,
        );
    }, [isComplete]);

    const carStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: carX.value },
            { translateY: isComplete ? jumpY.value : bounceY.value },
        ],
    }));

    const flagStyle = useAnimatedStyle(() => ({
        transform: [{ scale: isComplete ? flagScale.value : 1 }],
    }));

    const onLayout = (e: LayoutChangeEvent) => setTrackWidth(e.nativeEvent.layout.width);

    return (
        <View style={styles.wrapper}>
            <Text style={[styles.pct, { color: isComplete ? '#F39B28' : accentColor }]}>
                {Math.round(rate)}%
            </Text>

            <View style={styles.trackWrap}>
                <View style={styles.carLayer} pointerEvents="none">
                    <Animated.View style={[{ position: 'absolute' }, carStyle]}>
                        <RacingCar color={isComplete ? '#F39B28' : accentColor} />
                    </Animated.View>
                </View>

                <View
                    style={[
                        styles.track,
                        { backgroundColor: isComplete ? '#F39B2825' : accentColor + '25' },
                    ]}
                    onLayout={onLayout}
                >
                    <View style={styles.dashes}>
                        {Array.from({ length: 14 }).map((_, i) => (
                            <View
                                key={i}
                                style={[
                                    styles.dash,
                                    { backgroundColor: isComplete ? '#F39B2850' : accentColor + '50' },
                                ]}
                            />
                        ))}
                    </View>
                    <View
                        style={[
                            styles.fill,
                            {
                                width: `${Math.min(rate, 100)}%` as any,
                                backgroundColor: isComplete ? '#F39B2880' : accentColor + '60',
                            },
                        ]}
                    />
                </View>
            </View>

            <Animated.View style={flagStyle}>
                {isComplete ? (
                    <CheckerFlag size={22} />
                ) : (
                    <View style={[styles.flag, { backgroundColor: accentColor + '20', borderColor: accentColor + '55' }]}>
                        <Ionicons name="flag" size={11} color={accentColor} />
                    </View>
                )}
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 8,
        marginBottom: 4,
    },
    pct: {
        fontSize: 12,
        fontWeight: '400',
        minWidth: 34,
        textAlign: 'right',
    },
    trackWrap: {
        flex: 1,
        height: CAR_H + 4,
        justifyContent: 'flex-end',
    },
    carLayer: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: TRACK_H + 1,
        height: CAR_H,
    },
    track: {
        height: TRACK_H,
        borderRadius: TRACK_H / 2,
        overflow: 'hidden',
        justifyContent: 'center',
    },
    dashes: {
        position: 'absolute',
        left: 4,
        right: 4,
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
    },
    dash: {
        width: 5,
        height: 2,
        borderRadius: 1,
    },
    fill: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        borderRadius: TRACK_H / 2,
    },
    flag: {
        width: 22,
        height: 22,
        borderRadius: 18,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
