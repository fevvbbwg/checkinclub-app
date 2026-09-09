import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
import { resolveImageUrl } from "@utils/image";
import { formatDate } from "@utils/date";

interface CheckInHistoryItemProps {
    item: {
        checkInId: number;
        goalTitle?: string;
        actionTitle: string;
        actionKind: string;
        checkinTime: string;
        valueReported?: number | null;
        note?: string;
        proofImageUrl?: string;
        aiFeedback?: string;
        distanceEarned: number;
        status: string;
    };
}

export default function CheckInHistoryItem({ item }: CheckInHistoryItemProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const isMeasurement = item.actionKind === 'MEASUREMENT';
    const resolvedImageUrl = resolveImageUrl(item.proofImageUrl);

    return (
        <View
            style={[
                styles.card,
                { backgroundColor: 'rgba(255, 255, 255, 0.26)', borderColor: 'rgba(255, 255, 255, 0.82)' },
                theme.shadows.card,
            ]}
        >
            <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                <View
                    style={[
                        styles.kindBadge,
                        {
                            backgroundColor: isMeasurement ? C.warningBg : C.primaryGlow,
                            borderColor: isMeasurement ? C.warningBorder : C.primaryBorder,
                        },
                    ]}
                >
                    <Text
                        style={[
                            S.caption,
                            {
                                color: isMeasurement ? C.warning : C.primary,
                                fontWeight: '400',
                            },
                        ]}
                    >
                        {isMeasurement ? '측정형' : '수행형'}
                    </Text>
                </View>

                <Text style={[S.caption, { color: C.text400 }]}>
                    {formatDate(item.checkinTime)}
                </Text>
            </View>

            <Text style={[S.h5, { marginBottom: Spacing.xs }]}>
                {item.actionTitle}
            </Text>

            {!!item.goalTitle && (
                <Text
                    style={[
                        S.caption,
                        { color: C.text400, marginBottom: Spacing.sm },
                    ]}
                >
                    목표: {item.goalTitle}
                </Text>
            )}

            {item.valueReported !== undefined && item.valueReported !== null && (
                <Text
                    style={[
                        S.bodyS,
                        { color: C.primary, marginBottom: Spacing.sm, fontWeight: '400' },
                    ]}
                >
                    측정값: {item.valueReported}
                </Text>
            )}

            {!!item.note && (
                <Text
                    style={[
                        S.bodyS,
                        {
                            color: C.text300,
                            marginBottom: Spacing.sm,
                            lineHeight: 18,
                        },
                    ]}
                >
                    {item.note}
                </Text>
            )}

            {!!resolvedImageUrl && (
                <Image
                    source={{ uri: resolvedImageUrl }}
                    style={styles.image}
                    resizeMode="cover"
                />
            )}

            {!!item.aiFeedback && (
                <View
                    style={[
                        styles.feedbackBox,
                        { backgroundColor: 'rgba(255, 255, 255, 0.34)', borderColor: 'rgba(255, 255, 255, 0.70)' },
                    ]}
                >
                    <Text style={[S.caption, { color: C.text300, lineHeight: 18 }]}>
                        AI 피드백: {item.aiFeedback}
                    </Text>
                </View>
            )}

            <View style={[S.rowBetween, { marginTop: Spacing.md }]}>
                <Text
                    style={[S.caption, { color: '#1E3F94', fontWeight: '400' }]}
                >
                    +{item.distanceEarned}km
                </Text>
                <Text style={[S.caption, { color: C.text400 }]}>
                    상태: {item.status}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: Radius.lg,
        borderWidth: 1.5,
        padding: Spacing.lg,
        marginBottom: Spacing.md,
    },
    kindBadge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: Radius.sm,
        borderWidth: 1.5,
    },
    image: {
        width: '100%',
        height: 180,
        borderRadius: Radius.lg,
        marginTop: Spacing.sm,
    },
    feedbackBox: {
        borderWidth: 1.5,
        borderRadius: Radius.md,
        padding: Spacing.md,
        marginTop: Spacing.md,
    },
});
