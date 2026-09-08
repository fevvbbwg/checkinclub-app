import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import PixelIcon from '@components/pixel/PixelIcon';

interface Props {
    rate: number;
    label?: string;
}

export default function GoalProgressCar({ rate, label = '목표 도달률' }: Props) {
    const pct = Math.min(Math.max(Math.round(rate ?? 0), 0), 100);

    // 0 에서 목표치까지 달려간다
    const run = useSharedValue(0);
    // 달리는 동안 차가 살짝 들썩인다
    const bob = useSharedValue(0);

    useEffect(() => {
        run.value = withTiming(pct, { duration: 1000, easing: Easing.out(Easing.cubic) });
    }, [pct, run]);

    useEffect(() => {
        bob.value = withRepeat(
            withSequence(
                withTiming(-1.5, { duration: 380, easing: Easing.inOut(Easing.quad) }),
                withTiming(0, { duration: 380, easing: Easing.inOut(Easing.quad) }),
            ),
            -1,
            false,
        );
    }, [bob]);

    const fillStyle = useAnimatedStyle(() => ({ width: `${run.value}%` }));
    const carStyle = useAnimatedStyle(() => ({
        left: `${run.value}%`,
        transform: [{ translateY: bob.value }],
    }));

    return (
        <View style={styles.wrap}>
            <View style={styles.headRow}>
                <Text style={styles.label}>{label}</Text>
                <Text style={styles.pct}>
                    {pct}
                    <Text style={styles.pctUnit}>%</Text>
                </Text>
            </View>

            <View style={styles.track}>
                <View style={styles.trackBg} />
                <Animated.View style={[styles.fill, fillStyle]} />
                <Animated.View style={[styles.carWrap, carStyle]}>
                    <PixelIcon name="carLv2" size={28} />
                </Animated.View>
                <View style={styles.flag}>
                    <PixelIcon name="flag" size={17} tint="#3A342D" />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { marginTop: 4 },
    headRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 7 },
    label: { fontSize: 12, color: '#7E7568', fontFamily: 'Mona' },
    pct: { fontSize: 24, color: '#FF3048', fontFamily: 'Mona', lineHeight: 18 },
    pctUnit: { fontSize: 12, fontFamily: 'Mona' },
    track: { height: 34, justifyContent: 'center' },
    trackBg: { position: 'absolute', left: 0, right: 0, top: 20, height: 9, borderRadius: 999, backgroundColor: '#F5EDDD' },
    fill: { position: 'absolute', left: 0, top: 20, height: 9, borderRadius: 999, backgroundColor: '#FF3048' },
    carWrap: { position: 'absolute', top: 4, marginLeft: -14 },
    flag: { position: 'absolute', right: -2, top: 9 },
});
