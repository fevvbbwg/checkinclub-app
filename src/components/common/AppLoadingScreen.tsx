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
import Kart from '@components/race/Kart';
import CheckerFlag from '@components/race/CheckerFlag';
import { RACERS } from '@components/supervisor/config';
import { Ease, Spring, T, V4 } from '@/constants/v4';

/**
 * 앱이 열릴 때의 첫 장면 — 카트가 튀어나와 자리를 잡고 제자리에서 달린다.
 * 기다리는 동안 가끔 앞코를 들썩이고, 뒤에서 체커 깃발이 펄럭인다.
 * 로그인 전에도 뜨는 화면이라 '내 감독관' 대신 일반 레이서가 탄다.
 */
export default function AppLoadingScreen() {
    const pop = useSharedValue(0);
    const wink = useSharedValue(0);
    const word = useSharedValue(0);

    useEffect(() => {
        pop.value = withSpring(1, Spring.bouncy);
        word.value = withDelay(180, withTiming(1, { duration: 420, easing: Ease.out }));
        // 앞코 들썩: 짧게 들렸다가 튕기며 내려온다. 쉬는 시간이 길어야 '살아 있다' 로 보인다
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
            { rotate: `${-6 * wink.value}deg` },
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
                <CheckerFlag size={46} style={styles.flag} />
                <Kart driver={RACERS[0]} level={6} width={170} />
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
    flag: { position: 'absolute', right: -18, top: -24 },
    root: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: V4.page, gap: 22 },
    word: { ...T.title, color: V4.ink },
});
