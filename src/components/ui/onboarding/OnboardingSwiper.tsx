import React, { useRef, useState } from 'react';
import {
    Dimensions,
    NativeScrollEvent,
    NativeSyntheticEvent,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Text,
    View,
} from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import { useColors } from '@/context/ThemeContext';
import OnboardingSlide, { OnboardingSlideProps } from './OnboardingSlide';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingSwiperProps {
    slides: Omit<OnboardingSlideProps, 'isActive'>[];
    onFinish: () => void;
}

export default function OnboardingSwiper({ slides, onFinish }: OnboardingSwiperProps) {
    const colors = useColors();
    const scrollRef = useRef<ScrollView>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const ctaOpacity = useSharedValue(0);
    const ctaTranslateY = useSharedValue(20);

    const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
        if (idx !== activeIndex) {
            setActiveIndex(idx);
            if (idx === slides.length - 1) {
                ctaOpacity.value = withSpring(1, { damping: 16 });
                ctaTranslateY.value = withSpring(0, { damping: 16 });
            } else {
                ctaOpacity.value = withSpring(0, { damping: 20 });
                ctaTranslateY.value = withSpring(20, { damping: 20 });
            }
        }
    };

    const ctaStyle = useAnimatedStyle(() => ({
        opacity: ctaOpacity.value,
        transform: [{ translateY: ctaTranslateY.value }],
    }));

    return (
        <View style={styles.container}>
            <ScrollView
                ref={scrollRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleScroll}
                scrollEventThrottle={16}
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
            >
                {slides.map((slide, index) => (
                    <OnboardingSlide
                        key={index}
                        {...slide}
                        isActive={activeIndex === index}
                    />
                ))}
            </ScrollView>

            <View style={styles.dotsContainer}>
                {slides.map((_, index) => (
                    <Animated.View
                        key={index}
                        style={[
                            styles.dot,
                            {
                                backgroundColor: activeIndex === index ? colors.primary : colors.border200,
                                width: activeIndex === index ? 22 : 8,
                            },
                        ]}
                    />
                ))}
            </View>

            <Animated.View style={[styles.ctaWrapper, ctaStyle]}>
                <TouchableOpacity
                    style={[styles.ctaButton, { backgroundColor: colors.primary }]}
                    onPress={onFinish}
                    activeOpacity={0.85}
                >
                    <Text style={styles.ctaText}>체크인 클럽 시작하기 </Text>
                </TouchableOpacity>
            </Animated.View>

            {activeIndex < slides.length - 1 && (
                <TouchableOpacity style={styles.skipButton} onPress={onFinish}>
                    <Text style={[styles.skipText, { color: colors.text400 }]}>건너뛰기</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        alignItems: 'center',
    },
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 20,
        gap: 8,
    },
    dot: {
        height: 8,
        borderRadius: 4,
    },
    ctaWrapper: {
        paddingHorizontal: 32,
        paddingBottom: 16,
    },
    ctaButton: {
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    ctaText: {
        fontSize: 17,
        fontFamily: 'SUIT-Bold',
        color: '#FFFFFF',
        letterSpacing: 0.3,
    },
    skipButton: {
        alignItems: 'center',
        paddingBottom: 24,
        paddingTop: 4,
    },
    skipText: {
        fontSize: 14,
        fontFamily: 'SUIT',
    },
});
