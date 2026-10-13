import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Animated, {
    useAnimatedRef,
    useAnimatedScrollHandler,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import OnboardingSlide, { OnboardingSlideProps } from './OnboardingSlide';
import Button from '@components/v4/Button';
import Press from '@components/v4/Press';
import { Spring, T, V4 } from '@/constants/v4';

const { width: SW } = Dimensions.get('window');

interface OnboardingSwiperProps {
    slides: Omit<OnboardingSlideProps, 'isActive' | 'index' | 'scrollX'>[];
    onFinish: () => void;
}

/** 지금 장의 점만 길쭉해지고, 길이가 스프링으로 늘었다 줄어든다 */
function PageDot({ on }: { on: boolean }) {
    const w = useSharedValue(on ? 22 : 7);
    useEffect(() => {
        w.value = withSpring(on ? 22 : 7, Spring.bouncy);
    }, [on, w]);
    const st = useAnimatedStyle(() => ({ width: w.value }));
    return <Animated.View style={[styles.dot, on && styles.dotOn, st]} />;
}

export default function OnboardingSwiper({ slides, onFinish }: OnboardingSwiperProps) {
    const scrollRef = useAnimatedRef<Animated.ScrollView>();
    const scrollX = useSharedValue(0);
    const [active, setActive] = useState(0);
    const last = active === slides.length - 1;
    const activeRef = useRef(0);

    const onScroll = useAnimatedScrollHandler((e) => {
        scrollX.value = e.contentOffset.x;
    });

    const onMomentumEnd = (x: number) => {
        const idx = Math.round(x / SW);
        activeRef.current = idx;
        setActive(idx);
    };

    const next = () => {
        if (last) { onFinish(); return; }
        const to = activeRef.current + 1;
        scrollRef.current?.scrollTo({ x: to * SW, animated: true });
        activeRef.current = to;
        setActive(to);
    };

    return (
        <View style={styles.container}>
            {!last && (
                <Press scale={0.92} haptic="none" onPress={onFinish} style={styles.skip}>
                    <Text style={styles.skipText}>건너뛰기</Text>
                </Press>
            )}

            <Animated.ScrollView
                ref={scrollRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={onScroll}
                scrollEventThrottle={16}
                onMomentumScrollEnd={(e) => onMomentumEnd(e.nativeEvent.contentOffset.x)}
                style={styles.scroll}
            >
                {slides.map((slide, index) => (
                    <OnboardingSlide
                        key={index}
                        {...slide}
                        index={index}
                        scrollX={scrollX}
                        isActive={active === index}
                    />
                ))}
            </Animated.ScrollView>

            <View style={styles.dots}>
                {slides.map((_, i) => <PageDot key={i} on={i === active} />)}
            </View>

            <View style={styles.cta}>
                <Button
                    label={last ? '체크인 클럽 시작하기' : '다음'}
                    icon={last ? 'checkmark' : 'arrow-forward'}
                    variant={last ? 'primary' : 'secondary'}
                    onPress={next}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    skip: { position: 'absolute', top: 0, right: 20, zIndex: 5, paddingVertical: 8, paddingHorizontal: 4 },
    skipText: { ...T.small, color: V4.ink3 },
    scroll: { flex: 1 },
    dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, paddingVertical: 18 },
    dot: { height: 7, borderRadius: 4, backgroundColor: V4.surface2 },
    dotOn: { backgroundColor: V4.red },
    cta: { paddingHorizontal: 24, paddingBottom: 8 },
});
