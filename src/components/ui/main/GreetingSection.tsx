import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

interface GreetingSectionProps {
    nickname?: string;
    dailyInspiration?: {
        quote: string;
        author: string;
        aiAdvice: string;
    };
}

export default function GreetingSection({ nickname, dailyInspiration }: GreetingSectionProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View style={styles.section}>
            <Text style={[styles.greetingTitle, { color: C.text100 }]}>
                반가워요,{'\n'}
                <Text style={{ color: C.primary }}>
                    {nickname ?? '레이서'}
                </Text>
                님
            </Text>
            <Text style={[S.bodyS, { color: C.text400, marginTop: Spacing.sm }]}>
                오늘 목표별 체크인을 완료하고 레이스를 전진시켜봐요.
            </Text>

            {dailyInspiration && (
                <View style={[
                    styles.inspirationCard,
                    { backgroundColor: C.bg300, borderColor: C.border100 },
                    theme.shadows.card,
                    { marginTop: Spacing.xl }
                ]}>
                    <View style={[S.rowCenter, { marginBottom: Spacing.md }]}>
                        <Ionicons name="sparkles" size={18} color={C.primary} />
                        <Text style={[S.h5, { marginLeft: Spacing.sm, color: C.text100 }]}>오늘의 조언</Text>
                    </View>

                    <View style={styles.quoteBox}>
                        <Text style={[styles.quoteText, { color: C.text100 }]}>
                            "{dailyInspiration.quote}"
                        </Text>
                        <Text style={[styles.authorText, { color: C.text400 }]}>
                            - {dailyInspiration.author}
                        </Text>
                    </View>

                    <View style={[styles.aiAdviceBox, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                        <View style={S.rowCenter}>
                            <View style={[styles.aiMiniBadge, { backgroundColor: C.primaryGlow }]}>
                                <Ionicons name="hardware-chip" size={10} color={C.primary} />
                            </View>
                            <Text style={[S.caption, { color: C.text200, fontWeight: '700', marginLeft: Spacing.xs }]}>
                                AI 코치
                            </Text>
                        </View>
                        <Text style={[S.bodyS, { color: C.text200, marginTop: Spacing.xs, lineHeight: 20 }]}>
                            {dailyInspiration.aiAdvice}
                        </Text>
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    section: {
        marginBottom: Spacing.xxxl,
    },
    greetingTitle: {
        fontSize: 28,
        fontWeight: '700',
        lineHeight: 37,
    },
    inspirationCard: {
        padding: Spacing.lg,
        borderRadius: Radius.lg,
        borderWidth: 1,
    },
    quoteBox: {
        marginBottom: Spacing.md,
    },
    quoteText: {
        fontSize: 16,
        fontWeight: '700',
        fontStyle: 'italic',
        lineHeight: 24,
        textAlign: 'center',
    },
    authorText: {
        fontSize: 13,
        textAlign: 'right',
        marginTop: Spacing.xs,
    },
    aiAdviceBox: {
        padding: Spacing.md,
        borderRadius: Radius.md,
        borderWidth: 1,
        marginTop: Spacing.sm,
    },
    aiMiniBadge: {
        width: 18,
        height: 18,
        borderRadius: 9,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
