import React, { useMemo } from 'react';
import type { CheckinCarEmotion } from '@/components/character/characterTypes';
import {
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import CheckInModal from '../checkin/CheckInModal';
import CarSpinner from '@components/common/CarSpinner';
import { TodayTask } from '../../../types/goal';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing } from '@/constants/theme';

import MainHeader from './MainHeader';
import GreetingSection from './GreetingSection';
import TodayRaceSummary from './TodayRaceSummary';
import ActiveGoalList from './ActiveGoalList';
import TodayTaskSection from './TodayTaskSection';
import AiCoachingSection from './AiCoachingSection';

export default function MainView(props: any) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const { dashboard, loading } = props;
    const todayTasks: TodayTask[] = dashboard?.todayTasks ?? [];

    const today = new Date().toISOString().slice(0, 10);
    const allGoals = dashboard?.activeGoals ?? [];
    const activeGoals = allGoals.filter(
        (g: any) => g.targetDate == null || g.targetDate >= today
    );
    const expiredCount = allGoals.length - activeGoals.length;

    const completedCount =
        todayTasks.filter((task: TodayTask) => task.status === 'COMPLETED').length ?? 0;
    const totalCount = todayTasks.length ?? 0;
    const pendingCount = Math.max(totalCount - completedCount, 0);
    const completionPercent =
        totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    const characterEmotion: CheckinCarEmotion =
        completionPercent >= 90 ? 'overjoyed'
        : completionPercent >= 70 ? 'happy'
        : completionPercent >= 40 ? 'annoyed'
        : completionPercent >= 1  ? 'instruct'
        : (dashboard?.currentStreak ?? 0) >= 3 ? 'happy'
        : 'instruct';

    const groupedGoals = useMemo(() => {
        const groupedMap = new Map<number | string, TodayTask[]>();

        todayTasks.forEach((task: TodayTask) => {
            const key = task.goalId ?? 'etc';
            const existing = groupedMap.get(key) ?? [];
            existing.push(task);
            groupedMap.set(key, existing);
        });

        return Array.from(groupedMap.entries()).map(([goalId, tasks]) => {
            const matchedGoal =
                typeof goalId === 'number'
                    ? activeGoals.find((goal: any) => goal.goalId === goalId)
                    : null;

            const groupCompletedCount = tasks.filter(
                (task: TodayTask) => task.status === 'COMPLETED'
            ).length;

            const groupTotalCount = tasks.length;
            const groupPercent =
                groupTotalCount > 0
                    ? Math.round((groupCompletedCount / groupTotalCount) * 100)
                    : 0;

            return {
                goalId,
                goal: matchedGoal ?? null,
                tasks,
                groupCompletedCount,
                groupTotalCount,
                groupPercent,
            };
        });
    }, [todayTasks, activeGoals]);

    if (loading && !dashboard) {
        return (
            <SafeAreaView style={S.screen}>
                <View style={S.loadingBox}>
                    <CarSpinner size="large" label="홈 레이스 보드를 불러오는 중..." labelColor={C.text400} />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={S.screen}>
            <CheckInModal
                visible={props.modalVisible}
                action={props.selectedTask}
                note={props.checkInNote}
                setNote={props.setCheckInNote}
                valueReported={props.valueReported}
                setValueReported={props.setValueReported}
                photo={props.checkInPhoto}
                loading={props.checkingIn}
                onPhotoPress={props.handlePhotoPress}
                onSubmit={props.handleCheckInSubmit}
                onClose={props.handleModalClose}
            />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={loading}
                        onRefresh={props.loadDashboard}
                        tintColor={C.primary}
                    />
                }
            >
                <MainHeader
                    currentDate={props.currentDate}
                    username={dashboard?.username}
                />

                <GreetingSection
                    nickname={dashboard?.nickname}
                    dailyInspiration={dashboard?.dailyInspiration}
                    characterEmotion={characterEmotion}
                />

                <TodayRaceSummary
                    energy={dashboard?.energy}
                    currentStreak={dashboard?.currentStreak}
                    totalDistance={dashboard?.totalDistance}
                    completedCount={completedCount}
                    pendingCount={pendingCount}
                    completionPercent={completionPercent}
                    getGaugeWidth={props.getGaugeWidth}
                />

                <ActiveGoalList
                    activeGoals={activeGoals}
                    getGaugeWidth={props.getGaugeWidth}
                    expiredCount={expiredCount}
                />

                <TodayTaskSection
                    groupedGoals={groupedGoals}
                    handleCheckInPress={props.handleCheckInPress}
                />

                <AiCoachingSection
                    currentStreak={dashboard?.currentStreak ?? 0}
                    completionPercent={completionPercent}
                />

                <View style={[styles.bottomSection, { marginBottom: Spacing.huge }]}>
                    <TouchableOpacity
                        style={[S.btnPrimary, theme.shadows.red]}
                        onPress={props.moveToCreateGoal}
                        activeOpacity={0.85}
                    >
                        <View style={S.rowCenter}>
                            <Ionicons name="add-circle-outline" size={20} color="#fff" />
                            <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>
                                새 레이스 추가하기
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xl,
        paddingBottom: 180,
    },
    bottomSection: {
        marginTop: Spacing.xl,
    },
});