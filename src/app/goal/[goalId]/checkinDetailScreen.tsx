import React from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useGoalCheckins } from '@hooks/goal/useGoalCheckins';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';

export default function GoalCheckinsScreen() {
    const { goalId } = useLocalSearchParams<{ goalId: string }>();
    const parsedGoalId = Number(goalId);
    const { data, loading, loadData } = useGoalCheckins(parsedGoalId);
    const { theme } = useTheme();
    const S = createStyles(theme.colors);

    if (loading) {
        return (
            <SafeAreaView style={S.screen}>
                <View style={S.loadingBox}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                    <Text style={S.loadingText}>목표 체크인 불러오는 중...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!data) {
        return (
            <SafeAreaView style={S.screen}>
                <View style={S.emptyBox}>
                    <Text style={S.emptyText}>데이터가 없어요</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={S.screen}>
            <ScrollView
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={loadData} />
                }
            >
                <View style={{ padding: 20 }}>
                    <Text style={S.h2}>{data.goalTitle}</Text>
                    <Text style={S.bodyS}>{data.progressMessage}</Text>
                    <Text style={S.caption}>
                        오늘 {data.todayCompletedCount} / {data.todayTotalCount} 완료
                    </Text>

                    <Text style={[S.h5, { marginTop: 24 }]}>오늘 체크인</Text>
                    {data.todayTasks.map((task) => (
                        <View key={task.taskId} style={[S.card, { marginTop: 12 }]}>
                            <Text style={S.bodyS}>{task.title}</Text>
                            <Text style={S.caption}>{task.status}</Text>
                        </View>
                    ))}

                    <Text style={[S.h5, { marginTop: 24 }]}>최근 기록</Text>
                    {data.recentCheckins.map((item) => (
                        <View key={item.checkInId} style={[S.card, { marginTop: 12 }]}>
                            <Text style={S.bodyS}>{item.actionTitle}</Text>
                            <Text style={S.caption}>{item.checkinDate}</Text>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}