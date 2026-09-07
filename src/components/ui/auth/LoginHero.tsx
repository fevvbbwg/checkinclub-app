import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from 'react-native-reanimated';
import PixelIcon from '@components/pixel/PixelIcon';
import { useTheme } from '@/context/ThemeContext';

const SEGMENTS = 10;
const FILLED = 6;

export default function LoginHero({ width }: { width: number }) {
    const C = useTheme().theme.colors;
    const bob = useSharedValue(0);

    useEffect(() => {
        bob.value = withRepeat(
            withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.quad) }),
            -1,
            true,
        );
    }, []);

    const carStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: -4 * bob.value }],
    }));

    const carSize = Math.min(width * 0.40, 148);
    const flagSize = carSize * 0.40;

    return (
        <View style={[styles.wrap, { width }]}>
            <View style={styles.row}>
                <Animated.View style={carStyle}>
                    <PixelIcon name="car" size={carSize} tint={C.primary} />
                </Animated.View>
                <PixelIcon name="flagTall" size={flagSize} tint={C.text100} />
            </View>

            <View style={styles.track}>
                {Array.from({ length: SEGMENTS }).map((_, i) => (
                    <View
                        key={i}
                        style={[
                            styles.seg,
                            { backgroundColor: i < FILLED ? C.primary : C.gaugeTrack },
                        ]}
                    />
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        alignItems: 'center',
        gap: 18,
        paddingVertical: 4,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 14,
    },
    track: {
        flexDirection: 'row',
        gap: 3,
        alignSelf: 'center',
        width: '58%',
    },
    seg: {
        flex: 1,
        height: 7,
    },
});
