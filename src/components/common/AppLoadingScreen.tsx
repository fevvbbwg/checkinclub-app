import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import Aura from '@components/v4/Aura';
import Supervisor from '@components/supervisor/Supervisor';
import { useSupervisor } from '@/context/SupervisorContext';
import { Ease, Spring, T, V4 } from '@/constants/v4';

/**
 * 앱이 열릴 때의 첫 장면 — Arc Search 의 Intro Splash Wink.
 * 내 감독관이 튀어나와 자리를 잡고, 기다리는 동안 가끔 한쪽으로 찡긋한다.
 */
export default function AppLoadingScreen() {
    const { supervisor } = useSupervisor();
    const pop = useSharedValue(0);
    const wink = useSharedValue(0);
    const word = useSharedValue(0);

    useEffect(() => {
        pop.value = withSpring(1, Spring.bouncy);
        word.value = withDelay(180, withTiming(1, { duration: 420, easing: Ease.out }));
        // 찡긋: 짧게 눌렸다가 기울며 튕긴다. 쉬는 시간이 길어야 '살아 있다' 로 보인다
        wink.value = withDelay(
            700,
            withRepeat(
                withSequence(
                    withTiming(1, { duration: 120 }),
                    withSpring(0, Spring.bouncy),
                    withTiming(0, { duration: 1400 }),
                ),
                -1,
                false,
            ),
        );
    }, [pop, wink, word]);

    const tile = useAnimatedStyle(() => ({
        opacity: Math.min(1, pop.value * 1.6),
        transform: [
            { scale: 0.4 + 0.6 * pop.value },
            { rotate: `${-8 * wink.value}deg` },
            { scaleY: 1 - 0.14 * wink.value },
        ],
    }));

    const wordStyle = useAnimatedStyle(() => ({
        opacity: word.value,
        transform: [{ translateY: 10 * (1 - word.value) }],
    }));

    return (
        <View style={styles.root}>
            <Aura height={420} />
            <Animated.View style={tile}>
                <Supervisor config={supervisor} size={124} interactive={false} glow={0.8} />
            </Animated.View>
            <Animated.View style={wordStyle}>
                <Text style={styles.word}>
                    <Text style={{ color: V4.red }}>CheckIn</Text>Club
                </Text>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: V4.bg, gap: 22 },
    word: { ...T.title, color: V4.ink },
});
