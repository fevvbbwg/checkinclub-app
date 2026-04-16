import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

interface AiCoachingSectionProps {
    currentStreak: number;
}

export default function AiCoachingSection({ currentStreak }: AiCoachingSectionProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View style={styles.section}>
            <Text style={S.sectionTitle}>AI 코칭</Text>

            <View style={[S.card, theme.shadows.card]}>
                <View style={S.rowCenter}>
                    <View
                        style={[
                            styles.aiIconBox,
                            { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder },
                        ]}
                    >
                        <Ionicons
                            name="hardware-chip-outline"
                            size={22}
                            color={C.primary}
                        />
                    </View>

                    <Text
                        style={[
                            S.bodyS,
                            { flex: 1, marginLeft: Spacing.md, lineHeight: 22 },
                        ]}
                    >
                        {currentStreak > 0
                            ? `🔥 ${currentStreak}일 연속 완주 중이에요! 목표별 체크인을 하나씩 완료하면서 흐름을 이어가봐요.`
                            : '오늘 첫 번째 체크인을 시작해보세요. 작은 실행이 큰 변화를 만들어요.'}
                    </Text>
                </View>

                <TouchableOpacity
                    style={[
                        styles.aiBtn,
                        { backgroundColor: C.bg400, borderColor: C.border100 },
                    ]}
                    onPress={() => router.push('/ai/AiRecommendationScreen')}
                >
                    <Ionicons
                        name="hardware-chip-outline"
                        size={14}
                        color={C.text300}
                    />
                    <Text
                        style={[
                            S.caption,
                            { color: C.text300, marginLeft: Spacing.xs, fontWeight: '700' },
                        ]}
                    >
                        AI 감독관 제안 보러가기
                    </Text>
                    <Ionicons name="chevron-forward" size={14} color={C.text400} />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    section: {
        marginBottom: Spacing.xxxl,
    },
    aiIconBox: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    aiBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: Radius.md,
        borderWidth: 1,
        padding: Spacing.md,
        marginTop: Spacing.lg,
        gap: Spacing.xs,
    },
});
