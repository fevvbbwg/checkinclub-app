import React, { useEffect } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { R, V3 } from '@/constants/v3';

/** 매끈한 진행률 바. 도트 세그먼트(SegmentProgress)는 목표 상세 화면 전용으로 남겨둔다. */
export default function Bar({
    percent,
    height = 10,
    color = V3.red,
    track = V3.bgDeep,
    style,
}: {
    percent: number;
    height?: number;
    color?: string;
    track?: string;
    style?: ViewStyle;
}) {
    const clamped = Math.max(0, Math.min(100, percent || 0));
    const run = useSharedValue(0);

    useEffect(() => {
        run.value = withTiming(clamped, { duration: 800, easing: Easing.out(Easing.cubic) });
    }, [clamped, run]);

    const fill = useAnimatedStyle(() => ({ width: `${run.value}%` }));

    return (
        <View style={[styles.track, { height, backgroundColor: track, borderRadius: height / 2 }, style]}>
            <Animated.View style={[{ height, backgroundColor: color, borderRadius: height / 2 }, fill]} />
        </View>
    );
}

const styles = StyleSheet.create({
    track: { width: '100%', overflow: 'hidden', borderRadius: R.full },
});
