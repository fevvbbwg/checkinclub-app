import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import Screen from '@components/v3/Screen';
import NavyHeader from '@components/v3/NavyHeader';
import Card from '@components/v3/Card';
import PillButton from '@components/v3/PillButton';
import Bar from '@components/v3/Bar';
import Bubble from '@components/v3/Bubble';
import CarSpinner from '@components/common/CarSpinner';
import CheckInModal from '@components/ui/checkin/CheckInModal';
import CheckinCarCharacter from '@components/character/CheckinCarCharacter';
import PixelIcon from '@components/pixel/PixelIcon';
import type { CheckinCarEmotion } from '@components/character/characterTypes';
import type { GoalResponse, TodayTask } from '@/types/goal';
import { R, Type, V3, V3Shadow } from '@/constants/v3';

const WDAY = ['일', '월', '화', '수', '목', '금', '토'];

function todayLabel() {
    const d = new Date();
    return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WDAY[d.getDay()]}요일`;
}

function headline(remaining: number, hasGoal: boolean) {
    if (!hasGoal) return '첫 레이스를\n시작해 볼까요';
    if (remaining === 0) return '오늘 할 일을\n모두 끝냈어요';
    return '오늘도\n한 걸음 앞으로';
}

/** 목표 카테고리에 맞는 픽셀 아이콘. 없으면 자동차. */
function goalIcon(goal?: GoalResponse | null) {
    const t = `${goal?.category ?? ''}${goal?.title ?? ''}`;
    if (/운동|걷|런|달리|헬스|요가|스트레칭/.test(t)) return 'catExercise';
    if (/공부|학습|독서|책|시험|어학/.test(t)) return 'catStudy';
    if (/돈|저축|재테크|투자|절약/.test(t)) return 'catMoney';
    if (/취미|그림|악기|사진/.test(t)) return 'catHobby';
    return 'car';
}

function Checkbox({ done }: { done: boolean }) {
    if (!done) return <View style={styles.boxOff} />;
    return (
        <View style={styles.boxOn}>
            <Ionicons name="checkmark" size={15} color={V3.onNavy} />
        </View>
    );
}

export default function HomeV3View(props: any) {
    const { dashboard, loading } = props;

    const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const goals: GoalResponse[] = (dashboard?.activeGoals ?? []).filter(
        (g: GoalResponse) => g.targetDate == null || g.targetDate >= today,
    );
    const tasks: TodayTask[] = dashboard?.todayTasks ?? [];

    const done = tasks.filter((t) => t.status === 'COMPLETED').length;
    const total = tasks.length;
    const remaining = Math.max(total - done, 0);
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;

    const emotion: CheckinCarEmotion = useMemo(() => {
        if (percent >= 90) return 'overjoyed';
        if (percent >= 60) return 'happy';
        if (percent >= 20) return 'instruct';
        return (dashboard?.currentStreak ?? 0) >= 3 ? 'happy' : 'instruct';
    }, [percent, dashboard?.currentStreak]);

    const lead: GoalResponse | undefined = goals[0];
    const coachLine =
        dashboard?.dailyInspiration?.aiAdvice?.trim() ||
        (remaining === 0
            ? '오늘 몫을 다 채웠어요.\n이 리듬이 연속 기록을 만듭니다!'
            : '오늘은 가볍게 시작해도 좋아요.\n작은 실천이 큰 변화를 만들어요!');

    const greet = (dashboard?.currentStreak ?? 0) >= 3 ? `${dashboard.currentStreak}일 연속!` : '좋은 하루예요!';

    if (loading && !dashboard) {
        return (
            <View style={styles.loading}>
                <CarSpinner size="large" label="오늘의 보드를 불러오는 중..." labelColor={V3.ink3} />
            </View>
        );
    }

    return (
        <>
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

            <Screen
                refreshing={loading}
                onRefresh={props.loadDashboard}
                header={
                    <NavyHeader
                        eyebrow={todayLabel()}
                        title={headline(remaining, goals.length > 0)}
                        large
                        right={
                            <View style={styles.mascot}>
                                <Bubble text={greet} onNavy style={styles.mascotBubble} />
                                <CheckinCarCharacter emotion={emotion} width={78} height={78} />
                            </View>
                        }
                    />
                }
            >
                {/* 진행 중인 레이스 */}
                {lead ? (
                    <Card>
                        <View style={styles.cardHead}>
                            <Text style={styles.cardLabel}>진행 중인 레이스</Text>
                            <Text style={styles.dday}>{lead.dDayLabel || `D-${lead.daysRemaining}`}</Text>
                        </View>

                        <TouchableOpacity
                            activeOpacity={0.85}
                            style={styles.raceRow}
                            onPress={() =>
                                router.push({
                                    pathname: '/goal/[goalId]/GoalRaceScreen',
                                    params: { goalId: String(lead.goalId) },
                                } as any)
                            }
                        >
                            <View style={styles.thumb}>
                                <PixelIcon name={goalIcon(lead)} size={38} />
                            </View>
                            <View style={styles.flex}>
                                <Text style={styles.raceTitle} numberOfLines={1}>{lead.title}</Text>
                                {!!lead.description && (
                                    <Text style={styles.raceDesc} numberOfLines={1}>{lead.description}</Text>
                                )}
                            </View>
                        </TouchableOpacity>

                        <View style={styles.barRow}>
                            <Bar percent={lead.completionRate ?? 0} style={styles.flex} />
                            <Text style={styles.pct}>{Math.round(lead.completionRate ?? 0)}%</Text>
                        </View>

                        {goals.length > 1 && (
                            <TouchableOpacity
                                style={styles.moreRow}
                                activeOpacity={0.7}
                                onPress={() => router.push('/goal/GoalArchiveScreen' as any)}
                            >
                                <Text style={styles.moreText}>레이스 {goals.length}개 모두 보기</Text>
                                <Ionicons name="chevron-forward" size={15} color={V3.ink4} />
                            </TouchableOpacity>
                        )}
                    </Card>
                ) : (
                    <Card style={styles.emptyCard}>
                        <PixelIcon name="flag" size={30} tint={V3.ink4} />
                        <Text style={styles.emptyText}>아직 진행 중인 레이스가 없어요.</Text>
                        <PillButton
                            label="새 레이스 만들기"
                            icon="plus"
                            onPress={() => router.push('/goal/create/CreateGoalScreen' as any)}
                            style={styles.emptyBtn}
                        />
                    </Card>
                )}

                {/* 오늘 할 일 */}
                <Card padding={0}>
                    <View style={[styles.cardHead, styles.headPad]}>
                        <Text style={styles.cardTitle}>오늘 할 일</Text>
                        <Text style={styles.countText}>{done}/{total} 완료</Text>
                    </View>

                    {total === 0 ? (
                        <Text style={styles.noTask}>오늘 예정된 할 일이 없어요.</Text>
                    ) : (
                        tasks.map((t, i) => (
                            <TouchableOpacity
                                key={t.taskId}
                                activeOpacity={0.7}
                                onPress={() => props.handleCheckInPress?.(t)}
                                style={[styles.taskRow, i > 0 && styles.taskDivider]}
                            >
                                <Checkbox done={t.status === 'COMPLETED'} />
                                <Text
                                    style={[styles.taskText, t.status === 'COMPLETED' && styles.taskDone]}
                                    numberOfLines={1}
                                >
                                    {t.title}
                                </Text>
                                <Ionicons name="chevron-forward" size={16} color={V3.ink4} />
                            </TouchableOpacity>
                        ))
                    )}
                </Card>

                {/* AI 코치 */}
                <Card style={styles.coachCard}>
                    <Text style={styles.coachLabel}>AI 코치가 알려드려요</Text>
                    <View style={styles.coachRow}>
                        <PixelIcon name="aiBuddy" size={40} />
                        <View style={[styles.coachBubble, V3Shadow.card]}>
                            <Text style={styles.coachText}>{coachLine}</Text>
                        </View>
                    </View>
                </Card>

                <PillButton
                    label="체크인하기"
                    onPress={() =>
                        props.handleCheckInPress?.(tasks.find((t) => t.status !== 'COMPLETED') ?? tasks[0])
                    }
                    style={styles.cta}
                />
            </Screen>
        </>
    );
}

const styles = StyleSheet.create({
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: V3.bg },
    flex: { flex: 1 },

    mascot: { alignItems: 'center', marginLeft: 8, marginBottom: -6 },
    mascotBubble: { marginBottom: 8 },

    cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    headPad: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
    cardLabel: { ...Type.bodyB, color: V3.ink },
    cardTitle: { ...Type.h, color: V3.ink },
    dday: { ...Type.num, color: V3.red },
    countText: { ...Type.smallM, color: V3.ink3 },

    raceRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
    thumb: {
        width: 56, height: 56, borderRadius: R.md,
        backgroundColor: V3.cardAlt, borderWidth: 1, borderColor: V3.line,
        alignItems: 'center', justifyContent: 'center',
    },
    raceTitle: { ...Type.bodyB, color: V3.ink },
    raceDesc: { ...Type.small, color: V3.ink3, marginTop: 3 },

    barRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
    pct: { ...Type.num, color: V3.red },

    moreRow: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end',
        gap: 2, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: V3.line,
    },
    moreText: { ...Type.small, color: V3.ink3 },

    emptyCard: { alignItems: 'center', gap: 12, paddingVertical: 26 },
    emptyText: { ...Type.body, color: V3.ink3 },
    emptyBtn: { alignSelf: 'stretch', marginTop: 4 },

    noTask: { ...Type.body, color: V3.ink3, paddingHorizontal: 16, paddingVertical: 18 },
    taskRow: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        paddingHorizontal: 16, paddingVertical: 15,
    },
    taskDivider: { borderTopWidth: 1, borderTopColor: V3.line },
    taskText: { flex: 1, ...Type.bodyM, color: V3.ink },
    taskDone: { color: V3.ink4, textDecorationLine: 'line-through' },

    boxOn: {
        width: 22, height: 22, borderRadius: 7, backgroundColor: V3.red,
        alignItems: 'center', justifyContent: 'center',
    },
    boxOff: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: V3.ink4 },

    coachCard: { backgroundColor: '#E8EEFB' },
    coachLabel: { ...Type.bodyB, color: V3.navy700 },
    coachRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
    coachBubble: {
        flex: 1, backgroundColor: V3.card, borderRadius: R.md,
        paddingHorizontal: 14, paddingVertical: 12,
    },
    coachText: { ...Type.body, color: V3.ink2 },

    cta: { marginTop: 8 },
});
