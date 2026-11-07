import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { resolveImageUrl } from "@utils/image";
import { formatDate } from "@utils/date";
import Card from '@components/v4/Card';
import { R4, T, V4 } from '@/constants/v4';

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

const DONE_ST = ['COMPLETED', 'VERIFIED', 'APPROVED', 'SUCCESS'];

const STATUS_LABEL: Record<string, string> = {
    COMPLETED: '완료',
    VERIFIED: '인증됨',
    APPROVED: '승인됨',
    SUCCESS: '완료',
    PENDING: '확인 중',
    REJECTED: '반려됨',
    FAILED: '실패',
};

/** 체크인 기록 한 장. 완료면 빨간 체크가 튀어나오고, 아니면 회색 × */
export default function CheckInHistoryItem({ item }: CheckInHistoryItemProps) {
    const isMeasurement = item.actionKind === 'MEASUREMENT';
    const resolvedImageUrl = resolveImageUrl(item.proofImageUrl);
    const done = DONE_ST.includes(item.status) || (item.distanceEarned ?? 0) > 0;

    return (
        <Card style={styles.card}>
            <View style={styles.head}>
                {done ? (
                    <Animated.View entering={ZoomIn.springify().damping(12)} style={[styles.dot, styles.dotOn]}>
                        <Ionicons name="checkmark" size={13} color={V4.onRed} />
                    </Animated.View>
                ) : (
                    <View style={styles.dot}>
                        <Ionicons name="close" size={12} color={V4.ink4} />
                    </View>
                )}
                <View style={[styles.kind, isMeasurement && styles.kindMeasure]}>
                    <Text style={[styles.kindText, isMeasurement && styles.kindTextMeasure]}>
                        {isMeasurement ? '측정형' : '수행형'}
                    </Text>
                </View>
                <View style={styles.flex} />
                <Text style={styles.date}>{formatDate(item.checkinTime)}</Text>
            </View>

            <Text style={styles.title}>{item.actionTitle}</Text>

            {!!item.goalTitle && (
                <Text style={styles.goal}>목표: {item.goalTitle}</Text>
            )}

            {item.valueReported !== undefined && item.valueReported !== null && (
                <View style={styles.value}>
                    <Text style={styles.valueLabel}>측정값</Text>
                    <Text style={styles.valueNum}>{item.valueReported}</Text>
                </View>
            )}

            {!!item.note && <Text style={styles.note}>{item.note}</Text>}

            {!!resolvedImageUrl && (
                <Image source={{ uri: resolvedImageUrl }} style={styles.image} resizeMode="cover" />
            )}

            {!!item.aiFeedback && (
                <View style={styles.ai}>
                    <View style={styles.aiHead}>
                        <Ionicons name="sparkles" size={13} color={V4.red} />
                        <Text style={styles.aiLabel}>AI 감독관</Text>
                    </View>
                    <Text style={styles.aiText}>{item.aiFeedback.replace(/^AI\s*피드백\s*:\s*/, '')}</Text>
                </View>
            )}

            <View style={styles.foot}>
                <Text style={styles.dist}>+{item.distanceEarned}km</Text>
                <Text style={styles.status}>{STATUS_LABEL[item.status] ?? item.status}</Text>
            </View>
        </Card>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    card: { marginBottom: 12 },
    head: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
    dot: {
        width: 22, height: 22, borderRadius: 11, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    dotOn: { backgroundColor: V4.red },
    kind: { borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 3, backgroundColor: V4.redSoft },
    kindMeasure: { backgroundColor: V4.surface },
    kindText: { ...T.caption, fontSize: 11, color: V4.red },
    kindTextMeasure: { color: V4.ink2 },
    date: { ...T.caption, color: V4.ink3 },

    title: { ...T.h, color: V4.ink, marginBottom: 4 },
    goal: { ...T.small, color: V4.ink3, marginBottom: 8 },
    value: {
        flexDirection: 'row', alignItems: 'baseline', gap: 6, alignSelf: 'flex-start',
        backgroundColor: V4.surface, borderRadius: R4.sm, paddingHorizontal: 10, paddingVertical: 6, marginBottom: 8,
    },
    valueLabel: { ...T.caption, color: V4.ink3 },
    valueNum: { ...T.bodyB, color: V4.ink },
    note: { ...T.small, color: V4.ink2, marginBottom: 8 },
    image: { width: '100%', height: 180, borderRadius: R4.md, marginTop: 4 },

    ai: { backgroundColor: V4.redSoft, borderRadius: R4.sm, padding: 12, marginTop: 12, gap: 5 },
    aiHead: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    aiLabel: { ...T.caption, color: V4.red },
    aiText: { ...T.small, color: V4.ink2 },

    foot: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        marginTop: 12, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line,
    },
    dist: { ...T.caption, color: V4.red },
    status: { ...T.caption, color: V4.ink3 },
});
