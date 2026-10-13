import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import goalService from '@services/goalService';
import { GoalResponse } from '@/types/goal';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import Progress from '@components/v4/Progress';
import MorphText from '@components/v4/MorphText';
import { R4, T, V4 } from '@/constants/v4';

const rise = (i: number) => FadeInDown.delay(60 + Math.min(i, 8) * 60).springify().damping(18).stiffness(170);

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
        <Screen showBack aura title="내 레이스 현황">
            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator color={V4.red} />
                </View>
            ) : (
                <>
                    {/* 진행 중만 빨강 — 지금 달리고 있는 것 */}
                    <Animated.View entering={rise(0)} style={styles.summary}>
                        <Summary n={ongoing.length} label="진행 중" hot />
                        <Summary n={completed.length} label="완료" />
                        <Summary n={avg} label="평균 달성률" suffix="%" />
                    </Animated.View>

                    <Text style={styles.section}>진행 중인 레이스</Text>
                    {ongoing.length === 0 ? (
                        <Animated.View entering={rise(1)}>
                            <Card style={styles.empty}>
                                <Ionicons name="flag-outline" size={28} color={V4.ink4} />
                                <Text style={styles.emptyText}>진행 중인 레이스가 없어요.</Text>
                            </Card>
                        </Animated.View>
                    ) : (
                        ongoing.map((g, i) => {
                            const pct = Math.max(0, Math.min(100, Math.round(g.completionRate ?? 0)));
                            return (
                                <Animated.View key={g.goalId} entering={rise(i + 1)}>
                                    <Card onPress={() => open(g.goalId)}>
                                        <View style={styles.rowBetween}>
                                            <Text style={styles.cat} numberOfLines={1}>{g.category || '진행 중'}</Text>
                                            <View style={styles.chip}>
                                                <Text style={styles.chipText}>{g.dDayLabel || `D-${g.daysRemaining}`}</Text>
                                            </View>
                                        </View>
                                        <Text style={styles.goalTitle} numberOfLines={2}>{g.title}</Text>
                                        <Text style={styles.date}>{fmt(g.startDate)} ~ {fmt(g.targetDate)}</Text>
                                        <View style={styles.barRow}>
                                            <Progress percent={pct} height={6} delay={120 + Math.min(i, 8) * 70} style={styles.flex} />
                                            <Text style={styles.barPct}>{pct}%</Text>
                                        </View>
                                    </Card>
                                </Animated.View>
                            );
                        })
                    )}

                    {past.length > 0 && (
                        <>
                            <Text style={[styles.section, styles.sectionGap]}>지난 레이스</Text>
                            <Animated.View entering={rise(ongoing.length + 1)}>
                                <Card padding={0}>
                                    {past.map((g, i) => {
                                        const done = g.status === 'COMPLETED' || (g.checkInRate ?? 0) >= 100;
                                        return (
                                            <Press
                                                key={g.goalId}
                                                scale={0.98}
                                                onPress={() => open(g.goalId)}
                                                style={[styles.pastRow, i > 0 && styles.divider]}
                                            >
                                                <View style={[styles.pastDot, done && styles.pastDotDone]}>
                                                    <Ionicons
                                                        name={done ? 'trophy' : 'flag-outline'}
                                                        size={15}
                                                        color={done ? V4.red : V4.ink3}
                                                    />
                                                </View>
                                                <View style={styles.flex}>
                                                    <Text style={styles.pastTitle} numberOfLines={1}>{g.title}</Text>
                                                    <Text style={styles.date}>
                                                        {fmt(g.targetDate)} · {Math.round(g.completionRate ?? 0)}% 달성
                                                    </Text>
                                                </View>
                                                <Text style={[styles.pastBadge, done && styles.pastBadgeDone]}>
                                                    {done ? '완주' : '레이스 종료'}
                                                </Text>
                                            </Press>
                                        );
                                    })}
                                </Card>
                            </Animated.View>
                        </>
                    )}
                </>
            )}
        </Screen>
    );
}

function Summary({ n, label, suffix, hot }: { n: number; label: string; suffix?: string; hot?: boolean }) {
    return (
        <View style={styles.summaryItem}>
            <View style={styles.summaryValue}>
                <MorphText value={n} style={[styles.summaryNum, hot && { color: V4.red }]} />
                {!!suffix && <Text style={styles.summaryUnit}>{suffix}</Text>}
            </View>
            <Text style={styles.summaryLabel}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    center: { alignItems: 'center', paddingVertical: 60 },

    summary: { flexDirection: 'row', gap: 10 },
    summaryItem: {
        flex: 1, alignItems: 'center', gap: 2,
        backgroundColor: V4.surface, borderRadius: R4.md, paddingVertical: 16,
    },
    summaryValue: { flexDirection: 'row', alignItems: 'flex-end', gap: 1 },
    summaryNum: { ...T.num, fontSize: 26, lineHeight: 30, color: V4.ink },
    summaryUnit: { ...T.small, color: V4.ink3, marginBottom: 3 },
    summaryLabel: { ...T.caption, color: V4.ink3 },

    section: { ...T.h, color: V4.ink, marginTop: 10 },
    sectionGap: { marginTop: 18 },

    empty: { alignItems: 'center', gap: 10, paddingVertical: 30 },
    emptyText: { ...T.body, color: V4.ink3 },

    rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    cat: { flex: 1, ...T.caption, color: V4.ink3 },
    chip: { backgroundColor: V4.redSoft, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 4 },
    chipText: { ...T.caption, color: V4.red },
    goalTitle: { ...T.h, color: V4.ink, marginTop: 8 },
    date: { ...T.caption, color: V4.ink3, marginTop: 4 },
    barRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
    barPct: { ...T.bodyB, color: V4.ink, minWidth: 40, textAlign: 'right' },

    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    pastRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 14 },
    pastDot: {
        width: 34, height: 34, borderRadius: 17, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    pastDotDone: { backgroundColor: V4.redSoft },
    pastTitle: { ...T.bodyB, color: V4.ink },
    pastBadge: { ...T.caption, color: V4.ink3 },
    pastBadgeDone: { color: V4.red },
});
