import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { GOAL_TYPE_INFO, TodayTask } from '../../../types/goal';
import { Radius, RacingTheme, Spacing } from '@/constants/theme';
import { PixelStageIcon } from '@/components/ui/icons/PixelStageIcons';
import RaceProgressBar from '@/components/ui/progress/RaceProgressBar';

interface TodayTaskSectionProps {
    groupedGoals: any[];
    handleCheckInPress: (task: TodayTask) => void;
}

function getStepConfig(order?: number) {
    switch (order) {
        case 1: return { label: 'Warm-up',    color: '#60A5FA' };
        case 2: return { label: 'Sprint',      color: '#F59E0B' };
        case 3: return { label: 'Checkpoint', color: '#22C55E' };
        default: return { label: `Step ${order ?? '?'}`, color: '#A0AAB5' };
    }
}

function AnimatedStepIcon({ order, color }: { order?: number; color: string }) {
    const anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (order === 1) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(anim, { toValue: -5, duration: 500, useNativeDriver: true }),
                    Animated.timing(anim, { toValue: 0,  duration: 500, useNativeDriver: true }),
                ])
            ).start();
        } else if (order === 2) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: true }),
                    Animated.timing(anim, { toValue: 0, duration: 300, useNativeDriver: true }),
                ])
            ).start();
        } else if (order === 3) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(anim, { toValue: 1, duration: 800, useNativeDriver: true }),
                    Animated.timing(anim, { toValue: 0, duration: 800, useNativeDriver: true }),
                ])
            ).start();
        }
    }, [order]);

    const animStyle =
        order === 1
            ? { transform: [{ translateY: anim }] }
            : order === 2
            ? { transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] }) }] }
            : order === 3
            ? { opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }
            : {};

    return (
        <Animated.View
            style={[
                stepIconStyles.wrapper,
                { backgroundColor: color + '22', borderColor: color + '55' },
                animStyle,
            ]}
        >
            <PixelStageIcon order={order ?? 1} color={color} size={20} />
        </Animated.View>
    );
}

const stepIconStyles = StyleSheet.create({
    wrapper: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

function RationaleRow({ rationale }: { rationale: string }) {
    const [open, setOpen] = useState(false);
    const { theme } = useTheme();
    const C = theme.colors;
    const S = createStyles(C);

    return (
        <TouchableOpacity
            onPress={() => setOpen((v) => !v)}
            activeOpacity={0.8}
            style={[
                rationaleStyles.container,
                { backgroundColor: C.bg500, borderColor: C.border100 },
            ]}
        >
            <View style={rationaleStyles.header}>
                <Ionicons name="bulb-outline" size={12} color={C.text400} />
                <Text style={[S.caption, { color: C.text400, marginLeft: 4, flex: 1 }]}>
                    AI 설계 사유
                </Text>
                <Ionicons
                    name={open ? 'chevron-up-outline' : 'chevron-down-outline'}
                    size={12}
                    color={C.text400}
                />
            </View>
            {open && (
                <Text style={[S.caption, { color: C.text300, marginTop: 6, lineHeight: 17 }]}>
                    {rationale}
                </Text>
            )}
        </TouchableOpacity>
    );
}

const rationaleStyles = StyleSheet.create({
    container: {
        borderWidth: 1,
        borderRadius: 8,
        padding: 8,
        marginTop: 6,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
});

type TaskFilter = 'all' | 'personal' | 'crew';

const FILTER_TABS: { key: TaskFilter; label: string }[] = [
    { key: 'all',      label: '전체' },
    { key: 'personal', label: '개인' },
    { key: 'crew',     label: '크루' },
];

export default function TodayTaskSection({
    groupedGoals,
    handleCheckInPress,
}: TodayTaskSectionProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const [filter, setFilter] = useState<TaskFilter>('all');

    const filteredGoals = filter === 'all'
        ? groupedGoals
        : filter === 'crew'
            ? groupedGoals.filter(g => g.goal?.crewId != null)
            : groupedGoals.filter(g => g.goal?.crewId == null);

    return (
        <View style={styles.section}>
            <View style={[S.rowBetween, { marginBottom: Spacing.sm }]}>
                <Text style={S.sectionTitle}>오늘 할 체크인</Text>
                <View style={styles.headerBtnGroup}>
                    <TouchableOpacity
                        style={[styles.inlineHistoryBtn, { backgroundColor: C.bg400, borderColor: C.border100 }]}
                        onPress={() => router.push('/checkin/CheckInCalendarScreen')}
                        activeOpacity={0.85}
                    >
                        <Ionicons name="calendar-outline" size={14} color={C.text300} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.inlineHistoryBtn, { backgroundColor: C.bg400, borderColor: C.border100 }]}
                        onPress={() => router.push('/checkin/CheckInFeedScreen')}
                        activeOpacity={0.85}
                    >
                        <Ionicons name="time-outline" size={14} color={C.text300} />
                        <Text style={[S.caption, { color: C.text300, marginLeft: Spacing.xs, fontWeight: '600' }]}>
                            전체 피드 보기
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={[styles.filterRow, { marginBottom: Spacing.md }]}>
                {FILTER_TABS.map(tab => {
                    const active = filter === tab.key;
                    return (
                        <TouchableOpacity
                            key={tab.key}
                            onPress={() => setFilter(tab.key)}
                            style={[
                                styles.filterChip,
                                {
                                    backgroundColor: active ? C.primary : C.bg400,
                                    borderColor: active ? C.primary : C.border100,
                                },
                            ]}
                            activeOpacity={0.8}
                        >
                            <Text style={[
                                styles.filterChipText,
                                { color: active ? '#fff' : C.text300 },
                            ]}>
                                {tab.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {filteredGoals.length > 0 ? (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingRight: Spacing.xl }}
                >
                    {filteredGoals.map((group) => {
                        const goal = group.goal;
                        const typeInfo = goal ? GOAL_TYPE_INFO[goal.goalType] : null;
                        const typeColor = goal
                            ? RacingTheme.goalTypeColors[goal.goalType as keyof typeof RacingTheme.goalTypeColors]
                            : null;

                        const sortedTasks: TodayTask[] = [...group.tasks].sort((a: TodayTask, b: TodayTask) => {
                            const aOrder = a.sequenceOrder ?? 99;
                            const bOrder = b.sequenceOrder ?? 99;
                            return aOrder - bOrder;
                        });

                        const previewTasks = sortedTasks.slice(0, 3);
                        const hiddenTaskCount = Math.max(sortedTasks.length - previewTasks.length, 0);

                        const handleGoalPress = () => {
                            if (typeof group.goalId === 'number') {
                                router.push({
                                    pathname: '/goal/[goalId]/GoalFeedScreen',
                                    params: { goalId: String(group.goalId) },
                                });
                            }
                        };

                        return (
                            <TouchableOpacity
                                key={String(group.goalId)}
                                activeOpacity={0.92}
                                onPress={handleGoalPress}
                            >
                                <View
                                    style={[
                                        styles.goalTaskCarouselCard,
                                        { backgroundColor: C.bg300, borderColor: C.border100 },
                                        theme.shadows.card,
                                    ]}
                                >
                                    <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                                        <View style={{ flex: 1, paddingRight: Spacing.sm }}>
                                            <View style={[S.rowCenter, { marginBottom: Spacing.sm }]}>
                                                {goal && typeInfo ? (
                                                    <View style={[styles.goalTypeBadge, { backgroundColor: typeColor?.bg }]}>
                                                        <Text style={[S.caption, { color: typeColor?.color, fontWeight: '700' }]}>
                                                            {typeInfo.label}
                                                        </Text>
                                                    </View>
                                                ) : (
                                                    <View style={[styles.goalTypeBadge, { backgroundColor: C.bg500 }]}>
                                                        <Text style={[S.caption, { color: C.text300, fontWeight: '700' }]}>기타</Text>
                                                    </View>
                                                )}
                                            </View>
                                            <Text style={[styles.goalTaskCardTitle, { color: C.text100 }]} numberOfLines={2}>
                                                {goal?.title ?? '기타 체크인'}
                                            </Text>
                                            {!!goal?.progressMessage && (
                                                <Text
                                                    style={[S.caption, { color: C.text400, marginTop: Spacing.xs, lineHeight: 16 }]}
                                                    numberOfLines={2}
                                                >
                                                    {goal.progressMessage}
                                                </Text>
                                            )}
                                        </View>
                                        <View style={styles.goalTaskSideInfo}>
                                            <Text style={[S.caption, { color: C.primary, fontWeight: '700' }]}>
                                                {goal?.completionRate ?? group.groupPercent}%
                                            </Text>
                                            <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                                                {goal?.daysRemaining > 0 ? `D-${goal.daysRemaining}` : '오늘'}
                                            </Text>
                                        </View>
                                    </View>

                                    <Text style={[S.caption, { color: C.text300, marginBottom: 2 }]}>
                                        오늘 {group.groupCompletedCount} / {group.groupTotalCount} 완료
                                    </Text>
                                    <RaceProgressBar
                                        rate={group.groupPercent}
                                        accentColor={typeColor?.color ?? C.primary}
                                    />

                                    <View style={{ marginTop: Spacing.lg }}>
                                        {previewTasks.map((task: TodayTask, idx: number) => {
                                            const isCompleted = task.status === 'COMPLETED';
                                            const isMissed = task.status === 'MISSED';

                                            const todayDate = new Date();
                                            todayDate.setHours(0, 0, 0, 0);
                                            let isLocked = false;
                                            let lockDateStr = '';
                                            if (task.nextCheckinDue) {
                                                const due = new Date(task.nextCheckinDue);
                                                due.setHours(0, 0, 0, 0);
                                                if (due > todayDate) {
                                                    isLocked = true;
                                                    lockDateStr = `${due.getMonth() + 1}/${due.getDate()}`;
                                                }
                                            }

                                            const stepConf = getStepConfig(task.sequenceOrder ?? (idx + 1));
                                            const stepColor = isCompleted
                                                ? C.success
                                                : isMissed
                                                ? C.warning
                                                : isLocked
                                                ? C.text400
                                                : stepConf.color;

                                            const isLast = idx === previewTasks.length - 1 && hiddenTaskCount === 0;

                                            return (
                                                <View key={task.taskId}>
                                                    <TouchableOpacity
                                                        style={[
                                                            styles.taskRow,
                                                            { borderColor: stepColor + '44', opacity: isLocked ? 0.65 : 1 },
                                                        ]}
                                                        onPress={() => {
                                                            if (isCompleted || isLocked) return;
                                                            if (isMissed) {
                                                                router.push({
                                                                    pathname: '/ai/AiRecommendationScreen',
                                                                    params: {
                                                                        goalId: String(task.goalId),
                                                                        goalTitle: task.goalTitle ?? '',
                                                                        mode: 'redesign',
                                                                        taskId: String(task.taskId),
                                                                        reason: '기한 내 체크인을 완료하지 못했어요',
                                                                    },
                                                                });
                                                                return;
                                                            }
                                                            handleCheckInPress(task);
                                                        }}
                                                        activeOpacity={isLocked ? 1 : 0.85}
                                                    >
                                                        {isLocked && (
                                                            <View style={[
                                                                StyleSheet.absoluteFill,
                                                                { 
                                                                    backgroundColor: C.bg500 + '88', 
                                                                    zIndex: 10,
                                                                    borderRadius: Radius.lg,
                                                                }
                                                            ]} />
                                                        )}

                                                        <View style={styles.taskLeft}>
                                                            {isCompleted ? (
                                                                <View style={[stepIconStyles.wrapper, { backgroundColor: C.successBg, borderColor: C.successBorder }]}>
                                                                    <Ionicons name="checkmark" size={16} color={C.success} />
                                                                </View>
                                                            ) : isMissed ? (
                                                                <View style={[stepIconStyles.wrapper, { backgroundColor: C.warningBg, borderColor: C.warningBorder }]}>
                                                                    <Ionicons name="refresh" size={16} color={C.warning} />
                                                                </View>
                                                            ) : isLocked ? (
                                                                <View style={[stepIconStyles.wrapper, { backgroundColor: C.bg500, borderColor: C.border100 }]}>
                                                                    <Ionicons name="lock-closed" size={14} color={C.text400} />
                                                                </View>
                                                            ) : (
                                                                <AnimatedStepIcon order={task.sequenceOrder ?? (idx + 1)} color={stepConf.color} />
                                                            )}

                                                            {!isLast && (
                                                                <View style={[styles.connector, { backgroundColor: C.border200 }]} />
                                                            )}
                                                        </View>

                                                        <View style={styles.taskContent}>
                                                            <View style={[styles.milestoneRow]}>
                                                                <Text style={[styles.stepLabel, { color: stepColor }]}>
                                                                    Step {task.sequenceOrder ?? (idx + 1)}
                                                                </Text>
                                                                {!!task.milestoneName && (
                                                                    <Text style={[styles.milestoneName, { color: stepColor, borderColor: stepColor + '44', backgroundColor: stepColor + '15' }]}>
                                                                        {task.milestoneName}
                                                                    </Text>
                                                                )}
                                                            </View>

                                                            <Text style={[S.bodyS, { color: C.text100, fontWeight: '700' }]} numberOfLines={1}>
                                                                {task.title}
                                                            </Text>

                                                            {task.actionKind === 'MEASUREMENT' && (
                                                                <View style={[styles.measureBadge, { backgroundColor: C.warningBg, borderColor: C.warningBorder }]}>
                                                                    <Ionicons name="bar-chart-outline" size={10} color={C.warning} />
                                                                    <Text style={[S.caption, { color: C.warning, marginLeft: 3, fontWeight: '700' }]}>수치 측정</Text>
                                                                </View>
                                                            )}

                                                            {!!task.rationale && !isCompleted && !isLocked && (
                                                                <RationaleRow rationale={task.rationale} />
                                                            )}
                                                        </View>

                                                        <View style={[
                                                            styles.statusBadge,
                                                            {
                                                                backgroundColor: isCompleted ? C.successBg : isMissed ? C.warningBg : isLocked ? C.bg500 : C.primaryGlow,
                                                                borderColor: isCompleted ? C.successBorder : isMissed ? C.warningBorder : isLocked ? C.border100 : C.primaryBorder,
                                                            },
                                                        ]}>
                                                            <Text style={[S.caption, {
                                                                color: isCompleted ? C.success : isMissed ? C.warning : isLocked ? C.text400 : C.primary,
                                                                fontWeight: '700',
                                                            }]}>
                                                                {isCompleted ? '완료' : isMissed ? '재설계' : isLocked ? `🔒 ${lockDateStr}` : '하기'}
                                                            </Text>
                                                        </View>
                                                    </TouchableOpacity>
                                                </View>
                                            );
                                        })}

                                        {hiddenTaskCount > 0 && (
                                            <View style={[styles.moreTasksBox, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                                                <Text style={[S.caption, { color: C.text400 }]}>
                                                    + {hiddenTaskCount}개의 체크인이 더 있어요
                                                </Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            ) : (
                <View style={S.emptyBox}>
                    <Ionicons name="checkmark-circle-outline" size={32} color={C.text400} />
                    <Text style={[S.emptyText, { marginTop: Spacing.md }]}>오늘 할 체크인이 없어요</Text>
                    <Text style={S.emptySubText}>목표를 추가하면 오늘의 체크인이 생성됩니다.</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    section: {
        marginBottom: Spacing.xxxl,
    },
    goalTaskCarouselCard: {
        width: 320,
        borderRadius: Radius.xl,
        borderWidth: 1,
        padding: Spacing.lg,
        marginRight: Spacing.md,
    },
    goalTaskCardTitle: {
        fontSize: 20,
        fontWeight: '700',
        lineHeight: 26,
    },
    goalTaskSideInfo: {
        minWidth: 56,
        alignItems: 'flex-end',
    },
    goalTypeBadge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: Radius.sm,
        alignSelf: 'flex-start',
    },
    headerBtnGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
    },
    inlineHistoryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
    },
    taskRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        borderWidth: 1,
        borderRadius: Radius.lg,
        padding: Spacing.md,
        marginBottom: Spacing.sm,
        gap: Spacing.sm,
    },
    taskLeft: {
        alignItems: 'center',
        width: 36,
    },
    connector: {
        width: 2,
        height: 16,
        borderRadius: 1,
        marginTop: 4,
    },
    taskContent: {
        flex: 1,
        paddingRight: Spacing.xs,
    },
    milestoneRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },
    stepLabel: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    milestoneName: {
        fontSize: 10,
        fontWeight: '700',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        borderWidth: 1,
        overflow: 'hidden',
    },
    measureBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderRadius: 4,
        paddingHorizontal: 6,
        paddingVertical: 2,
        marginTop: 4,
    },
    statusBadge: {
        borderWidth: 1,
        borderRadius: Radius.sm,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        alignSelf: 'flex-start',
    },
    moreTasksBox: {
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingVertical: Spacing.sm,
        alignItems: 'center',
        marginTop: Spacing.xs,
    },
    filterRow: {
        flexDirection: 'row',
        gap: Spacing.xs,
    },
    filterChip: {
        borderWidth: 1,
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.md,
        paddingVertical: 5,
    },
    filterChipText: {
        fontSize: 12,
        fontWeight: '700',
        fontFamily: '이서윤체',
    },
});
