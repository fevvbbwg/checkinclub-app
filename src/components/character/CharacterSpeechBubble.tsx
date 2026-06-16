import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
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
import { Spacing, Radius } from '@/constants/theme';
import CheckinCarCharacter from './CheckinCarCharacter';
import type { CheckinCarEmotion } from './characterTypes';

interface CharacterSpeechBubbleProps {
    emotion: CheckinCarEmotion;
    title: string;
    subtitle?: string;
    size?: number;
}

export default function CharacterSpeechBubble({
    emotion,
    title,
    subtitle,
    size = 80,
}: CharacterSpeechBubbleProps) {
    const { theme } = useTheme();
    const C = theme.colors;

    const floatY = useSharedValue(0);
    const scale = useSharedValue(0.9);

    useEffect(() => {
        scale.value = withSpring(1, { damping: 8, stiffness: 160 }, () => {
            floatY.value = withRepeat(
                withSequence(
                    withTiming(-5, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
                    withTiming(0, { duration: 1200, easing: Easing.inOut(Easing.sin) })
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
        <View style={styles.container}>
            <Animated.View style={animStyle}>
                <CheckinCarCharacter emotion={emotion} width={size} height={size} />
            </Animated.View>

            <View style={styles.bubbleWrapper}>
                <View style={[styles.tail, { borderRightColor: C.bg300 }]} />
                <View
                    style={[
                        styles.bubble,
                        { backgroundColor: C.bg300, borderColor: C.border100 },
                    ]}
                >
                    <Text style={[styles.title, { color: C.text100 }]}>{title}</Text>
                    {!!subtitle && (
                        <Text style={[styles.subtitle, { color: C.text400 }]}>{subtitle}</Text>
                    )}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.xl,
        marginBottom: Spacing.xxxl,
    },
    bubbleWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: Spacing.sm,
    },
    tail: {
        width: 0,
        height: 0,
        borderTopWidth: 8,
        borderBottomWidth: 8,
        borderRightWidth: 10,
        borderTopColor: 'transparent',
        borderBottomColor: 'transparent',
    },
    bubble: {
        flex: 1,
        borderRadius: Radius.lg,
        borderTopLeftRadius: Radius.xs,
        borderWidth: 1,
        padding: Spacing.md,
    },
    title: {
        fontFamily: 'SUIT-Bold',
        fontSize: 15,
        lineHeight: 22,
    },
    subtitle: {
        fontSize: 13,
        marginTop: Spacing.xs,
        lineHeight: 18,
    },
});
