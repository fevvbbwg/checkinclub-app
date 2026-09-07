import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
import { resolveImageUrl } from "@utils/image";
import { formatDateTime } from "@utils/date";

interface CheckInPostItemProps {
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

export default function CheckInPostItem({ item }: CheckInPostItemProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const isMeasurement = item.actionKind === 'MEASUREMENT';
    const resolvedImageUrl = resolveImageUrl(item.proofImageUrl);

    return (
        <View
            style={[
                styles.postCard,
                { backgroundColor: C.bg300, borderColor: C.border100 },
                theme.shadows.card,
            ]}
        >
            <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                <View style={styles.postHeaderLeft}>
                    <View
                        style={[
                            styles.avatarCircle,
                            { backgroundColor: isMeasurement ? C.warningBg : C.primaryGlow },
                        ]}
                    >
                        <Ionicons
                            name={isMeasurement ? 'bar-chart-outline' : 'flash-outline'}
                            size={16}
                            color={isMeasurement ? C.warning : C.primary}
                        />
                    </View>

                    <View style={{ marginLeft: Spacing.sm, flex: 1 }}>
                        <Text style={[S.bodyS, { fontWeight: '400' }]}>
                            {item.goalTitle ?? '목표 체크인'}
                        </Text>
                        <Text style={[S.caption, { color: C.text400 }]}>
                            {formatDateTime(item.checkinTime)}
                        </Text>
                    </View>
                </View>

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
            </View>

            <Text style={[styles.actionTitle, { color: C.text100 }]}>
                {item.actionTitle}
            </Text>

            {item.valueReported !== undefined && item.valueReported !== null && (
                <View
                    style={[
                        styles.metricBox,
                        { backgroundColor: C.bg400, borderColor: C.border100 },
                    ]}
                >
                    <Ionicons name="stats-chart-outline" size={16} color={C.primary} />
                    <Text
                        style={[
                            S.bodyS,
                            { color: C.primary, fontWeight: '400', marginLeft: Spacing.sm },
                        ]}
                    >
                        측정값 {item.valueReported}
                    </Text>
                </View>
            )}

            {!!resolvedImageUrl && (
                <Image
                    source={{ uri: resolvedImageUrl }}
                    style={styles.postImage}
                    resizeMode="cover"
                />
            )}

            {!!item.note && (
                <Text
                    style={[
                        S.bodyS,
                        {
                            color: C.text300,
                            marginTop: Spacing.md,
                            lineHeight: 18,
                        },
                    ]}
                >
                    {item.note}
                </Text>
            )}

            {!!item.aiFeedback && (
                <View
                    style={[
                        styles.feedbackBox,
                        { backgroundColor: C.bg400, borderColor: C.border100 },
                    ]}
                >
                    <View style={S.rowCenter}>
                        <CheckinCarCharacter emotion="happy" width={20} height={20} />
                        <Text
                            style={[
                                S.caption,
                                { color: C.text300, marginLeft: Spacing.xs, fontWeight: '400' },
                            ]}
                        >
                            AI 코멘트
                        </Text>
                    </View>
                    <Text
                        style={[
                            S.caption,
                            {
                                color: C.text300,
                                marginTop: Spacing.sm,
                                lineHeight: 18,
                            },
                        ]}
                    >
                        {item.aiFeedback}
                    </Text>
                </View>
            )}

            <View style={[styles.postFooter, { borderTopColor: C.border100 }]}>
                <View style={S.rowCenter}>
                    <Ionicons name="map-outline" size={14} color={C.success} />
                    <Text
                        style={[
                            S.caption,
                            { color: C.success, marginLeft: Spacing.xs, fontWeight: '400' },
                        ]}
                    >
                        +{item.distanceEarned}km
                    </Text>
                </View>

                <Text style={[S.caption, { color: C.text400 }]}>
                    {item.status}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    postCard: {
        borderRadius: Radius.xl,
        borderWidth: 1.5,
        padding: Spacing.lg,
        marginBottom: Spacing.lg,
    },
    postHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        paddingRight: Spacing.sm,
    },
    avatarCircle: {
        width: 38,
        height: 38,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    kindBadge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: Radius.sm,
        borderWidth: 1.5,
    },
    actionTitle: {
        fontSize: 12,
        fontWeight: '400',
        marginBottom: Spacing.sm,
    },
    metricBox: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderRadius: Radius.md,
        padding: Spacing.md,
        marginTop: Spacing.sm,
    },
    postImage: {
        width: '100%',
        height: 260,
        borderRadius: Radius.lg,
        marginTop: Spacing.md,
    },
    feedbackBox: {
        borderWidth: 1.5,
        borderRadius: Radius.md,
        padding: Spacing.md,
        marginTop: Spacing.md,
    },
    postFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: Spacing.md,
        paddingTop: Spacing.md,
        borderTopWidth: 1.5,
    },
});
