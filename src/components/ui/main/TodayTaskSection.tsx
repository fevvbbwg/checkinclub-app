import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { GOAL_TYPE_INFO, TodayTask } from '../../../types/goal';
import { Radius, RacingTheme, Spacing } from '@/constants/theme';

interface TodayTaskSectionProps {
    groupedGoals: any[];
    handleCheckInPress: (task: TodayTask) => void;
    getGaugeWidth: (percent: number) => string | number;
}

function getVerificationMethodLabel(method?: string) {
    switch (method) {
        case 'CHECK_ONLY': return '완료 체크';
        case 'TEXT_ONLY': return '텍스트 기록';
        case 'PHOTO_ONLY': return '사진 인증';
        case 'PHOTO_TEXT': return '사진 + 텍스트';
        case 'NUMERIC_ONLY': return '수치 입력';
        case 'NUMERIC_PHOTO': return '수치 + 사진';
        default: return method || '체크인';
    }
}

function getTaskKindLabel(kind?: string) {
    return kind === 'MEASUREMENT' ? '측정형' : '수행형';
}

function getTaskKindIcon(kind?: string) {
    return kind === 'MEASUREMENT' ? 'bar-chart-outline' : 'flash-outline';
}

export default function TodayTaskSection({
                                              groupedGoals,
                                              handleCheckInPress,
                                              getGaugeWidth,
                                          }: TodayTaskSectionProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View style={styles.section}>
            <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                <Text style={S.sectionTitle}>오늘 할 체크인</Text>
                <TouchableOpacity
                    style={[
                        styles.inlineHistoryBtn,
                        { backgroundColor: C.bg400, borderColor: C.border100 },
                    ]}
                    onPress={() => router.push('/checkin/CheckInFeedScreen')}
                    activeOpacity={0.85}
                >
                    <Ionicons name="time-outline" size={14} color={C.text300} />
                    <Text
                        style={[
                            S.caption,
                            { color: C.text300, marginLeft: Spacing.xs, fontWeight: '600' },
                        ]}
                    >
                        전체 피드 보기
                    </Text>
                </TouchableOpacity>
            </View>

            {groupedGoals.length > 0 ? (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingRight: Spacing.xl }}
                >
                    {groupedGoals.map((group) => {
                        const goal = group.goal;
                        const typeInfo = goal ? GOAL_TYPE_INFO[goal.goalType] : null;
                        const typeColor = goal
                            ? RacingTheme.goalTypeColors[
                                goal.goalType as keyof typeof RacingTheme.goalTypeColors
                                ]
                            : null;

                        const previewTasks = group.tasks.slice(0, 3);
                        const hiddenTaskCount = Math.max(group.tasks.length - previewTasks.length, 0);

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
                                                    <View
                                                        style={[
                                                            styles.goalTypeBadge,
                                                            { backgroundColor: typeColor?.bg },
                                                        ]}
                                                    >
                                                        <Text
                                                            style={[
                                                                S.caption,
                                                                { color: typeColor?.color, fontWeight: '700' },
                                                            ]}
                                                        >
                                                            {typeInfo.label}
                                                        </Text>
                                                    </View>
                                                ) : (
                                                    <View
                                                        style={[
                                                            styles.goalTypeBadge,
                                                            { backgroundColor: C.bg500 },
                                                        ]}
                                                    >
                                                        <Text
                                                            style={[
                                                                S.caption,
                                                                { color: C.text300, fontWeight: '700' },
                                                            ]}
                                                        >
                                                            기타
                                                        </Text>
                                                    </View>
                                                )}
                                            </View>

                                            <Text
                                                style={[styles.goalTaskCardTitle, { color: C.text100 }]}
                                                numberOfLines={2}
                                            >
                                                {goal?.title ?? '기타 체크인'}
                                            </Text>

                                            {!!goal?.progressMessage && (
                                                <Text
                                                    style={[
                                                        S.caption,
                                                        { color: C.text400, marginTop: Spacing.xs, lineHeight: 16 },
                                                    ]}
                                                    numberOfLines={2}
                                                >
                                                    {goal.progressMessage}
                                                </Text>
                                            )}
                                        </View>

                                        <View style={styles.goalTaskSideInfo}>
                                            <Text
                                                style={[
                                                    S.caption,
                                                    { color: C.primary, fontWeight: '700' },
                                                ]}
                                            >
                                                {goal?.completionRate ?? group.groupPercent}%
                                            </Text>
                                            <Text
                                                style={[
                                                    S.caption,
                                                    { color: C.text400, marginTop: Spacing.xs },
                                                ]}
                                            >
                                                {goal?.daysRemaining > 0 ? `D-${goal.daysRemaining}` : '오늘'}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={[S.rowBetween, { marginBottom: Spacing.sm }]}>
                                        <Text style={[S.caption, { color: C.text300 }]}>
                                            오늘 {group.groupCompletedCount} / {group.groupTotalCount} 완료
                                        </Text>
                                        <Text style={[S.caption, { color: C.primary, fontWeight: '700' }]}>
                                            {group.groupPercent}%
                                        </Text>
                                    </View>

                                    <View style={S.gaugeTrack}>
                                        <View
                                            style={[
                                                S.gaugeFill,
                                                { width: getGaugeWidth(group.groupPercent) },
                                            ]}
                                        />
                                    </View>

                                    <View style={{ marginTop: Spacing.lg }}>
                                        {previewTasks.map((task: TodayTask) => {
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

                                            return (
                                                <TouchableOpacity
                                                    key={task.taskId}
                                                    style={[
                                                        styles.taskPreviewRow,
                                                        {
                                                            backgroundColor: C.bg400,
                                                            borderColor: C.border100,
                                                            opacity: isLocked ? 0.7 : 1,
                                                        },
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
                                                    <View style={styles.taskPreviewLeft}>
                                                        <View
                                                            style={[
                                                                styles.taskPreviewDot,
                                                                {
                                                                    backgroundColor: isCompleted
                                                                        ? C.success
                                                                        : isMissed ? C.warning : isLocked ? C.text400 : C.primary,
                                                                },
                                                            ]}
                                                        />
                                                        <View style={{ flex: 1 }}>
                                                            <Text
                                                                style={[S.bodyS, { color: C.text100, fontWeight: '700' }]}
                                                                numberOfLines={1}
                                                            >
                                                                {task.title}
                                                            </Text>
                                                            <View style={[S.rowCenter, { marginTop: Spacing.xs }]}>
                                                                <Ionicons
                                                                    name={getTaskKindIcon(task.actionKind) as any}
                                                                    size={12}
                                                                    color={task.actionKind === 'MEASUREMENT' ? C.warning : C.text300}
                                                                />
                                                                <Text
                                                                    style={[
                                                                        S.caption,
                                                                        {
                                                                            color: task.actionKind === 'MEASUREMENT' ? C.warning : C.text300,
                                                                            marginLeft: Spacing.xs,
                                                                        },
                                                                    ]}
                                                                >
                                                                    {getTaskKindLabel(task.actionKind)} · {getVerificationMethodLabel(task.verificationMethod)}
                                                                </Text>
                                                            </View>
                                                        </View>
                                                    </View>

                                                    <View
                                                        style={[
                                                            styles.taskPreviewStatus,
                                                            {
                                                                backgroundColor: isCompleted ? C.successBg : isMissed ? C.warningBg : isLocked ? C.bg500 : C.primaryGlow,
                                                                borderColor: isCompleted ? C.successBorder : isMissed ? C.warningBorder : isLocked ? C.border100 : C.primaryBorder,
                                                            },
                                                        ]}
                                                    >
                                                        <Text
                                                            style={[
                                                                S.caption,
                                                                {
                                                                    color: isCompleted ? C.success : isMissed ? C.warning : isLocked ? C.text400 : C.primary,
                                                                    fontWeight: '700',
                                                                },
                                                            ]}
                                                        >
                                                            {isCompleted ? '완료' : isMissed ? '재설계' : isLocked ? `🔒 ${lockDateStr} 오픈` : '하기'}
                                                        </Text>
                                                    </View>
                                                </TouchableOpacity>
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
                    <Text style={[S.emptyText, { marginTop: Spacing.md }]}>
                        오늘 할 체크인이 없어요
                    </Text>
                    <Text style={S.emptySubText}>
                        목표를 추가하면 오늘의 체크인이 생성됩니다.
                    </Text>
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
        width: 305,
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
    inlineHistoryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
    },
    taskPreviewRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderRadius: Radius.lg,
        padding: Spacing.md,
        marginBottom: Spacing.sm,
    },
    taskPreviewLeft: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingRight: Spacing.sm,
    },
    taskPreviewDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginTop: 6,
        marginRight: Spacing.sm,
    },
    taskPreviewStatus: {
        borderWidth: 1,
        borderRadius: Radius.sm,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
    },
    moreTasksBox: {
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingVertical: Spacing.sm,
        alignItems: 'center',
        marginTop: Spacing.xs,
    },
});
