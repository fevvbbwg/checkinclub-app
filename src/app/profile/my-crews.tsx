import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import PixelIcon from '@components/pixel/PixelIcon';
import crewService, { CrewMyListResponse } from '@services/CrewService';
import { resolveImageUrl } from '@utils/image';
import { SegmentMask } from '@components/ui/progress/SegmentProgress';

const HC = {
    text: '#101B36', sub: '#6B7897', faint: '#9AA5BD', red: '#E8192C', purple: '#1E3F94', green: '#1E3F94',
    card: 'rgba(255, 255, 255, 0.24)', cardBorder: 'rgba(255,255,255,0.95)',
};
const softShadow = { shadowColor: '#13285F', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.13, shadowRadius: 16, elevation: 3 };

const STATUS: Record<string, { label: string; color: string; bg: string }> = {
    RECRUITING: { label: '모집중', color: '#1E3F94', bg: '#E8EEFB' },
    IN_PROGRESS: { label: '활동중', color: '#E8192C', bg: '#FFECEF' },
    COMPLETED: { label: '종료', color: '#9AA5BD', bg: '#EFF3FB' },
};

function pct(p?: string) {
    if (!p) return 0;
    const n = parseInt(String(p).replace(/[^0-9]/g, ''), 10);
    return isNaN(n) ? 0 : Math.max(0, Math.min(100, n));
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
        <SafeAreaView style={styles.screen} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
                    <Ionicons name="chevron-back" size={22} color={HC.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>내 크루 목록</Text>
                <TouchableOpacity onPress={() => router.push('/crew/CreateCrewScreen' as any)} style={styles.backBtn} activeOpacity={0.7}>
                    <PixelIcon name="plus" size={16} />
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.center}>
                    <View style={styles.coachDisc}><PixelIcon name="people" size={40} /></View>
                    <ActivityIndicator color={HC.red} style={{ marginTop: 14 }} />
                </View>
            ) : crews.length === 0 ? (
                <View style={styles.center}>
                    <PixelIcon name="people" size={44} />
                    <Text style={styles.emptyText}>아직 참여 중인 크루가 없어요</Text>
                    <TouchableOpacity style={styles.findBtn} onPress={() => router.push('/crew' as any)} activeOpacity={0.85}>
                        <Text style={styles.findBtnText}>크루 둘러보기</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                    <Text style={styles.countText}>참여 중인 크루 {crews.length}개</Text>
                    {crews.map((c) => {
                        const meta = STATUS[c.status ?? 'RECRUITING'] ?? STATUS.RECRUITING;
                        const fill = pct(c.progress);
                        return (
                            <TouchableOpacity key={c.crewId} style={[styles.card, softShadow]} onPress={() => open(c.crewId)} activeOpacity={0.9}>
                                <View style={styles.cardHead}>
                                    {c.coverImageUrl ? (
                                        <Image source={{ uri: resolveImageUrl(c.coverImageUrl) }} style={styles.crewImg} />
                                    ) : (
                                        <View style={styles.crewImg}><PixelIcon name="trophy" size={26} /></View>
                                    )}
                                    <View style={{ flex: 1 }}>
                                        <View style={styles.titleRow}>
                                            <Text style={styles.crewName} numberOfLines={1}>{c.crewName}</Text>
                                            {c.isLeader ? <View style={styles.leaderBadge}><Text style={styles.leaderText}>리더</Text></View> : null}
                                        </View>
                                        <View style={styles.tagRow}>
                                            {c.trackTheme ? <Text style={styles.tag}>#{c.trackTheme}</Text> : null}
                                            <Text style={styles.tag}>{c.currentMembersCount}/{c.maxMembers}명</Text>
                                        </View>
                                    </View>
                                    <View style={[styles.statusBadge, { backgroundColor: meta.bg }]}>
                                        <Text style={[styles.statusText, { color: meta.color }]}>{meta.label}</Text>
                                    </View>
                                </View>
                                <View style={styles.barRow}>
                                    <View style={styles.barTrack}><View style={[styles.barFill, { width: `${fill}%` }]} /><SegmentMask /></View>
                                    <Text style={styles.barPct}>{c.progress || `${fill}%`}</Text>
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: 'transparent' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 10 },
    backBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
    coachDisc: { width: 80, height: 80, borderRadius: 22, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center' },
    emptyText: { fontSize: 12, fontFamily: 'Mona', color: HC.sub, marginTop: 14 },
    findBtn: { marginTop: 16, backgroundColor: HC.red, borderRadius: 18, paddingHorizontal: 20, paddingVertical: 11 },
    findBtnText: { fontSize: 12, fontFamily: 'Mona', color: '#fff' },

    scroll: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 120 },
    countText: { fontSize: 12, fontFamily: 'Mona', color: HC.sub, marginBottom: 12, marginLeft: 2 },

    card: { backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 22, padding: 16, marginBottom: 12 },
    cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    crewImg: { width: 50, height: 50, borderRadius: 18, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    crewName: { fontSize: 12, fontFamily: 'Mona', color: HC.text, flexShrink: 1 },
    leaderBadge: { backgroundColor: '#FFECEF', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
    leaderText: { fontSize: 12, fontFamily: 'Mona', color: HC.red },
    tagRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
    tag: { fontSize: 12.5, fontFamily: 'Mona', color: HC.faint },
    statusBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
    statusText: { fontSize: 12, fontFamily: 'Mona' },

    barRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 },
    barTrack: { flex: 1, height: 7, borderRadius: 999, backgroundColor: '#EFF3FB', overflow: 'hidden' },
    barFill: { height: 7, borderRadius: 999, backgroundColor: HC.red },
    barPct: { fontSize: 12, fontFamily: 'Mona', color: HC.red, minWidth: 38, textAlign: 'right' },
});
