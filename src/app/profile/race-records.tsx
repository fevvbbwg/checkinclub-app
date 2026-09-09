import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import PixelIcon from '@components/pixel/PixelIcon';
import goalService from '@services/goalService';
import { GoalResponse } from '@/types/goal';
import { SegmentMask } from '@components/ui/progress/SegmentProgress';
import GlassView from '@components/common/GlassView';

const HC = {
    text: '#101B36', sub: '#6B7897', faint: '#9AA5BD', red: '#E8192C', purple: '#1E3F94', green: '#1E3F94',
    card: 'rgba(255, 255, 255, 0.24)', cardBorder: 'rgba(255,255,255,0.95)',
};
const softShadow = { shadowColor: '#13285F', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.13, shadowRadius: 16, elevation: 3 };

function fmt(s?: string) {
    if (!s) return '';
    return s.slice(0, 10).replace(/-/g, '.');
}

export default function RaceRecordsScreen() {
    const [loading, setLoading] = useState(true);
    const [active, setActive] = useState<GoalResponse[]>([]);
    const [archived, setArchived] = useState<GoalResponse[]>([]);

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const [a, ar] = await Promise.all([
                    goalService.getMyGoals().catch(() => []),
                    goalService.getArchivedGoals().catch(() => []),
                ]);
                if (!alive) return;
                setActive(Array.isArray(a) ? a : []);
                setArchived(Array.isArray(ar) ? ar : []);
            } finally {
                if (alive) setLoading(false);
            }
        })();
        return () => { alive = false; };
    }, []);

    const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const ongoing = active.filter((g) => g.status !== 'COMPLETED' && (!g.targetDate || g.targetDate >= today));
    const endedFromActive = active.filter((g) => g.status === 'COMPLETED' || (g.targetDate != null && g.targetDate < today));

    const pastMap = new Map<number, GoalResponse>();
    [...endedFromActive, ...archived].forEach((g) => pastMap.set(g.goalId, g));
    const past = Array.from(pastMap.values()).sort((a, b) => (b.targetDate ?? '').localeCompare(a.targetDate ?? ''));

    const all = [...ongoing, ...past];
    const completed = past.filter((g) => g.status === 'COMPLETED' || (g.checkInRate ?? 0) >= 100);
    const avg = all.length ? Math.round(all.reduce((s, g) => s + (g.completionRate ?? 0), 0) / all.length) : 0;

    const open = (goalId: number) =>
        router.push({ pathname: '/goal/[goalId]/GoalRaceScreen', params: { goalId: String(goalId) } });

    return (
        <SafeAreaView style={styles.screen} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
                    <Ionicons name="chevron-back" size={22} color={HC.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>내 레이스 현황</Text>
                <View style={{ width: 38 }} />
            </View>

            {loading ? (
                <View style={styles.center}>
                    <View style={styles.coachDisc}><PixelIcon name="aiBuddy" size={40} /></View>
                    <ActivityIndicator color={HC.red} style={{ marginTop: 14 }} />
                </View>
            ) : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                    <GlassView style={[styles.summary, softShadow]}>
                        <Summary n={ongoing.length} label="진행 중" color={HC.red} pix="flag" />
                        <View style={styles.summaryDivider} />
                        <Summary n={completed.length} label="완료" color={HC.green} pix="trophy" />
                        <View style={styles.summaryDivider} />
                        <Summary n={avg} label="평균 달성률" color={HC.purple} pix="chart" suffix="%" />
                    </GlassView>

                    <Text style={styles.section}>진행 중인 레이스</Text>
                    {ongoing.length === 0 ? (
                        <GlassView style={[styles.card, softShadow, styles.empty]}>
                            <PixelIcon name="flag" size={34} />
                            <Text style={styles.emptyText}>진행 중인 레이스가 없어요.</Text>
                        </GlassView>
                    ) : (
                        ongoing.map((g) => {
                            const pct = Math.max(0, Math.min(100, Math.round(g.completionRate ?? 0)));
                            return (
                                <TouchableOpacity key={g.goalId} style={[styles.card, softShadow]} onPress={() => open(g.goalId)} activeOpacity={0.9}>
                                    <View style={styles.rowBetween}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                                            {g.category ? <View style={styles.catBadge}><Text style={styles.catText} numberOfLines={1}>{g.category}</Text></View> : null}
                                        </View>
                                        <Text style={styles.dday}>{g.dDayLabel || `D-${g.daysRemaining}`}</Text>
                                    </View>
                                    <Text style={styles.goalTitle} numberOfLines={2}>{g.title}</Text>
                                    <Text style={styles.goalDate}>{fmt(g.startDate)} ~ {fmt(g.targetDate)}</Text>
                                    <View style={styles.barRow}>
                                        <View style={styles.barTrack}><View style={[styles.barFill, { width: `${pct}%` }]} /><SegmentMask /></View>
                                        <Text style={styles.barPct}>{pct}%</Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        })
                    )}

                    {past.length > 0 && (
                        <>
                            <Text style={[styles.section, { marginTop: 22 }]}>지난 레이스</Text>
                            {past.map((g) => {
                                const done = g.status === 'COMPLETED' || (g.checkInRate ?? 0) >= 100;
                                return (
                                    <TouchableOpacity key={g.goalId} style={[styles.pastRow, softShadow]} onPress={() => open(g.goalId)} activeOpacity={0.85}>
                                        <View style={[styles.pastDisc, { backgroundColor: done ? '#E8EEFB' : '#EFF3FB' }]}>
                                            <PixelIcon name={done ? 'trophy' : 'flag'} size={16} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.pastTitle} numberOfLines={1}>{g.title}</Text>
                                            <Text style={styles.pastMeta}>{fmt(g.targetDate)} · {Math.round(g.completionRate ?? 0)}% 달성</Text>
                                        </View>
                                        <Text style={[styles.pastBadge, { color: done ? HC.green : HC.faint }]}>{done ? '완주' : '레이스 종료'}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </>
                    )}
                </ScrollView>
            )}
        </SafeAreaView>
    );
}

function Summary({ n, label, color, pix, suffix }: { n: number; label: string; color: string; pix: string; suffix?: string }) {
    return (
        <View style={styles.summaryItem}>
            <GlassView style={[styles.summaryIcon, { backgroundColor: 'rgba(255, 255, 255, 0.24)' }]}><PixelIcon name={pix} size={16} /></GlassView>
            <Text style={[styles.summaryNum, { color }]}>{n}{suffix ?? ''}</Text>
            <Text style={styles.summaryLabel}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: 'transparent' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 10 },
    backBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    coachDisc: { width: 80, height: 80, borderRadius: 22, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center' },
    scroll: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 120 },

    summary: { flexDirection: 'row', alignItems: 'center', backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 22, paddingVertical: 16, marginBottom: 20 },
    summaryItem: { flex: 1, alignItems: 'center' },
    summaryIcon: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
    summaryNum: { fontSize: 24, fontFamily: 'Mona' },
    summaryLabel: { fontSize: 12.5, fontFamily: 'Mona', color: HC.sub, marginTop: 2 },
    summaryDivider: { width: 1, height: 38, backgroundColor: '#EFF3FB' },

    section: { fontSize: 12, fontFamily: 'Mona', color: HC.sub, marginBottom: 10, marginLeft: 2 },

    card: { backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 22, padding: 16, marginBottom: 12 },
    rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    catBadge: { backgroundColor: '#EFF3FB', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3, maxWidth: 140 },
    catText: { fontSize: 12.5, fontFamily: 'Mona', color: HC.purple },
    dday: { fontSize: 12, fontFamily: 'Mona', color: HC.red },
    goalTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginTop: 8, lineHeight: 18 },
    goalDate: { fontSize: 12.5, fontFamily: 'Mona', color: HC.faint, marginTop: 4 },
    barRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
    barTrack: { flex: 1, height: 7, borderRadius: 999, backgroundColor: '#EFF3FB', overflow: 'hidden' },
    barFill: { height: 7, borderRadius: 999, backgroundColor: HC.red },
    barPct: { fontSize: 12, fontFamily: 'Mona', color: HC.red, width: 38, textAlign: 'right' },

    pastRow: { flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 20, padding: 13, marginBottom: 9 },
    pastDisc: { width: 34, height: 34, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    pastTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text },
    pastMeta: { fontSize: 12.5, fontFamily: 'Mona', color: HC.faint, marginTop: 2 },
    pastBadge: { fontSize: 12, fontFamily: 'Mona' },

    empty: { alignItems: 'center', paddingVertical: 30 },
    emptyText: { fontSize: 12, fontFamily: 'Mona', color: HC.sub, marginTop: 12 },
});
