import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';
import type { CheckinCarEmotion } from '@/components/character/characterTypes';

interface AiCoachingSectionProps {
    currentStreak: number;
    completionPercent?: number;
}

function getEmotion(completionPercent: number, currentStreak: number): CheckinCarEmotion {
    if (completionPercent >= 90) return 'overjoyed';
    if (completionPercent >= 70) return 'happy';
    if (completionPercent >= 40) return 'annoyed';
    if (completionPercent >= 1)  return 'instruct';
    if (currentStreak >= 3)      return 'happy';
    return 'instruct';
}

function FloatingCharacter({ emotion }: { emotion: CheckinCarEmotion }) {
    const floatY = useSharedValue(0);
    const scale  = useSharedValue(0.88);

    useEffect(() => {
        scale.value = withSpring(1, { damping: 8, stiffness: 160 }, () => {
            floatY.value = withRepeat(
                withSequence(
                    withTiming(-6, { duration: 1100, easing: Easing.inOut(Easing.sin) }),
                    withTiming(0,  { duration: 1100, easing: Easing.inOut(Easing.sin) })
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
        <Animated.View style={animStyle}>
            <CheckinCarCharacter emotion={emotion} width={96} height={96} />
        </Animated.View>
    );
}

export default function AiCoachingSection({ currentStreak, completionPercent = 0 }: AiCoachingSectionProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const emotion = getEmotion(completionPercent, currentStreak);

    const coachingText = currentStreak > 0
        ? `🔥 ${currentStreak}일 연속 완주 중이에요! 목표별 체크인을 하나씩 완료하면서 흐름을 이어가봐요.`
        : '오늘 첫 번째 체크인을 시작해보세요. 작은 실행이 큰 변화를 만들어요.';

    return (
        <View style={styles.section}>
            <Text style={S.sectionTitle}>AI 감독관</Text>

            <View style={[S.card, theme.shadows.card, styles.cardRow]}>
                <FloatingCharacter emotion={emotion} />

                <View style={styles.textArea}>
                    <Text style={[S.bodyS, { lineHeight: 18 }]}>
                        {coachingText}
                    </Text>

                    <TouchableOpacity
                        style={[
                            styles.aiBtn,
                            { backgroundColor: C.bg400, borderColor: C.border100 },
                        ]}
                        onPress={() => router.push('/ai/AiRecommendationScreen')}
                    >
                        <CheckinCarCharacter emotion="happy" width={20} height={20} />
                        <Text style={[S.caption, { color: C.text300, marginLeft: Spacing.xs, fontWeight: '400' }]}>
                            AI 감독관 제안 보러가기
                        </Text>
                        <Ionicons name="chevron-forward" size={14} color={C.text400} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    section: {
        marginBottom: Spacing.xxxl,
    },
    cardRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        paddingVertical: Spacing.lg,
    },
    textArea: {
        flex: 1,
        gap: Spacing.md,
    },
    aiBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: Radius.md,
        borderWidth: 1.5,
        padding: Spacing.md,
        gap: Spacing.xs,
    },
});
