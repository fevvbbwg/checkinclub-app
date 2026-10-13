import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import crewService, { CrewNotice } from '@/services/CrewService';
import { resolveImageUrl } from '@utils/image';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import MorphText from '@components/v4/MorphText';
import Aura from '@components/v4/Aura';
import { R4, T, V4 } from '@/constants/v4';

interface CrewHeaderProps {
    crewId: number;
    crewInfo: {
        title: string;
        description: string;
        consecutiveDays: number;
        coverImageUrl?: string;
    };
    memberCount: number;
    actionCount: number;
    handleGoToAiRedesign?: () => void;
    handleGoToSettings?: () => void;
    getFullImageUrl: (url?: string) => string | null;
}

const rise = (i: number) => FadeInDown.delay(60 + i * 70).springify().damping(18).stiffness(170);

/**
 * 크루 상세의 머리 카드. 제목과 뒤로가기 · 설정은 화면 껍데기(Screen)가 맡고,
 * 여기는 표지 · 숫자 세 개 · AI 재설계 · 고정 공지만 담는다.
 */
export default function CrewHeader2({
    crewId,
    crewInfo,
    memberCount,
    actionCount,
    handleGoToAiRedesign,
}: CrewHeaderProps) {
    const [pinnedNotice, setPinnedNotice] = useState<CrewNotice | null>(null);

    useEffect(() => {
        crewService.getNotices(crewId)
            .then((notices) => setPinnedNotice(notices.find((n) => n.isPinned) ?? null))
            .catch(() => {});
    }, [crewId]);

    // 표지 주소엔 업로드 당시의 랜 IP 가 박혀 있다 — 목록과 같은 방식으로 지금 호스트로 갈아끼운다
    const cover = resolveImageUrl(crewInfo.coverImageUrl) || null;

    return (
        <View style={styles.wrap}>
            <Animated.View entering={rise(0)}>
                <Card padding={0} style={styles.card}>
                    <View style={styles.coverRow}>
                        {cover ? (
                            <Image source={{ uri: cover }} style={styles.cover} resizeMode="cover" />
                        ) : (
                            <View style={[styles.cover, styles.coverEmpty]}>
                                <Text style={styles.coverText}>{String(crewInfo.title ?? '?').slice(0, 1)}</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.statRow}>
                        <Stat value={memberCount} unit="명" label="멤버" />
                        <View style={styles.statDivider} />
                        <Stat value={actionCount} unit="개" label="미션" />
                        <View style={styles.statDivider} />
                        <Stat value={crewInfo.consecutiveDays ?? 0} unit="일" label="연속" hot />
                    </View>
                </Card>
            </Animated.View>

            {handleGoToAiRedesign ? (
                <Animated.View entering={rise(1)}>
                    <Press scale={0.98} onPress={handleGoToAiRedesign} style={styles.ai}>
                        <Aura height={120} strength={0.8} fade={null} />
                        <View style={styles.aiIcon}>
                            <Ionicons name="sparkles" size={18} color={V4.red} />
                        </View>
                        <View style={styles.flex}>
                            <Text style={styles.aiTitle}>AI 감독관에게 코스 재설계 받기</Text>
                            <Text style={styles.aiSub}>지금 페이스에 맞게 미션을 다시 짜 드려요</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={16} color={V4.red} />
                    </Press>
                </Animated.View>
            ) : null}

            {pinnedNotice ? (
                <Animated.View entering={rise(2)} style={styles.notice}>
                    <Ionicons name="megaphone-outline" size={16} color={V4.red} />
                    <Text style={styles.noticeText} numberOfLines={1}>{pinnedNotice.title}</Text>
                </Animated.View>
            ) : null}
        </View>
    );
}

function Stat({ value, unit, label, hot }: { value: number; unit: string; label: string; hot?: boolean }) {
    return (
        <View style={styles.stat}>
            <View style={styles.statValueRow}>
                <MorphText value={value} style={[styles.statValue, hot && { color: V4.red }]} />
                <Text style={styles.statUnit}>{unit}</Text>
            </View>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { gap: 10 },
    flex: { flex: 1 },

    card: { overflow: 'hidden' },
    coverRow: { height: 140, backgroundColor: V4.surface },
    cover: { width: '100%', height: '100%' },
    coverEmpty: { alignItems: 'center', justifyContent: 'center', backgroundColor: V4.redSoft },
    coverText: { ...T.hero, fontSize: 44, lineHeight: 50, color: V4.red },

    statRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
    stat: { flex: 1, alignItems: 'center', gap: 2 },
    statDivider: { width: StyleSheet.hairlineWidth, height: 32, backgroundColor: V4.line },
    statValueRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 1 },
    statValue: { ...T.num, fontSize: 24, lineHeight: 28, color: V4.ink },
    statUnit: { ...T.small, color: V4.ink3, marginBottom: 2 },
    statLabel: { ...T.caption, color: V4.ink3 },

    ai: {
        flexDirection: 'row', alignItems: 'center', gap: 12, overflow: 'hidden',
        backgroundColor: V4.redSoft, borderRadius: R4.card, padding: 16,
    },
    aiIcon: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: V4.bg,
        alignItems: 'center', justifyContent: 'center',
    },
    aiTitle: { ...T.bodyB, color: V4.ink },
    aiSub: { ...T.small, color: V4.ink3, marginTop: 1 },

    notice: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: V4.surface, borderRadius: R4.full,
        paddingHorizontal: 16, paddingVertical: 12,
    },
    noticeText: { flex: 1, ...T.small, color: V4.ink },
});
