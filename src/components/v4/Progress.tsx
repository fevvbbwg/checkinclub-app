import React, { useEffect } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Spring, V4 } from '@/constants/v4';

let seq = 0;

/** 진행률 바. 처음 그려질 때 0 에서 스프링으로 차오른다. */
export default function Progress({
    percent,
    height = 8,
    delay = 0,
    track = V4.surface2,
    style,
}: {
    percent: number;
    height?: number;
    delay?: number;
    track?: string;
    style?: StyleProp<ViewStyle>;
}) {
    const id = React.useMemo(() => `v4bar${seq++}`, []);
    const clamped = Math.max(0, Math.min(100, percent || 0));
    const w = useSharedValue(0);

    useEffect(() => {
        w.value = withDelay(delay, withSpring(clamped, Spring.gentle));
    }, [clamped, delay, w]);

    const fill = useAnimatedStyle(() => ({ width: `${Math.max(0, w.value)}%` }));

    return (
        <View style={[styles.track, { height, borderRadius: height / 2, backgroundColor: track }, style]}>
            <Animated.View style={[styles.fill, { borderRadius: height / 2 }, fill]}>
                <Svg width="100%" height="100%" preserveAspectRatio="none">
                    <Defs>
                        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
                            <Stop offset="0" stopColor={V4.red} />
                            <Stop offset="1" stopColor={V4.coral} />
                        </LinearGradient>
                    </Defs>
                    <Rect width="100%" height="100%" fill={`url(#${id})`} />
                </Svg>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    track: { width: '100%', overflow: 'hidden' },
    fill: { height: '100%', overflow: 'hidden' },
});
