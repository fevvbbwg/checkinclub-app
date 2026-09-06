import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { useColors } from '@/context/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface OnboardingSlideProps {
    SvgImage: React.FC<{ width: number; height: number }>;
    title: string;
    description: string;
    highlightWord: string;
    isActive: boolean;
}

export default function OnboardingSlide({
    SvgImage,
    title,
    description,
    highlightWord,
    isActive,
}: OnboardingSlideProps) {
    const colors = useColors();

    const translateY = useSharedValue(48);
    const opacity = useSharedValue(0);
    const scale = useSharedValue(0.88);

    useEffect(() => {
        if (isActive) {
            translateY.value = 48;
            opacity.value = 0;
            scale.value = 0.88;
            opacity.value = withDelay(80, withTiming(1, { duration: 380 }));
            translateY.value = withDelay(80, withSpring(0, { damping: 18, stiffness: 100 }));
            scale.value = withDelay(80, withSpring(1, { damping: 16, stiffness: 95 }));
        }
    }, [isActive]);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [
            { translateY: translateY.value },
            { scale: scale.value },
        ],
    }));

    const renderTitle = () => {
        const idx = title.indexOf(highlightWord);
        if (idx === -1) {
            return (
                <Text style={[styles.title, { color: colors.text100 }]}>{title}</Text>
            );
        }
        const before = title.slice(0, idx);
        const after = title.slice(idx + highlightWord.length);
        return (
            <Text style={[styles.title, { color: colors.text100 }]}>
                {before}
                <Text style={{ color: colors.primary }}>{highlightWord}</Text>
                {after}
            </Text>
        );
    };

    return (
        <View style={[styles.container, { width: SCREEN_WIDTH }]}>
            <Animated.View style={[styles.content, animatedStyle]}>
                <View style={styles.imageContainer}>
                    <SvgImage width={224} height={192} />
                </View>
                {renderTitle()}
                <Text style={[styles.description, { color: colors.text300 }]}>
                    {description}
                </Text>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 36,
    },
    content: {
        alignItems: 'center',
        width: '100%',
    },
    imageContainer: {
        marginBottom: 36,
        alignItems: 'center',
    },
    title: {
        fontSize: 26,
        fontFamily: 'Pretendard-Bold',
        textAlign: 'center',
        marginBottom: 16,
        lineHeight: 38,
    },
    description: {
        fontSize: 15,
        fontFamily: 'Maru',
        textAlign: 'center',
        lineHeight: 26,
    },
});
