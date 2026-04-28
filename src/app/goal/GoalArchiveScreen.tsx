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

const GOLD = '#D4A017';
const GREEN = '#22C55E';

function statusLabel(rate: number): { text: string; color: string } {
    if (rate >= 90) return { text: '완주', color: GREEN };
    if (rate >= 50) return { text: '부분 달성', color: GOLD };
    return { text: '미완주', color: '#EF4444' };
}

function ArchiveCard({ goal }: { goal: GoalResponse }) {
    const typeInfo = GOAL_TYPE_INFO[goal.goalType] ?? { label: goal.goalType, icon: 'flag' };
    const { text, color } = statusLabel(goal.completionRate);

    const startFmt = goal.startDate?.slice(0, 10).replace(/-/g, '.') ?? '';
    const endFmt = goal.targetDate?.slice(0, 10).replace(/-/g, '.') ?? '';

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.82}
            onPress={() =>
                router.push({
                    pathname: '/goal/[goalId]/GoalRaceScreen',
                    params: { goalId: String(goal.goalId) },
                })
            }
        >

            <View style={styles.cardTop}>
                <View style={styles.typeBadge}>
                    <Text style={styles.typeBadgeText}>{typeInfo.label}</Text>
                </View>
                <View style={[styles.resultBadge, { borderColor: color }]}>
                    <Text style={[styles.resultBadgeText, { color }]}>{text}</Text>
                </View>
            </View>

            <Text style={styles.cardTitle} numberOfLines={2}>{goal.title}</Text>

            <View style={styles.gaugeTrack}>
                <View
                    style={[
                        styles.gaugeFill,
                        { width: `${Math.min(goal.completionRate, 100)}%` as any, backgroundColor: color },
                    ]}
                />
            </View>
            <Text style={[styles.rateText, { color }]}>{Math.round(goal.completionRate)}% 달성</Text>

            <Text style={styles.periodText}>{startFmt} – {endFmt}</Text>

            <View style={styles.resultHint}>
                <Ionicons name="trophy-outline" size={11} color={GOLD} />
                <Text style={styles.resultHintText}>탭하면 레이스 결과 보고서 확인</Text>
            </View>
        </TouchableOpacity>
    );
}

export default function GoalArchiveScreen() {
    const { goals, loading, reload } = useArchivedGoals();

    return (
        <SafeAreaView style={styles.screen}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
                    <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
                </TouchableOpacity>
                <View>
                    <Text style={styles.headerTitle}>완료된 레이스</Text>
                    <Text style={styles.headerSub}>RACE ARCHIVE</Text>
                </View>
                <View style={{ width: 32 }} />
            </View>

            {loading && goals.length === 0 ? (
                <View style={styles.loadingBox}>
                    <ActivityIndicator size="large" color={GOLD} />
                </View>
            ) : (
                <ScrollView
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={loading} onRefresh={reload} tintColor={GOLD} />
                    }
                >
                    {goals.length === 0 ? (
                        <View style={styles.emptyBox}>
                            <Ionicons name="archive-outline" size={44} color="#333" />
                            <Text style={styles.emptyTitle}>아직 완료된 레이스가 없어요</Text>
                            <Text style={styles.emptySub}>목표 기간이 끝나면 여기에 모입니다</Text>
                        </View>
                    ) : (
                        <>
                            <Text style={styles.countLabel}>총 {goals.length}개의 레이스 기록</Text>

                            {goals.filter(g => g.completionRate >= 50).length > 0 && (
                                <>
                                    <View style={styles.sectionHeader}>
                                        <Ionicons name="trophy-outline" size={13} color={GOLD} />
                                        <Text style={[styles.sectionHeaderText, { color: GOLD }]}>
                                            완주 · 부분 달성
                                        </Text>
                                    </View>
                                    {goals
                                        .filter(g => g.completionRate >= 50)
                                        .map(goal => <ArchiveCard key={goal.goalId} goal={goal} />)}
                                </>
                            )}

                            {goals.filter(g => g.completionRate < 50).length > 0 && (
                                <>
                                    <View style={styles.sectionHeader}>
                                        <Ionicons name="flag-outline" size={13} color="#555" />
                                        <Text style={[styles.sectionHeaderText, { color: '#555' }]}>
                                            미완주 — 다음엔 더 잘할 수 있어요
                                        </Text>
                                    </View>
                                    {goals
                                        .filter(g => g.completionRate < 50)
                                        .map(goal => <ArchiveCard key={goal.goalId} goal={goal} />)}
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
    screen: {
        flex: 1,
        backgroundColor: '#0D0D0D',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#1A1A1A',
    },
    backBtn: { padding: 4 },
    headerTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#FFFFFF',
        textAlign: 'center',
    },
    headerSub: {
        fontSize: 9,
        color: '#555',
        fontWeight: '700',
        letterSpacing: 1.5,
        textAlign: 'center',
        marginTop: 2,
    },
    loadingBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    list: {
        padding: 20,
        paddingBottom: 60,
        gap: 14,
    },
    countLabel: {
        fontSize: 11,
        color: '#555',
        fontWeight: '600',
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 8,
        marginBottom: 2,
    },
    sectionHeaderText: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    card: {
        backgroundColor: '#1A1A1A',
        borderRadius: 16,
        padding: 18,
        gap: 10,
    },
    cardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    typeBadge: {
        backgroundColor: '#2A2A2A',
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    typeBadgeText: {
        fontSize: 10,
        color: '#888',
        fontWeight: '600',
    },
    resultBadge: {
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 9,
        paddingVertical: 3,
    },
    resultBadgeText: {
        fontSize: 11,
        fontWeight: '700',
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
        lineHeight: 22,
    },
    gaugeTrack: {
        height: 5,
        backgroundColor: '#2A2A2A',
        borderRadius: 3,
        overflow: 'hidden',
    },
    gaugeFill: {
        height: '100%',
        borderRadius: 3,
    },
    rateText: {
        fontSize: 12,
        fontWeight: '700',
        marginTop: -4,
    },
    periodText: {
        fontSize: 11,
        color: '#555',
        marginTop: -2,
    },
    resultHint: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginTop: 2,
    },
    resultHintText: {
        fontSize: 10,
        color: '#555',
    },
    emptyBox: {
        alignItems: 'center',
        paddingTop: 100,
        gap: 10,
    },
    emptyTitle: {
        fontSize: 15,
        color: '#555',
        fontWeight: '600',
    },
    emptySub: {
        fontSize: 12,
        color: '#333',
    },
});
