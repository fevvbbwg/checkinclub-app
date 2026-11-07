import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '@components/v4/Card';
import { resolveImageUrl } from '@utils/image';
import { formatDateTime } from '@utils/date';
import { R4, T, V4 } from '@/constants/v4';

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

/** 인증 게시글 한 장 — 크루 피드 카드와 같은 결로, 사진은 카드 폭을 꽉 채운다 */
const STATUS: Record<string, string> = {
    VERIFIED: '인증됨', COMPLETED: '완료', APPROVED: '승인됨', SUCCESS: '완료', PENDING: '확인 중', REJECTED: '반려됨',
};

export default function CheckInPostItem({ item }: CheckInPostItemProps) {
    const isMeasurement = item.actionKind === 'MEASUREMENT';
    const resolvedImageUrl = resolveImageUrl(item.proofImageUrl);

    return (
        <Card>
            <View style={styles.head}>
                <View style={[styles.avatar, !isMeasurement && styles.avatarRed]}>
                    <Ionicons
                        name={isMeasurement ? 'bar-chart-outline' : 'flash-outline'}
                        size={16}
                        color={isMeasurement ? V4.ink2 : V4.red}
                    />
                </View>
                <View style={styles.flex}>
                    <Text style={styles.goal} numberOfLines={1}>{item.goalTitle ?? '목표 체크인'}</Text>
                    <Text style={styles.time}>{formatDateTime(item.checkinTime)}</Text>
                </View>
                <View style={[styles.kind, !isMeasurement && styles.kindRed]}>
                    <Text style={[styles.kindText, !isMeasurement && styles.kindTextRed]}>
                        {isMeasurement ? '측정형' : '수행형'}
                    </Text>
                </View>
            </View>

            <View style={styles.actionChip}>
                <Ionicons name="checkmark-circle" size={13} color={V4.red} />
                <Text style={styles.actionText} numberOfLines={2}>{item.actionTitle}</Text>
            </View>

            {item.valueReported !== undefined && item.valueReported !== null && (
                <View style={styles.metric}>
                    <Ionicons name="stats-chart-outline" size={15} color={V4.red} />
                    <Text style={styles.metricText}>측정값 {item.valueReported}</Text>
                </View>
            )}

            {!!resolvedImageUrl && (
                <Image source={{ uri: resolvedImageUrl }} style={styles.photo} resizeMode="cover" />
            )}

            {!!item.note && <Text style={styles.note}>{item.note}</Text>}

            {!!item.aiFeedback && (
                <View style={styles.aiBox}>
                    <View style={styles.aiHead}>
                        <Ionicons name="sparkles" size={12} color={V4.red} />
                        <Text style={styles.aiLabel}>AI 코멘트</Text>
                    </View>
                    <Text style={styles.aiText}>{item.aiFeedback}</Text>
                </View>
            )}

            <View style={styles.foot}>
                <View style={styles.dist}>
                    <Ionicons name="map-outline" size={14} color={V4.red} />
                    <Text style={styles.distText}>+{item.distanceEarned}km</Text>
                </View>
                <Text style={styles.status}>{STATUS[item.status] ?? item.status}</Text>
            </View>
        </Card>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    avatar: {
        width: 38, height: 38, borderRadius: 19, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    avatarRed: { backgroundColor: V4.redSoft },
    goal: { ...T.bodyB, color: V4.ink },
    time: { ...T.caption, color: V4.ink4, marginTop: 1 },
    kind: { borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: V4.surface },
    kindRed: { backgroundColor: V4.redSoft },
    kindText: { ...T.caption, fontSize: 11, color: V4.ink3 },
    kindTextRed: { color: V4.red },

    actionChip: {
        flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', marginTop: 12,
        backgroundColor: V4.surface, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 5, maxWidth: '100%',
    },
    actionText: { ...T.small, color: V4.ink2, flexShrink: 1 },

    metric: {
        flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10,
        backgroundColor: V4.surface, borderRadius: R4.md, padding: 12,
    },
    metricText: { ...T.bodyB, fontSize: 14, color: V4.ink },

    photo: { width: '100%', height: 260, borderRadius: R4.md, marginTop: 12, backgroundColor: V4.surface },
    note: { ...T.body, color: V4.ink2, marginTop: 12 },

    aiBox: { backgroundColor: V4.redSoft, borderRadius: R4.md, padding: 12, marginTop: 12 },
    aiHead: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
    aiLabel: { ...T.caption, color: V4.red },
    aiText: { ...T.small, color: V4.ink2 },

    foot: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        marginTop: 14, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line,
    },
    dist: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    distText: { ...T.caption, color: V4.red },
    status: { ...T.caption, color: V4.ink4 },
});
