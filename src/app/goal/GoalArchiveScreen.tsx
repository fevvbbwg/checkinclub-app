import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useArchivedGoals } from '@hooks/goal/useArchivedGoals';
import { GoalResponse, GOAL_TYPE_INFO } from '@/types/goal';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Progress from '@components/v4/Progress';
import { R4, T, V4 } from '@/constants/v4';

const rise = (i: number) => FadeInDown.delay(60 + Math.min(i, 8) * 60).springify().damping(18).stiffness(170);

/** 완주만 빨강. 부분 달성 · 미완주는 회색 단계로 — 지난 일에 경고색을 칠하지 않는다 */
function rateMeta(rate: number) {
    if (rate >= 100) return { text: '완주', tone: 'red' as const };
    if (rate >= 50) return { text: '부분 달성', tone: 'ink' as const };
    return { text: '미완주', tone: 'off' as const };
}

function fmt(s?: string) {
    return s?.slice(0, 10).replace(/-/g, '.') ?? '';
}

function ArchiveCard({ goal, index }: { goal: GoalResponse; index: number }) {
    const typeLabel = GOAL_TYPE_INFO[goal.goalType]?.label ?? '목표';
    const meta = rateMeta(goal.completionRate);
    const pct = Math.round(goal.completionRate);

    return (
        <Animated.View entering={rise(index)}>
            <Card
                onPress={() => router.push({ pathname: '/goal/[goalId]/GoalRaceScreen', params: { goalId: String(goal.goalId) } })}
            >
                <View style={styles.cardHead}>
                    <View style={[styles.disc, meta.tone === 'red' && styles.discRed]}>
                        <Ionicons
                            name={pct >= 100 ? 'trophy' : 'flag-outline'}
                            size={18}
                            color={meta.tone === 'red' ? V4.red : V4.ink3}
                        />
                    </View>
                    <View style={styles.flex}>
                        <Text style={styles.type}>{typeLabel}</Text>
                        <Text style={styles.cardTitle} numberOfLines={2}>{goal.title}</Text>
                    </View>
                    <View style={[styles.status, meta.tone === 'red' && styles.statusRed]}>
                        <Text style={[styles.statusText, meta.tone === 'red' && styles.statusTextRed, meta.tone === 'off' && styles.statusTextOff]}>
                            {meta.text}
                        </Text>
                    </View>
                </View>

                <View style={styles.barRow}>
                    <Progress percent={Math.min(pct, 100)} height={6} delay={120 + Math.min(index, 8) * 70} style={styles.flex} />
                    <Text style={styles.barPct}>{pct}%</Text>
                </View>
                <Text style={styles.dateText}>{fmt(goal.startDate)} ~ {fmt(goal.targetDate)}</Text>
            </Card>
        </Animated.View>
    );
}

export default function GoalArchiveScreen() {
    const { goals, loading, reload } = useArchivedGoals();

    const done = goals.filter((g) => g.completionRate >= 50);
    const undone = goals.filter((g) => g.completionRate < 50);

    return (
        <Screen
            showBack
            aura
            title="지난 레이스"
            subtitle={goals.length > 0 ? `총 ${goals.length}개의 레이스 기록` : 'RACE ARCHIVE'}
            refreshing={loading}
            onRefresh={reload}
        >
            {loading && goals.length === 0 ? (
                <View style={styles.loading}><ActivityIndicator color={V4.red} /></View>
            ) : goals.length === 0 ? (
                <Animated.View entering={rise(0)}>
                    <Card style={styles.empty}>
                        <Ionicons name="trophy-outline" size={30} color={V4.ink4} />
                        <Text style={styles.emptyTitle}>아직 완료된 레이스가 없어요</Text>
                        <Text style={styles.emptySub}>목표 기간이 끝나면 여기에 모여요</Text>
                    </Card>
                </Animated.View>
            ) : (
                <>
                    {done.length > 0 && (
                        <>
                            <Text style={styles.section}>완주 · 부분 달성</Text>
                            {done.map((g, i) => <ArchiveCard key={g.goalId} goal={g} index={i} />)}
                        </>
                    )}

                    {undone.length > 0 && (
                        <>
                            <Text style={styles.section}>다음엔 더 잘할 수 있어요</Text>
                            {undone.map((g, i) => <ArchiveCard key={g.goalId} goal={g} index={done.length + i} />)}
                        </>
                    )}
                </>
            )}
        </Screen>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    loading: { paddingVertical: 60, alignItems: 'center' },

    section: { ...T.h, color: V4.ink, marginTop: 6 },

    cardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
    disc: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    discRed: { backgroundColor: V4.redSoft },
    type: { ...T.caption, color: V4.ink3 },
    cardTitle: { ...T.bodyB, color: V4.ink, marginTop: 2 },
    status: { borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: V4.surface },
    statusRed: { backgroundColor: V4.redSoft },
    statusText: { ...T.caption, fontSize: 11, color: V4.ink2 },
    statusTextRed: { color: V4.red },
    statusTextOff: { color: V4.ink3 },

    barRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
    barPct: { ...T.bodyB, fontSize: 14, color: V4.ink, minWidth: 40, textAlign: 'right' },
    dateText: { ...T.caption, color: V4.ink3, marginTop: 8 },

    empty: { alignItems: 'center', gap: 8, paddingVertical: 36 },
    emptyTitle: { ...T.bodyB, color: V4.ink, marginTop: 4 },
    emptySub: { ...T.small, color: V4.ink3 },
});
