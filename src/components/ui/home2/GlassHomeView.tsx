import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import GlassView from '@components/common/GlassView';
import PixelIcon from '@components/pixel/PixelIcon';
import SegmentProgress from '@components/ui/progress/SegmentProgress';
import type { DashboardResponse } from '@/types/goal';

const INK = '#183472';
const INK2 = '#3D4A68';
const MUTED = '#3D4A68';
const MUTED_B = '#6B7897';
const DIM = '#6B7897';
const RED = '#E8192C';

const WDAY = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function stamp() {
    const d = new Date();
    return `${WDAY[d.getDay()]} · ${MON[d.getMonth()]} ${d.getDate()}`;
}

function greeting() {
    const h = new Date().getHours();
    if (h < 6) return '좋은 새벽이에요';
    if (h < 12) return '좋은 아침이에요';
    if (h < 18) return '좋은 오후예요';
    return '좋은 저녁이에요';
}

function Checkbox({ done }: { done: boolean }) {
    if (!done) return <View style={styles.boxOff} />;
    return (
        <View style={styles.boxOn}>
            <PixelIcon name="check" size={11} tint="#FFFFFF" />
        </View>
    );
}

export default function GlassHomeView({ dashboard }: { dashboard: DashboardResponse | null }) {
    const nickname = dashboard?.nickname || dashboard?.username || '레이서';
    const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const goals = (dashboard?.activeGoals ?? []).filter((g) => g.targetDate == null || g.targetDate >= today);
    const tasks = dashboard?.todayTasks ?? [];

    const remaining = tasks.filter((t) => t.status !== 'COMPLETED').length;
    const lead = goals.length === 0
        ? '아직 진행 중인 레이스가 없어요. 첫 목표를 만들어 볼까요?'
        : remaining === 0
            ? '오늘 할 일을 모두 끝냈어요. 연속 기록이 이어집니다.'
            : `오늘 ${remaining}개의 할 일이 남았어요. 하나만 끝내도 연속은 이어집니다.`;

    const lapOf = (goalId: number) => {
        const t = tasks.filter((x) => x.goalId === goalId);
        return { done: t.filter((x) => x.status === 'COMPLETED').length, total: t.length };
    };

    return (
        <View>
            <View style={styles.metaRow}>
                <Text style={styles.stamp}>{stamp()}</Text>
                <Text style={styles.lv}>LV {dashboard?.vehicleLevel ?? 1}</Text>
            </View>

            <GlassView intensity={20} style={styles.hero}>
                <PixelIcon name="car" size={34} tint={RED} />
                <View style={styles.heroText}>
                    <Text style={styles.heroTitle}>{nickname}님, {greeting()}</Text>
                    <Text style={styles.heroBody}>{lead}</Text>
                </View>
            </GlassView>

            <View style={styles.sectionRow}>
                <Text style={styles.sectionLabel}>진행 중인 레이스</Text>
                <Text style={styles.sectionCount}>{goals.length}</Text>
            </View>

            <View style={styles.raceList}>
                {goals.map((g) => {
                    const pct = Math.max(0, Math.min(100, Math.round(g.completionRate ?? 0)));
                    const lap = lapOf(g.goalId);
                    const dday = g.dDayLabel || `D-${g.daysRemaining}`;
                    return (
                        <TouchableOpacity
                            key={g.goalId}
                            activeOpacity={0.9}
                            onPress={() => router.push({ pathname: '/goal/[goalId]/GoalRaceScreen', params: { goalId: String(g.goalId) } })}
                        >
                            <GlassView intensity={15} style={styles.race}>
                                <View style={styles.raceHead}>
                                    <Text style={styles.raceTitle} numberOfLines={1}>{g.title}</Text>
                                    <View style={styles.pctRow}>
                                        <Text style={styles.pct}>{pct}</Text>
                                        <Text style={styles.pctUnit}>%</Text>
                                    </View>
                                </View>
                                <SegmentProgress percent={pct} racer />
                                <Text style={styles.raceMeta}>
                                    {dday} · LAP {lap.done} / {lap.total} · {lap.total > 0 && lap.done === lap.total ? '오늘 완료' : '오늘 미완료'}
                                </Text>
                            </GlassView>
                        </TouchableOpacity>
                    );
                })}
            </View>

            <Text style={[styles.sectionLabel, styles.sectionSolo]}>오늘 할 일</Text>

            <GlassView intensity={13} style={styles.tasks}>
                {tasks.length === 0 ? (
                    <View style={styles.taskRow}>
                        <Text style={styles.taskText}>오늘 예정된 할 일이 없어요.</Text>
                    </View>
                ) : (
                    tasks.map((t, i) => {
                        const done = t.status === 'COMPLETED';
                        return (
                            <View key={t.taskId}>
                                {i > 0 && <View style={styles.divider} />}
                                <View style={styles.taskRow}>
                                    <Checkbox done={done} />
                                    <Text style={[styles.taskText, done && styles.taskDone]} numberOfLines={1}>
                                        {t.title}
                                    </Text>
                                </View>
                            </View>
                        );
                    })
                )}
            </GlassView>
        </View>
    );
}

const styles = StyleSheet.create({
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 },
    stamp: { fontSize: 12, fontFamily: 'Mona', color: MUTED, letterSpacing: 0.72 },
    lv: { fontSize: 12, fontFamily: 'Mona', color: '#FCFCFA', backgroundColor: INK, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 7, letterSpacing: 0.72, overflow: 'hidden' },

    hero: {
        marginTop: 16, borderRadius: 26, paddingVertical: 18, paddingHorizontal: 17,
        backgroundColor: 'rgba(255, 254, 250, 0.14)',
        borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.82)',
        flexDirection: 'row', gap: 14, alignItems: 'flex-start',
        shadowColor: '#13285F', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.14, shadowRadius: 32, elevation: 3,
    },
    heroText: { flex: 1, gap: 6 },
    heroTitle: { fontSize: 24, fontFamily: 'Mona', color: INK, letterSpacing: -0.6, lineHeight: 32 },
    heroBody: { fontSize: 12, fontFamily: 'Mona', color: INK2, lineHeight: 18 },

    sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 22, paddingHorizontal: 6 },
    sectionSolo: { marginTop: 22, paddingHorizontal: 6 },
    sectionLabel: { fontSize: 12, fontFamily: 'Mona', color: MUTED, letterSpacing: 1.2 },
    sectionCount: { fontSize: 12, fontFamily: 'Mona', color: '#6B7897', letterSpacing: 1.2 },

    raceList: { gap: 10, marginTop: 10 },
    race: {
        borderRadius: 22, paddingVertical: 15, paddingHorizontal: 16,
        backgroundColor: 'rgba(255, 254, 250, 0.13)',
        borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.78)',
        gap: 11,
    },
    raceHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
    raceTitle: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: INK },
    pctRow: { flexDirection: 'row', alignItems: 'baseline', gap: 1 },
    pct: { fontSize: 24, fontFamily: 'Mona', color: INK, letterSpacing: -0.96 },
    pctUnit: { fontSize: 12, fontFamily: 'Mona', color: '#6B7897' },
    raceMeta: { fontSize: 12, fontFamily: 'Mona', color: MUTED_B, letterSpacing: 0.6 },

    tasks: {
        marginTop: 10, borderRadius: 22,
        backgroundColor: 'rgba(255, 254, 250, 0.14)',
        borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.74)',
        paddingVertical: 3, paddingHorizontal: 16,
    },
    taskRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
    taskText: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: INK },
    taskDone: { color: DIM, textDecorationLine: 'line-through' },
    divider: { height: 1, backgroundColor: 'rgba(120, 104, 78, 0.14)' },

    boxOn: { width: 18, height: 18, borderRadius: 5, backgroundColor: RED, alignItems: 'center', justifyContent: 'center' },
    boxOff: { width: 18, height: 18, borderRadius: 5, borderWidth: 1.5, borderColor: 'rgba(122, 111, 102, 0.5)' },
});
