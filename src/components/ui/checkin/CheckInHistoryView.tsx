import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import CheckInFilter, { FilterType } from './CheckInFilter';
import CheckInHistoryItem from './CheckInHistoryItem';
import CheckInStatsTab, { CheckInFilmTab, CheckInTimelineTab, GoalChips } from './CheckInStatsTab';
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

const TAB_KEYS = ['log', 'timeline', 'stats', 'film'] as const;

export default function CheckInHistoryView({
                                               items,
                                               loading,
                                               loadHistory,
                                               filter,
                                               setFilter,
                                           }: CheckInHistoryFormProps) {
    const [tab, setTab] = useState<'log' | 'timeline' | 'stats' | 'film'>('log');
    const [goal, setGoal] = useState<string | null>(null);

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
                aura
                title="체크인 히스토리"
                subtitle="지금까지 쌓아온 기록을 모아봤어요."
                refreshing={loading}
                onRefresh={loadHistory}
            >
                <Segment
                    tabs={['기록', '타임라인', '통계', '필름']}
                    active={TAB_KEYS.indexOf(tab)}
                    onChange={(i) => setTab(TAB_KEYS[i])}
                />

                {(tab === 'timeline' || tab === 'film') && (
                    <GoalChips items={items} value={goal} onChange={setGoal} />
                )}

                <Animated.View key={tab} entering={FadeIn.duration(220)}>
                    {tab === 'stats' ? (
                        <CheckInStatsTab items={items} />
                    ) : tab === 'timeline' ? (
                        <CheckInTimelineTab items={items} goal={goal} />
                    ) : tab === 'film' ? (
                        <CheckInFilmTab items={items} goal={goal} />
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
    screen: { flex: 1, backgroundColor: V4.bg },
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: V4.bg },
    loadingText: { ...T.small, color: V4.ink3 },
    empty: { alignItems: 'center', gap: 8, paddingVertical: 40, marginTop: 12 },
    emptyText: { ...T.bodyB, color: V4.ink2 },
    emptySub: { ...T.small, color: V4.ink3 },
});
