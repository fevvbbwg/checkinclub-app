import React, { useState } from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing } from '@/constants/theme';
import CheckInFilter, { FilterType } from './CheckInFilter';
import CheckInHistoryItem from './CheckInHistoryItem';
import CheckInStatsTab, { CheckInFilmTab, CheckInTimelineTab, GoalChips } from './CheckInStatsTab';
import GlassView from '@components/common/GlassView';
import { TouchableOpacity } from 'react-native';
import { router } from 'expo-router';

interface CheckInHistoryFormProps {
    items: any[];
    loading: boolean;
    loadHistory: () => void;
    filter: FilterType;
    setFilter: (filter: FilterType) => void;
}

export default function CheckInHistoryView({
                                               items,
                                               loading,
                                               loadHistory,
                                               filter,
                                               setFilter,
                                           }: CheckInHistoryFormProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;
    const [tab, setTab] = useState<'log' | 'timeline' | 'stats' | 'film'>('log');
    const [goal, setGoal] = useState<string | null>(null);

    if (loading && items.length === 0) {
        return (
            <SafeAreaView style={S.screen}>
                <View style={S.loadingBox}>
                    <ActivityIndicator size="large" color={C.primary} />
                    <Text style={S.loadingText}>레이스 기록 불러오는 중...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={S.screen}>
            <ScrollView
                contentContainerStyle={styles.container}
                refreshControl={
                    <RefreshControl
                        refreshing={loading}
                        onRefresh={loadHistory}
                        tintColor={C.primary}
                    />
                }
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.topBar}>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => (router.canGoBack() ? router.back() : router.replace('/main/MainScreen' as any))}
                        activeOpacity={0.7}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                        <Ionicons name="chevron-back" size={20} color="#58514B" />
                    </TouchableOpacity>
                    <Text style={[styles.title, { color: C.text200 }]}>CHECK-IN HISTORY</Text>
                    <View style={styles.backBtn} />
                </View>

                <GlassView intensity={14} style={styles.tabs}>
                    {([['log', '기록'], ['timeline', '타임라인'], ['stats', '통계'], ['film', '필름']] as const).map(([key, label]) => {
                        const on = tab === key;
                        return (
                            <TouchableOpacity
                                key={key}
                                style={[styles.tab, on && styles.tabOn]}
                                onPress={() => setTab(key)}
                                activeOpacity={0.85}
                            >
                                <Text style={[styles.tabText, on && styles.tabTextOn]}>{label}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </GlassView>

                {(tab === 'timeline' || tab === 'film') && (
                    <GoalChips items={items} value={goal} onChange={setGoal} />
                )}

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
                    <View style={S.emptyBox}>
                        <Ionicons name="receipt-outline" size={32} color={C.text400} />
                        <Text style={[S.emptyText, { marginTop: Spacing.md }]}>
                            아직 체크인 기록이 없어요
                        </Text>
                        <Text style={S.emptySubText}>
                            오늘의 체크인을 시작하면 기록이 쌓여요
                        </Text>
                    </View>
                ) : (
                    items.map((item) => (
                        <CheckInHistoryItem key={item.checkInId} item={item} />
                    ))
                )}
                </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xl,
        paddingBottom: Spacing.huge,
        flexGrow: 1,
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 18,
    },
    backBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        flex: 1,
        fontSize: 24,
        lineHeight: 34,
        fontWeight: '400',
        fontFamily: 'Mona',
        letterSpacing: 0.6,
        textAlign: 'center',
    },
    tabs: {
        flexDirection: 'row',
        gap: 4,
        padding: 4,
        borderRadius: 16,
        marginBottom: 16,
        backgroundColor: 'rgba(255, 254, 250, 0.13)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.73)',
    },
    tab: {
        flex: 1,
        height: 34,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
    },
    tabOn: { backgroundColor: 'rgba(255, 254, 250, 0.66)' },
    tabText: { fontSize: 12, fontFamily: 'Mona', color: '#69625B' },
    tabLabelTight: { letterSpacing: -0.3 },
    tabTextOn: { color: '#2E2823' },
    emptyBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 60,
    },
});
