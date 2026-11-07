import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Screen from '@components/v4/Screen';
import Button from '@components/v4/Button';
import Press from '@components/v4/Press';
import { useGoalFeed } from '@hooks/goal/useGoalFeed';
import { useGoalHeatmap } from '@hooks/goal/useGoalHeatmap';
import { useGoalAIHistory } from '@hooks/goal/useGoalAIHistory';
import { useRaceResult } from '@hooks/goal/useRaceResult';
import { useGoalSchedules } from '@hooks/calendar/useGoalSchedules';
import { GoalRaceProgressCard } from '@components/ui/goal/GoalRaceProgressCard';
import { GoalScheduleCard } from '@components/ui/goal/GoalScheduleCard';
import { RacePostmortemModal } from '@components/ui/goal/RacePostmortemModal';
import { RedesignAlertModal } from '@components/ui/goal/RedesignAlertModal';
import GoalRedesignModal from '@components/ui/goal/GoalRedesignModal';
import crewService from '@services/CrewService';
import actionService from '@services/ActionService';
import reportService from '@services/reportService';
import { R4, T, V4 } from '@/constants/v4';

export default function GoalRaceScreen() {
    const { goalId, readOnly, viewUserId, crewId, viewUserName } = useLocalSearchParams<{
        goalId: string;
        readOnly?: string;
        viewUserId?: string;
        crewId?: string;
        viewUserName?: string;
    }>();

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
    // 캘린더 일정은 본인 목표만 조회된다 — 관람 모드에선 부르지 않는다
    const { schedules, retrying, reload: loadSchedules, retry: retrySchedules } =
        useGoalSchedules(isReadOnly ? 0 : parsedGoalId);

    const [postmortemVisible, setPostmortemVisible] = useState(false);
    const [openingReport, setOpeningReport] = useState(false);
    const [redesignAlertVisible, setRedesignAlertVisible] = useState(false);
    const [goalRedesignVisible, setGoalRedesignVisible] = useState(false);
    const [redesignAlertShown, setRedesignAlertShown] = useState(false);
    const [redesignLoading, setRedesignLoading] = useState(false);

    const isLoading = feedLoading || heatmapLoading;

    const openRaceReport = useCallback(async () => {
        try {
            setOpeningReport(true);
            const detail = await reportService.generateRace(parsedGoalId);
            setPostmortemVisible(false);
            router.push({ pathname: '/report/[reportId]', params: { reportId: String(detail.summary.reportId) } });
        } catch {
            // 실패하면 모달에 그대로 남는다 — 기존 결과 화면은 계속 볼 수 있다
        } finally {
            setOpeningReport(false);
        }
    }, [parsedGoalId]);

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
        loadSchedules();
    }, [loadFeed, loadHeatmap, loadAIHistory, loadSchedules]);

    if (isReadOnly && resolvedGoalId === null && !resolveError) {
        return (
            <View style={styles.center}>
                <ActivityIndicator color={V4.red} />
                <Text style={styles.centerText}>{viewUserName ?? '멤버'}의 레이스를 불러오는 중...</Text>
            </View>
        );
    }

    if (resolveError) {
        return (
            <Screen showBack title="레이스">
                <View style={styles.empty}>
                    <Ionicons name="alert-circle-outline" size={32} color={V4.ink4} />
                    <Text style={styles.centerText}>아직 레이스 코스가 설계되지 않았어요</Text>
                </View>
            </Screen>
        );
    }

    if (isLoading && !feedData) {
        return (
            <View style={styles.center}>
                <ActivityIndicator color={V4.red} />
            </View>
        );
    }

    const dday = feedData
        ? (feedData.daysRemaining > 0
            ? `D-${feedData.daysRemaining}`
            : feedData.daysRemaining === 0 ? 'D-DAY' : '레이스 종료')
        : undefined;

    return (
        <>
            <Screen
                showBack
                aura
                eyebrow={dday}
                title={feedData?.goalTitle ?? '레이스'}
                refreshing={isLoading}
                onRefresh={onRefresh}
            >
                {isReadOnly && (
                    <View style={styles.readOnly}>
                        <Ionicons name="eye-outline" size={14} color={V4.red} />
                        <Text style={styles.readOnlyText}>{viewUserName ?? '멤버'}의 레이스 — 관람 모드</Text>
                    </View>
                )}

                {/* 결과 · 피드는 제목 아래 알약으로 — 제목이 사용자가 쓴 문장이라 옆자리를 비워둔다 */}
                {!isReadOnly && (
                    <Animated.View entering={FadeInDown.delay(60).springify().damping(18)} style={styles.actions}>
                        {isRaceOver && (
                            <Press
                                scale={0.94}
                                onPress={() => {
                                    if (!report) loadRaceResult();
                                    setPostmortemVisible(true);
                                }}
                                style={[styles.chip, styles.chipRed]}
                            >
                                <Ionicons name="trophy-outline" size={14} color={V4.onRed} />
                                <Text style={[styles.chipText, styles.chipTextRed]}>결과</Text>
                            </Press>
                        )}
                        <Press
                            scale={0.94}
                            onPress={() =>
                                router.push({
                                    pathname: '/goal/[goalId]/GoalFeedScreen',
                                    params: { goalId: String(parsedGoalId) },
                                })
                            }
                            style={styles.chip}
                        >
                            <Text style={styles.chipText}>피드</Text>
                            <Ionicons name="chevron-forward" size={14} color={V4.ink} />
                        </Press>
                    </Animated.View>
                )}

                {feedData ? (
                    <GoalRaceProgressCard data={feedData} heatmap={heatmap} aiHistory={aiHistory} />
                ) : (
                    <View style={styles.empty}>
                        <Ionicons name="flag-outline" size={32} color={V4.ink4} />
                        <Text style={styles.centerText}>목표 데이터를 불러오지 못했어요</Text>
                    </View>
                )}

                {!isReadOnly && !isRaceOver && (
                    <GoalScheduleCard schedules={schedules} retrying={retrying} onRetry={retrySchedules} />
                )}

                {!isReadOnly && !isRaceOver && (
                    <Button
                        label="코스 재설계"
                        icon="sparkles"
                        onPress={() => setGoalRedesignVisible(true)}
                        style={styles.redesignBtn}
                    />
                )}
            </Screen>

            <RacePostmortemModal
                visible={postmortemVisible}
                report={report}
                loading={reportLoading}
                onClose={() => setPostmortemVisible(false)}
                onOpenReport={isReadOnly ? undefined : openRaceReport}
                openingReport={openingReport}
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
        </>
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: V4.bg },
    centerText: { ...T.small, color: V4.ink3 },
    empty: { alignItems: 'center', gap: 12, paddingVertical: 48 },

    readOnly: {
        flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
        backgroundColor: V4.redSoft, borderRadius: R4.full, paddingHorizontal: 12, paddingVertical: 7,
    },
    readOnlyText: { ...T.caption, color: V4.red },

    actions: { flexDirection: 'row', gap: 8, marginTop: -6 },
    chip: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: V4.surface, borderRadius: R4.full, paddingHorizontal: 14, paddingVertical: 8,
    },
    chipRed: { backgroundColor: V4.red },
    chipText: { ...T.caption, color: V4.ink },
    chipTextRed: { color: V4.onRed },

    redesignBtn: { marginTop: 6 },
});
