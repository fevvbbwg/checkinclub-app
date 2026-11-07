import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import CheckInFilter, { FilterType } from './CheckInFilter';
import CheckInHistoryItem from './CheckInHistoryItem';
import CheckInStatsTab, { CheckInFilmTab, CheckInTimelineTab, GoalChips, YearHeatmap } from './CheckInStatsTab';
import FilmCoverflow from './FilmCoverflow';
import Chip from '@components/v4/Chip';
import Progress from '@components/v4/Progress';
import { dayRange, monthlyDays, streakRuns } from '@/utils/checkinSummary';
import Screen from '@components/v4/Screen';
import Segment from '@components/v4/Segment';
import Card from '@components/v4/Card';
import BottomNav from '@components/v4/BottomNav';
import { T, V4 } from '@/constants/v4';

interface CheckInHistoryFormProps {
    items: any[];
    loading: boolean;
    loadHistory: () => void;
    filter: FilterType;
    setFilter: (filter: FilterType) => void;
}

const TABS = [
    { key: 'stats', label: '통계' },
    { key: 'map', label: '맵' },
    { key: 'timeline', label: '타임라인' },
    { key: 'film', label: '필름' },
    { key: 'calendar', label: '캘린더' },
    { key: 'log', label: '기록' },
] as const;
type TabKey = (typeof TABS)[number]['key'];

function MapTab({ items }: { items: any[] }) {
    const year = new Date().getFullYear();
    const best = useMemo(() => streakRuns(items)[0], [items]);
    const months = useMemo(() => monthlyDays(items, year), [items, year]);
    const strip = useMemo(() => {
        const on = new Set(items.map((i) => i.checkinDate.slice(0, 10)));
        const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
        return dayRange(`${year}-01-01`, today).map((d) => ({ d, on: on.has(d) }));
    }, [items, year]);
    const peak = Math.max(...months, 1);
    return (
        <View style={styles.map}>
            <YearHeatmap items={items} />
            <Card>
                <View style={styles.mapHead}>
                    <Text style={styles.mapTitle}>연속 끊김</Text>
                    <Text style={styles.mapValue}>최장 {best?.days ?? 0}일</Text>
                </View>
                <View style={styles.strip}>
                    {strip.map((s) => <View key={s.d} style={[styles.stripDay, s.on && styles.stripOn]} />)}
                </View>
                {!!best && (
                    <Text style={styles.mapSub}>
                        {Number(best.start.slice(5, 7))}월 {Number(best.start.slice(8, 10))}일부터 {best.days}일 동안 가장 길게 이어 갔어요
                    </Text>
                )}
            </Card>
            <Card>
                <Text style={styles.mapTitle}>달별 활동 일수</Text>
                {months.map((n, i) => (n > 0 ? (
                    <View key={i} style={styles.month}>
                        <View style={styles.mapHead}>
                            <Text style={styles.mapSub}>{i + 1}월</Text>
                            <Text style={styles.mapMonthValue}>{n}일</Text>
                        </View>
                        <Progress percent={(n / peak) * 100} height={6} delay={100 + i * 40} />
                    </View>
                ) : null))}
            </Card>
        </View>
    );
}

export default function CheckInHistoryView({
                                               items,
                                               loading,
                                               loadHistory,
                                               filter,
                                               setFilter,
                                           }: CheckInHistoryFormProps) {
    const params = useLocalSearchParams<{ tab?: string }>();
    const [tab, setTab] = useState<TabKey>(
        TABS.some((t) => t.key === params.tab) ? (params.tab as TabKey) : 'stats',
    );
    const [film, setFilm] = useState(0);
    useEffect(() => {
        if (TABS.some((t) => t.key === params.tab)) setTab(params.tab as TabKey);
    }, [params.tab]);
    const [goal, setGoal] = useState<string | null>(null);
    const filmItems = useMemo(
        () => (goal ? items.filter((i) => (i.goalTitle || i.actionTitle || '기타') === goal) : items),
        [items, goal],
    );

    if (loading && items.length === 0) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator color={V4.red} />
                <Text style={styles.loadingText}>레이스 기록 불러오는 중...</Text>
            </View>
        );
    }

    return (
        <View style={styles.screen}>
            <Screen
                showBack
                title="체크인 기록"
                refreshing={loading}
                onRefresh={loadHistory}
            >
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs} contentContainerStyle={styles.tabRow}>
                    {TABS.map((t) => (
                        <Chip
                            key={t.key}
                            label={t.label}
                            active={tab === t.key}
                            onPress={() => {
                                if (t.key === 'calendar') {
                                    router.push('/checkin/CheckInCalendarScreen' as any);
                                    return;
                                }
                                // 유형 필터는 기록 탭 안에서만 쓴다 — 통계까지 조용히 걸러지면 안 된다
                                if (t.key !== 'log') setFilter('ALL');
                                setTab(t.key);
                            }}
                        />
                    ))}
                </ScrollView>

                {tab === 'film' && <Segment tabs={['커버', '스트립']} active={film} onChange={setFilm} />}

                {(tab === 'timeline' || tab === 'film') && (
                    <GoalChips items={items} value={goal} onChange={setGoal} />
                )}

                <Animated.View key={tab} entering={FadeIn.duration(220)}>
                    {tab === 'stats' ? (
                        <CheckInStatsTab items={items} />
                    ) : tab === 'timeline' ? (
                        <CheckInTimelineTab items={items} goal={goal} />
                    ) : tab === 'map' ? (
                        <MapTab items={items} />
                    ) : tab === 'film' ? (
                        film === 0
                            ? <FilmCoverflow items={filmItems} />
                            : <CheckInFilmTab items={items} goal={goal} />
                    ) : (
                        <>
                            <CheckInFilter filter={filter} onFilterChange={setFilter} />

                            {items.length === 0 ? (
                                <Card style={styles.empty}>
                                    <Ionicons name="receipt-outline" size={30} color={V4.ink4} />
                                    <Text style={styles.emptyText}>아직 체크인 기록이 없어요</Text>
                                    <Text style={styles.emptySub}>오늘의 체크인을 시작하면 기록이 쌓여요</Text>
                                </Card>
                            ) : (
                                items.map((item, i) => (
                                    <Animated.View
                                        key={item.checkInId}
                                        entering={FadeInDown.delay(Math.min(i, 8) * 50).springify().damping(18)}
                                    >
                                        <CheckInHistoryItem item={item} />
                                    </Animated.View>
                                ))
                            )}
                        </>
                    )}
                </Animated.View>
            </Screen>
            <BottomNav currentTab="dashboard" />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: V4.page },
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: V4.bg },
    loadingText: { ...T.small, color: V4.ink3 },
    empty: { alignItems: 'center', gap: 8, paddingVertical: 40, marginTop: 12 },
    emptyText: { ...T.bodyB, color: V4.ink2 },
    emptySub: { ...T.small, color: V4.ink3 },
    tabs: { marginHorizontal: -20 },
    tabRow: { paddingHorizontal: 20, gap: 6 },
    map: { gap: 14 },
    mapHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    mapTitle: { ...T.h, color: V4.ink },
    mapValue: { ...T.bodyB, color: V4.ink },
    mapSub: { ...T.small, color: V4.ink2 },
    mapMonthValue: { ...T.bodyB, fontSize: 12, color: V4.ink },
    strip: { flexDirection: 'row', height: 18, borderRadius: 5, overflow: 'hidden', backgroundColor: V4.surface2, marginVertical: 10 },
    stripDay: { flex: 1 },
    stripOn: { backgroundColor: V4.red },
    month: { gap: 5, marginTop: 10 },
});
