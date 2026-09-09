import React, { useCallback, useEffect, useState } from 'react';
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
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import NavyHeader from '@components/v3/NavyHeader';
import PillButton from '@components/v3/PillButton';
import { useGoalFeed } from '@hooks/goal/useGoalFeed';
import { useGoalHeatmap } from '@hooks/goal/useGoalHeatmap';
import { useGoalAIHistory } from '@hooks/goal/useGoalAIHistory';
import { useRaceResult } from '@hooks/goal/useRaceResult';
import { GoalRaceProgressCard } from '@components/ui/goal/GoalRaceProgressCard';
import { RacePostmortemModal } from '@components/ui/goal/RacePostmortemModal';
import { RedesignAlertModal } from '@components/ui/goal/RedesignAlertModal';
import GoalRedesignModal from '@components/ui/goal/GoalRedesignModal';
import crewService from '@services/CrewService';
import actionService from '@services/ActionService';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';

export default function GoalRaceScreen() {
    const { goalId, readOnly, viewUserId, crewId, viewUserName } = useLocalSearchParams<{
        goalId: string;
        readOnly?: string;
        viewUserId?: string;
        crewId?: string;
        viewUserName?: string;
    }>();

    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const isReadOnly = readOnly === 'true';
    const parsedCrewId = crewId ? Number(crewId) : null;
    const parsedViewUserId = viewUserId ? Number(viewUserId) : null;

    const [resolvedGoalId, setResolvedGoalId] = useState<number | null>(
        isReadOnly ? null : Number(goalId)
    );
    const [resolveError, setResolveError] = useState(false);

    useEffect(() => {
        if (!isReadOnly || !parsedCrewId || !parsedViewUserId) return;
        crewService.getCrewMemberRace(parsedCrewId, parsedViewUserId)
            .then((data) => setResolvedGoalId(data.goalId))
            .catch(() => setResolveError(true));
    }, [isReadOnly, parsedCrewId, parsedViewUserId]);

    const parsedGoalId = resolvedGoalId ?? 0;

    const { data: feedData, loading: feedLoading, loadFeed } = useGoalFeed(parsedGoalId);
    const { heatmap, loading: heatmapLoading, loadHeatmap } = useGoalHeatmap(parsedGoalId);
    const { history: aiHistory, loadHistory: loadAIHistory } = useGoalAIHistory(parsedGoalId);
    const { report, loading: reportLoading, loadRaceResult } = useRaceResult(parsedGoalId);

    const [postmortemVisible, setPostmortemVisible] = useState(false);
    const [redesignAlertVisible, setRedesignAlertVisible] = useState(false);
    const [goalRedesignVisible, setGoalRedesignVisible] = useState(false);
    const [redesignAlertShown, setRedesignAlertShown] = useState(false);
    const [redesignLoading, setRedesignLoading] = useState(false);

    const isLoading = feedLoading || heatmapLoading;

    const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const isRaceOver =
        feedData !== null &&
        (feedData.daysRemaining <= 0 ||
            (feedData.targetDate != null && feedData.targetDate <= today));

    useEffect(() => {
        loadAIHistory();
    }, [loadAIHistory]);

    useEffect(() => {
        if (isRaceOver) {
            loadRaceResult();
            setPostmortemVisible(true);
        }
    }, [isRaceOver, loadRaceResult]);

    useEffect(() => {
        if (
            !isReadOnly &&
            !redesignAlertShown &&
            !isRaceOver &&
            feedData !== null &&
            (feedData.consecutiveFailures ?? 0) >= 3
        ) {
            setRedesignAlertShown(true);
            setRedesignAlertVisible(true);
        }
    }, [feedData, isRaceOver, isReadOnly, redesignAlertShown]);

    const onRefresh = useCallback(() => {
        loadFeed('ALL');
        loadHeatmap();
        loadAIHistory();
    }, [loadFeed, loadHeatmap, loadAIHistory]);

    if (isReadOnly && resolvedGoalId === null && !resolveError) {
        return (
            <SafeAreaView style={[styles.screen, { backgroundColor: C.bg100 }]}>
                <View style={S.loadingBox}>
                    <ActivityIndicator size="large" color={C.primary} />
                    <Text style={[S.loadingText, { marginTop: Spacing.md }]}>
                        {viewUserName ?? '멤버'}의 레이스를 불러오는 중...
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    if (resolveError) {
        return (
            <SafeAreaView style={[styles.screen, { backgroundColor: C.bg100 }]}>
                <View style={[styles.header, { borderBottomColor: C.border100 }]}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
                        <Ionicons name="chevron-back" size={24} color={C.text100} />
                    </TouchableOpacity>
                </View>
                <View style={S.emptyBox}>
                    <Ionicons name="alert-circle-outline" size={40} color={C.text400} />
                    <Text style={[S.emptyText, { marginTop: Spacing.md }]}>아직 레이스 코스가 설계되지 않았어요</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (isLoading && !feedData) {
        return (
            <SafeAreaView style={[styles.screen, { backgroundColor: C.bg100 }]}>
                <View style={S.loadingBox}>
                    <ActivityIndicator size="large" color={C.primary} />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <View style={[styles.screen, { backgroundColor: C.bg100 }]}>
            {isReadOnly && (
                <View style={[styles.readOnlyBanner, { backgroundColor: C.primaryGlow, borderBottomColor: C.primaryBorder }]}>
                    <Ionicons name="eye-outline" size={13} color={C.primary} />
                    <Text style={[styles.readOnlyText, { color: C.primary }]}>
                        {viewUserName ?? '멤버'}의 레이스 — 관람 모드
                    </Text>
                </View>
            )}

            <NavyHeader
                showBack
                eyebrow={
                    feedData
                        ? (feedData.daysRemaining > 0
                            ? `D-${feedData.daysRemaining}`
                            : feedData.daysRemaining === 0 ? 'D-DAY' : '레이스 종료')
                        : undefined
                }
                title={feedData?.goalTitle ?? '레이스'}
                right={
                    <View style={styles.headerActions}>
                        {!isReadOnly && isRaceOver && (
                            <TouchableOpacity
                                onPress={() => {
                                    if (!report) loadRaceResult();
                                    setPostmortemVisible(true);
                                }}
                                style={styles.headerBtn}
                                activeOpacity={0.8}
                            >
                                <Ionicons name="trophy-outline" size={13} color="#FFFFFF" />
                                <Text style={styles.headerBtnText}>결과</Text>
                            </TouchableOpacity>
                        )}
                        {!isReadOnly && (
                            <TouchableOpacity
                                onPress={() =>
                                    router.push({
                                        pathname: '/goal/[goalId]/GoalFeedScreen',
                                        params: { goalId: String(parsedGoalId) },
                                    })
                                }
                                style={styles.headerBtn}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.headerBtnText}>피드</Text>
                                <Ionicons name="chevron-forward" size={13} color="#FFFFFF" />
                            </TouchableOpacity>
                        )}
                    </View>
                }
            />

            <ScrollView
                contentContainerStyle={styles.content}
                refreshControl={
                    <RefreshControl
                        refreshing={isLoading}
                        onRefresh={onRefresh}
                        tintColor={C.primary}
                    />
                }
                showsVerticalScrollIndicator={false}
            >
                {feedData ? (
                    <GoalRaceProgressCard data={feedData} heatmap={heatmap} aiHistory={aiHistory} />
                ) : (
                    <View style={S.emptyBox}>
                        <Ionicons name="flag-outline" size={40} color={C.text400} />
                        <Text style={[S.emptyText, { marginTop: Spacing.md }]}>목표 데이터를 불러오지 못했어요</Text>
                    </View>
                )}

                {!isReadOnly && !isRaceOver && (
                    <PillButton
                        label="코스 재설계"
                        icon="bolt"
                        variant="navy"
                        onPress={() => setGoalRedesignVisible(true)}
                        style={styles.redesignBtn}
                    />
                )}
            </ScrollView>


            <RacePostmortemModal
                visible={postmortemVisible}
                report={report}
                loading={reportLoading}
                onClose={() => setPostmortemVisible(false)}
            />

            <RedesignAlertModal
                visible={redesignAlertVisible}
                goalTitle={feedData?.goalTitle ?? ''}
                goalId={parsedGoalId}
                consecutiveFailures={feedData?.consecutiveFailures ?? 3}
                loading={false}
                onAccept={() => {
                    setRedesignAlertVisible(false);
                    setGoalRedesignVisible(true);
                }}
                onDismiss={() => setRedesignAlertVisible(false)}
            />

            <GoalRedesignModal
                visible={goalRedesignVisible}
                goalId={parsedGoalId}
                goalTitle={feedData?.goalTitle ?? ''}
                onClose={() => setGoalRedesignVisible(false)}
                onSuccess={onRefresh}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1 },
    readOnlyBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        borderBottomWidth: 1.5,
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    readOnlyText: { fontSize: 12, fontWeight: '400' },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    backBtn: { padding: 4 },
    headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    resultBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        borderWidth: 1.5,
        borderRadius: Radius.full,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    resultBtnText: { fontSize: 12, fontWeight: '400' },
    feedBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    feedBtnText: { fontSize: 12 },
    content: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 60 },
    headerActions: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
    headerBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 2,
        paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999,
        backgroundColor: 'rgba(255, 255, 255, 0.16)',
        borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.32)',
    },
    headerBtnText: { fontSize: 12, fontFamily: 'Mona', color: '#FFFFFF' },
    redesignBtn: { marginTop: 16 },
    fab: {
        position: 'absolute',
        bottom: 28,
        right: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        borderRadius: 22,
        paddingVertical: 12,
        paddingHorizontal: 18,
    },
    fabText: { fontSize: 12, fontWeight: '400', color: '#fff' },
});
