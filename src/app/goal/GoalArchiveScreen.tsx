import React from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useArchivedGoals } from '@hooks/goal/useArchivedGoals';
import { GoalResponse, GOAL_TYPE_INFO } from '@/types/goal';
import PixelIcon from '@components/pixel/PixelIcon';
import { SegmentMask } from '@components/ui/progress/SegmentProgress';
import GlassView from '@components/common/GlassView';

const HC = {
    red: '#E8192C',
    text: '#183472',
    sub: '#6B7897',
    faint: '#9AA5BD',
    card: 'rgba(255, 255, 255, 0.24)',
    cardBorder: 'rgba(255,255,255,0.95)',
};

const softShadow = {
    shadowColor: '#13285F',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.13,
    shadowRadius: 16,
    elevation: 3,
};

const TYPE_COLOR: Record<string, { fg: string; bg: string }> = {
    TYPE_A: { fg: '#1E3F94', bg: '#E8EEFB' },
    TYPE_B: { fg: '#1E3F94', bg: '#E8EEFB' },
    TYPE_C: { fg: '#1E3F94', bg: '#E8EEFB' },
    TYPE_D: { fg: '#D33D67', bg: '#FFECEF' },
};

function rateMeta(rate: number) {
    if (rate >= 100) return { text: '완주', color: '#1E3F94' };
    if (rate >= 50) return { text: '부분 달성', color: '#F39B28' };
    return { text: '미완주', color: HC.faint };
}

function fmt(s?: string) {
    return s?.slice(0, 10).replace(/-/g, '.') ?? '';
}

function ArchiveCard({ goal }: { goal: GoalResponse }) {
    const typeColor = TYPE_COLOR[goal.goalType] ?? TYPE_COLOR.TYPE_D;
    const typeLabel = GOAL_TYPE_INFO[goal.goalType]?.label ?? '목표';
    const meta = rateMeta(goal.completionRate);
    const pct = Math.round(goal.completionRate);

    return (
        <TouchableOpacity
            activeOpacity={0.9}
            style={[styles.card, softShadow]}
            onPress={() => router.push({ pathname: '/goal/[goalId]/GoalRaceScreen', params: { goalId: String(goal.goalId) } })}
        >
            <View style={styles.cardHead}>
                <View style={styles.disc}><PixelIcon name={pct >= 100 ? 'trophy' : 'flag'} size={26} /></View>
                <View style={{ flex: 1 }}>
                    <View style={[styles.badge, { backgroundColor: typeColor.bg }]}>
                        <Text style={[styles.badgeText, { color: typeColor.fg }]}>{typeLabel}</Text>
                    </View>
                    <Text style={styles.cardTitle} numberOfLines={2}>{goal.title}</Text>
                </View>
                <View style={[styles.statusPill, { backgroundColor: meta.color + '22' }]}>
                    <Text style={[styles.statusText, { color: meta.color }]}>{meta.text}</Text>
                </View>
            </View>

            <Text style={styles.dateText}>{fmt(goal.startDate)} ~ {fmt(goal.targetDate)}</Text>

            <View style={styles.barRow}>
                <View style={styles.barTrack}><View style={[styles.barFill, { width: `${Math.min(pct, 100)}%`, backgroundColor: meta.color }]} /><SegmentMask /></View>
                <Text style={[styles.barPct, { color: meta.color }]}>{pct}%</Text>
            </View>
        </TouchableOpacity>
    );
}

export default function GoalArchiveScreen() {
    const { goals, loading, reload } = useArchivedGoals();

    const done = goals.filter((g) => g.completionRate >= 50);
    const undone = goals.filter((g) => g.completionRate < 50);

    return (
        <SafeAreaView style={styles.screen}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.8}>
                    <Ionicons name="chevron-back" size={20} color={HC.text} />
                </TouchableOpacity>
                <View>
                    <Text style={styles.headerTitle}>지난 레이스</Text>
                    <Text style={styles.headerSub}>RACE ARCHIVE</Text>
                </View>
                <View style={{ width: 40 }} />
            </View>

            {loading && goals.length === 0 ? (
                <View style={styles.loadingBox}><ActivityIndicator size="large" color={HC.red} /></View>
            ) : (
                <ScrollView
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={HC.red} />}
                >
                    {goals.length === 0 ? (
                        <GlassView style={[styles.emptyBox, softShadow]}>
                            <PixelIcon name="trophy" size={44} />
                            <Text style={styles.emptyTitle}>아직 완료된 레이스가 없어요</Text>
                            <Text style={styles.emptySub}>목표 기간이 끝나면 여기에 모여요</Text>
                        </GlassView>
                    ) : (
                        <>
                            <Text style={styles.countLabel}>총 {goals.length}개의 레이스 기록</Text>

                            {done.length > 0 && (
                                <>
                                    <View style={styles.sectionHead}>
                                        <PixelIcon name="trophy" size={14} />
                                        <Text style={styles.sectionText}>완주 · 부분 달성</Text>
                                    </View>
                                    {done.map((g) => <ArchiveCard key={g.goalId} goal={g} />)}
                                </>
                            )}

                            {undone.length > 0 && (
                                <>
                                    <View style={styles.sectionHead}>
                                        <PixelIcon name="flag" size={14} />
                                        <Text style={styles.sectionText}>다음엔 더 잘할 수 있어요</Text>
                                    </View>
                                    {undone.map((g) => <ArchiveCard key={g.goalId} goal={g} />)}
                                </>
                            )}
                        </>
                    )}
                </ScrollView>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: 'transparent' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 6 },
    backBtn: { width: 40, height: 40, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.24)', alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text, textAlign: 'center' },
    headerSub: { fontSize: 12, fontFamily: 'Mona', color: HC.faint, textAlign: 'center', letterSpacing: 1.5, marginTop: 1 },

    loadingBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    list: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 40 },
    countLabel: { fontSize: 12, color: HC.faint, fontFamily: 'Mona', marginBottom: 14, marginLeft: 2 },

    sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6, marginBottom: 10, marginLeft: 2 },
    sectionText: { fontSize: 12, fontFamily: 'Mona', color: HC.sub },

    card: { backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 22, padding: 16, marginBottom: 12 },
    cardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
    disc: { width: 46, height: 46, borderRadius: 18, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center' },
    badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 },
    badgeText: { fontSize: 12, fontFamily: 'Mona' },
    cardTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginTop: 5 },
    statusPill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
    statusText: { fontSize: 12, fontFamily: 'Mona' },

    dateText: { fontSize: 12, color: HC.faint, fontFamily: 'Mona', marginTop: 12 },
    barRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
    barTrack: { flex: 1, height: 6, borderRadius: 6, backgroundColor: '#EFF3FB', overflow: 'hidden' },
    barFill: { height: 6, borderRadius: 6 },
    barPct: { fontSize: 12, fontFamily: 'Mona', width: 40, textAlign: 'right' },

    emptyBox: { alignItems: 'center', paddingVertical: 40, backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 22, marginTop: 20 },
    emptyTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginTop: 14 },
    emptySub: { fontSize: 12, color: HC.sub, fontFamily: 'Mona', marginTop: 6 },
});
