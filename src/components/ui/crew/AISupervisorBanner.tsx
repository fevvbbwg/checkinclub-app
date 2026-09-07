import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Dimensions,
    TouchableOpacity,
} from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withSequence,
    withTiming,
    withSpring,
    Easing,
} from 'react-native-reanimated';
import { useTheme } from '@/context/ThemeContext';
import { Radius, Spacing } from '@/constants/theme';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';
import type { CheckinCarEmotion } from '@/components/character/characterTypes';
import PixelIcon from '@components/pixel/PixelIcon';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SLIDE_WIDTH = SCREEN_WIDTH - Spacing.xl * 2;
const AUTO_INTERVAL_MS = 3200;

interface Slide {
    emotion: CheckinCarEmotion;
    tag: string;
    title: string;
    message: string;
    accentColor: string;
}

const SLIDES: Slide[] = [
    {
        emotion: 'instruct',
        tag: 'AI 감독관',
        title: '크루를 찾고 계신가요?',
        message: '목표가 비슷한 크루원들과 함께하면 달성률이 2배 올라가요!',
        accentColor: '#5B8DEF',
    },
    {
        emotion: 'happy',
        tag: '초대코드',
        title: '친구 크루에 바로 참여!',
        message: '초대코드가 있다면 아래 입력창에 넣어 바로 합류하세요.',
        accentColor: '#27C36A',
    },
    {
        emotion: 'overjoyed',
        tag: '꾸준함의 힘',
        title: '함께하면 더 멀리 달려요',
        message: '크루 레이스를 완주한 멤버의 목표 달성률은 무려 87%예요!',
        accentColor: '#F39B28',
    },
    {
        emotion: 'annoyed',
        tag: '감독관 경고',
        title: '혼자 하면 저 삐칩니다',
        message: '미루다간 제가 화낼 수도 있어요. 지금 바로 크루를 찾아봐요!',
        accentColor: '#FF3048',
    },
];

function AnimatedCharacter({ emotion, accentColor }: { emotion: CheckinCarEmotion; accentColor: string }) {
    const floatY = useSharedValue(0);
    const scale = useSharedValue(0.85);

    useEffect(() => {
        scale.value = withSpring(1, { damping: 7, stiffness: 180 }, () => {
            floatY.value = withRepeat(
                withSequence(
                    withTiming(-7, { duration: 950, easing: Easing.inOut(Easing.sin) }),
                    withTiming(0, { duration: 950, easing: Easing.inOut(Easing.sin) })
                ),
                -1,
                true
            );
        });
    }, []);

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: floatY.value }, { scale: scale.value }],
    }));

    return (
        <Animated.View style={[styles.characterBox, { backgroundColor: accentColor + '20' }, animStyle]}>
            <PixelIcon name="aiBuddy" size={92} />
        </Animated.View>
    );
}

export default function AISupervisorBanner() {
    const { theme } = useTheme();
    const C = theme.colors;

    const flatListRef = useRef<FlatList<Slide>>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const currentIndexRef = useRef(0);

    const goToNext = useCallback(() => {
        const next = (currentIndexRef.current + 1) % SLIDES.length;
        currentIndexRef.current = next;
        flatListRef.current?.scrollToIndex({ index: next, animated: true });
        setActiveIndex(next);
    }, []);

    useEffect(() => {
        const timer = setInterval(goToNext, AUTO_INTERVAL_MS);
        return () => clearInterval(timer);
    }, [goToNext]);

    const handleDotPress = (idx: number) => {
        currentIndexRef.current = idx;
        flatListRef.current?.scrollToIndex({ index: idx, animated: true });
        setActiveIndex(idx);
    };

    const renderSlide = ({ item }: { item: Slide }) => (
        <View style={[styles.slide, { width: SLIDE_WIDTH }]}>
            <AnimatedCharacter emotion={item.emotion} accentColor={item.accentColor} />

            <View style={styles.textBox}>
                <View style={[styles.tagBadge, { backgroundColor: item.accentColor + '22', borderColor: item.accentColor + '55' }]}>
                    <Text style={[styles.tagText, { color: item.accentColor }]}>{item.tag}</Text>
                </View>
                <Text style={[styles.slideTitle, { color: C.text100 }]} numberOfLines={2}>
                    {item.title}
                </Text>
                <Text style={[styles.slideMessage, { color: C.text400 }]} numberOfLines={3}>
                    {item.message}
                </Text>
            </View>
        </View>
    );

    const currentSlide = SLIDES[activeIndex];

    return (
        <View style={[
            styles.container,
            {
                backgroundColor: C.bg300,
                borderColor: (currentSlide?.accentColor ?? C.border100) + '45',
            }
        ]}>
            <FlatList
                ref={flatListRef}
                data={SLIDES}
                renderItem={renderSlide}
                keyExtractor={(_, i) => String(i)}
                horizontal
                pagingEnabled
                scrollEnabled
                showsHorizontalScrollIndicator={false}
                getItemLayout={(_, index) => ({
                    length: SLIDE_WIDTH,
                    offset: SLIDE_WIDTH * index,
                    index,
                })}
                onMomentumScrollEnd={(e) => {
                    const idx = Math.round(e.nativeEvent.contentOffset.x / SLIDE_WIDTH);
                    currentIndexRef.current = idx;
                    setActiveIndex(idx);
                }}
                style={{ width: SLIDE_WIDTH }}
            />

            <View style={styles.dotRow}>
                {SLIDES.map((s, i) => (
                    <TouchableOpacity
                        key={i}
                        onPress={() => handleDotPress(i)}
                        hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
                    >
                        <View style={[
                            styles.dot,
                            {
                                backgroundColor: i === activeIndex ? s.accentColor : C.bg500,
                                width: i === activeIndex ? 18 : 6,
                            }
                        ]} />
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: Radius.xl,
        borderWidth: 1.5,
        overflow: 'hidden',
        marginBottom: Spacing.xl,
        alignItems: 'center',
        paddingBottom: Spacing.lg,
    },
    slide: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.md,
        gap: Spacing.md,
        minHeight: 148,
    },
    characterBox: {
        width: 118,
        height: 118,
        borderRadius: Radius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    textBox: {
        flex: 1,
        gap: 5,
    },
    tagBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 9,
        paddingVertical: 3,
        borderRadius: Radius.full,
        borderWidth: 1.5,
        marginBottom: 2,
    },
    tagText: {
        fontSize: 12,
        fontWeight: '400',
        letterSpacing: 0.3,
        fontFamily: 'Mona',
    },
    slideTitle: {
        fontSize: 12,
        fontWeight: '400',
        lineHeight: 18,
        fontFamily: 'Mona',
    },
    slideMessage: {
        fontSize: 12,
        lineHeight: 18,
        fontWeight: '400',
        fontFamily: 'Mona',
    },
    dotRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginTop: Spacing.sm,
    },
    dot: {
        height: 6,
        borderRadius: 6,
    },
});
