import React, { useEffect } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import PixelIcon from '@components/pixel/PixelIcon';

const FLAG_INK = '#3D4A68';

const SEG_W = 7;
const SEG_GAP = 2;

interface SegmentProgressProps {
    percent: number;
    color?: string;
    height?: number;
    style?: ViewStyle;
    /** 레이스 바에서만 켠다 — 채워진 끝에 자동차, 오른쪽 끝에 체커 깃발 */
    racer?: boolean;
}

export default function SegmentProgress({
    percent,
    color = '#E8192C',
    height = 11,
    style,
    racer = false,
}: SegmentProgressProps) {
    const clamped = Math.max(0, Math.min(percent, 100));
    const inner = height - 6;

    // 0 에서 목표치까지 달려간다
    const run = useSharedValue(0);
    // 달리는 동안 차가 살짝 들썩인다
    const bob = useSharedValue(0);

    useEffect(() => {
        run.value = withTiming(clamped, { duration: 900, easing: Easing.out(Easing.cubic) });
    }, [clamped, run]);

    useEffect(() => {
        if (!racer) return;
        bob.value = withRepeat(
            withSequence(
                withTiming(-1.5, { duration: 380, easing: Easing.inOut(Easing.quad) }),
                withTiming(0, { duration: 380, easing: Easing.inOut(Easing.quad) }),
            ),
            -1,
            false,
        );
    }, [racer, bob]);

    const fillStyle = useAnimatedStyle(() => ({ width: `${run.value}%` }));
    const carStyle = useAnimatedStyle(() => ({
        left: `${run.value}%`,
        transform: [{ translateY: bob.value }],
    }));

    const bar = (
        <View style={[styles.track, { height, borderRadius: height / 2 + 1 }, racer ? null : style]}>
            <Animated.View style={[styles.fill, { height: inner }, fillStyle]}>
                {Array.from({ length: 60 }).map((_, i) => (
                    <View
                        key={i}
                        style={{ width: SEG_W, height: inner, marginRight: SEG_GAP, backgroundColor: color }}
                    />
                ))}
            </Animated.View>
        </View>
    );

    if (!racer) return bar;

    // 자동차가 바 위로 올라타므로 위쪽 여백을 따로 둔다
    return (
        <View style={[{ height: height + 19 }, style]}>
            <View style={[styles.racerBar, { bottom: 8 }]}>{bar}</View>
            <Animated.View style={[styles.car, carStyle]}>
                <PixelIcon name="carLv2" size={24} />
            </Animated.View>
            <View style={styles.flag}>
                <PixelIcon name="flag" size={17} tint={FLAG_INK} />
            </View>
        </View>
    );
}

interface SegmentMaskProps {
    segments?: number;
    gap?: number;
    color?: string;
}

export function SegmentMask({ segments = 18, gap = 3, color = 'rgba(249, 242, 228, 0.92)' }: SegmentMaskProps) {
    return (
        <View style={[StyleSheet.absoluteFill, styles.mask]} pointerEvents="none">
            {Array.from({ length: segments - 1 }).map((_, i) => (
                <View key={i} style={styles.maskCell}>
                    <View style={{ width: gap, height: '100%', backgroundColor: color }} />
                </View>
            ))}
            <View style={styles.maskCell} />
        </View>
    );
}

const styles = StyleSheet.create({
    track: {
        padding: 3,
        backgroundColor: 'rgba(120, 104, 78, 0.15)',
        overflow: 'hidden',
    },
    fill: {
        flexDirection: 'row',
        overflow: 'hidden',
    },
    racerBar: { position: 'absolute', left: 0, right: 0 },
    car: { position: 'absolute', bottom: 1, marginLeft: -12 },
    flag: { position: 'absolute', right: -2, bottom: 5 },
    mask: {
        flexDirection: 'row',
    },
    maskCell: {
        flex: 1,
        alignItems: 'flex-end',
    },
});
