import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useGoalCheckins } from '@hooks/goal/useGoalCheckins';
import { resolveImageUrl } from '@utils/image';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import { R4, T, V4 } from '@/constants/v4';

const rise = (i: number) => FadeInDown.delay(60 + Math.min(i, 8) * 60).springify().damping(18).stiffness(170);

const DONE = ['COMPLETED', 'SUCCESS', 'VERIFIED'];
const TASK_STATUS: Record<string, string> = { PENDING: '대기', COMPLETED: '완료', SKIPPED: '건너뜀', MISSED: '놓침' };

export default function GoalCheckinsScreen() {
    const { goalId } = useLocalSearchParams<{ goalId: string }>();
    const parsedGoalId = Number(goalId);
    const { data, loading, loadData } = useGoalCheckins(parsedGoalId);

    if (loading && !data) {
        return (
            <View style={styles.center}>
                <ActivityIndicator color={V4.red} />
                <Text style={styles.centerText}>목표 체크인 불러오는 중...</Text>
            </View>
        );
    }

    if (!data) {
        return (
            <Screen showBack aura title="체크인">
                <Card style={styles.empty}>
                    <Ionicons name="document-outline" size={28} color={V4.ink4} />
                    <Text style={styles.emptyText}>데이터가 없어요</Text>
                </Card>
            </Screen>
        );
    }

    return (
        <Screen
            showBack
            aura
            title={data.goalTitle}
            subtitle={data.progressMessage}
            refreshing={loading}
            onRefresh={loadData}
        >
            <Animated.View entering={rise(0)} style={styles.todayHead}>
                <Text style={styles.section}>오늘 체크인</Text>
                <Text style={styles.count}>
                    <Text style={styles.countNow}>{data.todayCompletedCount}</Text> / {data.todayTotalCount} 완료
                </Text>
            </Animated.View>

            <Animated.View entering={rise(1)}>
                <Card padding={0}>
                    {data.todayTasks.length === 0 ? (
                        <Text style={styles.none}>오늘 예정된 할 일이 없어요.</Text>
                    ) : (
                        data.todayTasks.map((task, i) => {
                            const done = task.status === 'COMPLETED';
                            return (
                                <View key={task.taskId} style={[styles.taskRow, i > 0 && styles.divider]}>
                                    {done ? (
                                        <Animated.View entering={ZoomIn.springify().damping(12)} style={[styles.box, styles.boxOn]}>
                                            <Ionicons name="checkmark" size={14} color={V4.onRed} />
                                        </Animated.View>
                                    ) : (
                                        <View style={styles.box} />
                                    )}
                                    <Text style={[styles.taskTitle, done && styles.taskDone]} numberOfLines={1}>{task.title}</Text>
                                    <Text style={styles.taskStatus}>{TASK_STATUS[task.status] ?? task.status}</Text>
                                </View>
                            );
                        })
                    )}
                </Card>
            </Animated.View>

            <Animated.View entering={rise(2)}>
                <Text style={[styles.section, styles.sectionGap]}>최근 기록</Text>
            </Animated.View>

            {data.recentCheckins.map((item, i) => {
                const photo = item.proofImageUrl ? resolveImageUrl(item.proofImageUrl) : '';
                const done = DONE.includes(item.status);
                return (
                    <Animated.View key={item.checkInId} entering={rise(3 + i)}>
                        <Card padding={0} style={styles.record}>
                            {!!photo && <Image source={{ uri: photo }} style={styles.photo} resizeMode="cover" />}
                            <View style={styles.recordBody}>
                                <View style={styles.recordHead}>
                                    <View style={[styles.dot, !done && styles.dotOff]}>
                                        <Ionicons name={done ? 'checkmark' : 'time-outline'} size={12} color={V4.onRed} />
                                    </View>
                                    <Text style={styles.recordTitle} numberOfLines={1}>{item.actionTitle}</Text>
                                    <Text style={styles.date}>{item.checkinDate}</Text>
                                </View>
                                {!!item.note && <Text style={styles.note}>{item.note}</Text>}
                                {!!item.aiFeedback && (
                                    <View style={styles.ai}>
                                        <View style={styles.aiHead}>
                                            <Ionicons name="sparkles" size={13} color={V4.red} />
                                            <Text style={styles.aiLabel}>AI 감독관</Text>
                                        </View>
                                        <Text style={styles.aiText}>{item.aiFeedback.replace(/\*\*/g, '')}</Text>
                                    </View>
                                )}
                            </View>
                        </Card>
                    </Animated.View>
                );
            })}
        </Screen>
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: V4.bg },
    centerText: { ...T.small, color: V4.ink3 },

    empty: { alignItems: 'center', gap: 10, paddingVertical: 32 },
    emptyText: { ...T.body, color: V4.ink3 },

    todayHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
    section: { ...T.h, color: V4.ink },
    sectionGap: { marginTop: 10 },
    count: { ...T.small, color: V4.ink3 },
    countNow: { fontFamily: 'WantedSans-SemiBold', color: V4.red },

    none: { ...T.body, color: V4.ink3, padding: 18 },
    taskRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 14 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    box: {
        width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: V4.ink4,
        alignItems: 'center', justifyContent: 'center',
    },
    boxOn: { backgroundColor: V4.red, borderColor: V4.red },
    taskTitle: { flex: 1, ...T.bodyB, fontSize: 14, color: V4.ink },
    taskDone: { color: V4.ink4, textDecorationLine: 'line-through' },
    taskStatus: { ...T.caption, color: V4.ink3 },

    record: { overflow: 'hidden' },
    photo: { width: '100%', height: 180, backgroundColor: V4.surface },
    recordBody: { padding: 16, gap: 10 },
    recordHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    dot: {
        width: 22, height: 22, borderRadius: 11, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    dotOff: { backgroundColor: V4.ink4 },
    recordTitle: { flex: 1, ...T.bodyB, color: V4.ink },
    date: { ...T.caption, color: V4.ink3 },
    note: { ...T.body, color: V4.ink2 },

    ai: { backgroundColor: V4.redSoft, borderRadius: R4.md, padding: 14, gap: 6 },
    aiHead: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    aiLabel: { ...T.caption, color: V4.red },
    aiText: { ...T.small, fontSize: 14, lineHeight: 21, color: V4.ink2 },
});
