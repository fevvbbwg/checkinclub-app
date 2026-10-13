import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import crewService, { CrewMyListResponse } from '@services/CrewService';
import { resolveImageUrl } from '@utils/image';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Button from '@components/v4/Button';
import Press from '@components/v4/Press';
import Progress from '@components/v4/Progress';
import { R4, S4, T, V4 } from '@/constants/v4';

const STATUS: Record<string, { label: string; tone: 'red' | 'soft' | 'off' }> = {
    RECRUITING: { label: '모집중', tone: 'soft' },
    IN_PROGRESS: { label: '활동중', tone: 'red' },
    COMPLETED: { label: '종료', tone: 'off' },
};

const rise = (i: number) => FadeInDown.delay(60 + Math.min(i, 8) * 60).springify().damping(18).stiffness(170);

function pct(p?: string) {
    if (!p) return 0;
    const n = parseInt(String(p).replace(/[^0-9]/g, ''), 10);
    return isNaN(n) ? 0 : Math.max(0, Math.min(100, n));
}

function StatusChip({ status }: { status?: string }) {
    const m = STATUS[status ?? 'RECRUITING'] ?? STATUS.RECRUITING;
    return (
        <View style={[styles.status, m.tone === 'red' && styles.statusRed, m.tone === 'off' && styles.statusOff]}>
            {m.tone === 'red' && <View style={styles.liveDot} />}
            <Text style={[styles.statusText, m.tone === 'red' && styles.statusTextRed, m.tone === 'off' && styles.statusTextOff]}>
                {m.label}
            </Text>
        </View>
    );
}

export default function MyCrewsScreen() {
    const [loading, setLoading] = useState(true);
    const [crews, setCrews] = useState<CrewMyListResponse[]>([]);

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const data = await crewService.getMyCrews();
                if (alive) setCrews(Array.isArray(data) ? data : []);
            } catch {
                if (alive) setCrews([]);
            } finally {
                if (alive) setLoading(false);
            }
        })();
        return () => { alive = false; };
    }, []);

    const open = (crewId: number) =>
        router.push({ pathname: '/crew/DetailCrewScreen', params: { id: String(crewId) } });

    return (
        <Screen
            showBack
            aura
            title="내 크루 목록"
            subtitle={!loading && crews.length > 0 ? `참여 중인 크루 ${crews.length}개` : undefined}
            right={
                <Press
                    onPress={() => router.push('/crew/CreateCrewScreen' as any)}
                    scale={0.88}
                    haptic="medium"
                    style={[styles.createBtn, S4.red]}
                >
                    <Ionicons name="add" size={22} color={V4.onRed} />
                </Press>
            }
        >
            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator color={V4.red} />
                </View>
            ) : crews.length === 0 ? (
                <Animated.View entering={rise(0)}>
                    <Card style={styles.empty}>
                        <Ionicons name="people-outline" size={30} color={V4.ink4} />
                        <Text style={styles.emptyText}>아직 참여 중인 크루가 없어요</Text>
                        <Button label="크루 둘러보기" onPress={() => router.push('/crew' as any)} style={styles.emptyBtn} />
                    </Card>
                </Animated.View>
            ) : (
                crews.map((c, i) => {
                    const fill = pct(c.progress);
                    return (
                        <Animated.View key={c.crewId} entering={rise(i)}>
                            <Card onPress={() => open(c.crewId)}>
                                <View style={styles.cardHead}>
                                    {c.coverImageUrl ? (
                                        <Image source={{ uri: resolveImageUrl(c.coverImageUrl) }} style={styles.cover} />
                                    ) : (
                                        <View style={[styles.cover, styles.coverEmpty]}>
                                            <Text style={styles.coverText}>{String(c.crewName ?? '?').slice(0, 1)}</Text>
                                        </View>
                                    )}
                                    <View style={styles.flex}>
                                        <View style={styles.titleRow}>
                                            <Text style={styles.crewName} numberOfLines={1}>{c.crewName}</Text>
                                            {c.isLeader ? (
                                                <View style={styles.leader}>
                                                    <Ionicons name="star" size={10} color={V4.red} />
                                                    <Text style={styles.leaderText}>리더</Text>
                                                </View>
                                            ) : null}
                                        </View>
                                        <Text style={styles.tags} numberOfLines={1}>
                                            {c.trackTheme ? `#${c.trackTheme}  ` : ''}{c.currentMembersCount}/{c.maxMembers}명
                                        </Text>
                                    </View>
                                    <StatusChip status={c.status} />
                                </View>

                                <View style={styles.barRow}>
                                    <Progress percent={fill} height={6} delay={120 + Math.min(i, 8) * 70} style={styles.flex} />
                                    <Text style={styles.barPct}>{c.progress || `${fill}%`}</Text>
                                </View>
                            </Card>
                        </Animated.View>
                    );
                })
            )}
        </Screen>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    center: { alignItems: 'center', paddingVertical: 60 },

    createBtn: {
        width: 40, height: 40, borderRadius: R4.full, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },

    empty: { alignItems: 'center', gap: 10, paddingVertical: 32 },
    emptyText: { ...T.body, color: V4.ink3 },
    emptyBtn: { marginTop: 8, alignSelf: 'stretch' },

    cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    cover: { width: 48, height: 48, borderRadius: 16, backgroundColor: V4.surface },
    coverEmpty: { alignItems: 'center', justifyContent: 'center', backgroundColor: V4.redSoft },
    coverText: { ...T.h, color: V4.red },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    crewName: { ...T.bodyB, fontSize: 16, color: V4.ink, flexShrink: 1 },
    leader: {
        flexDirection: 'row', alignItems: 'center', gap: 3,
        backgroundColor: V4.redSoft, borderRadius: R4.full, paddingHorizontal: 8, paddingVertical: 2,
    },
    leaderText: { ...T.caption, fontSize: 11, color: V4.red },
    tags: { ...T.small, color: V4.ink3, marginTop: 2 },

    status: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: V4.redSoft,
    },
    statusRed: { backgroundColor: V4.red },
    statusOff: { backgroundColor: V4.surface },
    liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: V4.bg },
    statusText: { ...T.caption, fontSize: 11, color: V4.red },
    statusTextRed: { color: V4.onRed },
    statusTextOff: { color: V4.ink3 },

    barRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 },
    barPct: { ...T.caption, color: V4.ink2, minWidth: 38, textAlign: 'right' },
});
