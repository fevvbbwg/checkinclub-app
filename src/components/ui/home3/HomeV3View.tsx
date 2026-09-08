import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
    Easing,
    FadeInDown,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import Screen from '@components/v3/Screen';
import NavyHeader from '@components/v3/NavyHeader';
import SegmentTabs from '@components/v3/SegmentTabs';
import Card from '@components/v3/Card';
import PillButton from '@components/v3/PillButton';
import Bar from '@components/v3/Bar';
import Bubble from '@components/v3/Bubble';
import CarSpinner from '@components/common/CarSpinner';
import CheckInModal from '@components/ui/checkin/CheckInModal';
import CheckinCarCharacter from '@components/character/CheckinCarCharacter';
import ActivityPanel from './ActivityPanel';
import PixelIcon from '@components/pixel/PixelIcon';
import PageBackdrop from '@components/pixel/PageBackdrop';
import type { CheckinCarEmotion } from '@components/character/characterTypes';
import type { GoalResponse, TodayTask } from '@/types/goal';
import { R, Type, V3, V3Shadow } from '@/constants/v3';

const TABS = ['통계', '목표', '행동', '활동', 'AI 코치'];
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
    if (/운동|걷|런|달리|헬스|요가|스트레칭|감량/.test(t)) return 'catExercise';
    if (/공부|학습|독서|책|시험|어학|영단어|읽기/.test(t)) return 'catStudy';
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

function LinkRow({
    icon,
    label,
    desc,
    divider,
    onPress,
}: {
    icon: string;
    label: string;
    desc: string;
    divider?: boolean;
    onPress: () => void;
}) {
    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={onPress}
            style={[styles.linkRow, divider && styles.taskDivider]}
        >
            <View style={styles.linkIcon}>
                <PixelIcon name={icon} size={20} tint={V3.navy700} />
            </View>
            <View style={styles.flex}>
                <Text style={styles.linkText}>{label}</Text>
                <Text style={styles.taskGoal}>{desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={V3.ink4} />
        </TouchableOpacity>
    );
}

/** 빨강은 '오늘 해야 하는 것', 네이비는 '쌓인 것'. 숫자 색으로 성격을 구분한다. */
function StatTile({
    label,
    value,
    unit,
    tone = 'navy',
}: {
    label: string;
    value: string | number;
    unit?: string;
    tone?: 'red' | 'navy';
}) {
    return (
        <Card style={styles.tile}>
            <Text style={styles.tileLabel}>{label}</Text>
            <View style={styles.tileValueRow}>
                <Text style={[styles.tileValue, tone === 'navy' && styles.tileValueNavy]}>{value}</Text>
                {!!unit && <Text style={styles.tileUnit}>{unit}</Text>}
            </View>
        </Card>
    );
}

function GoalCard({ goal, onPress }: { goal: GoalResponse; onPress: () => void }) {
    const pct = Math.round(goal.completionRate ?? 0);
    return (
        <TouchableOpacity activeOpacity={0.88} onPress={onPress}>
            <Card>
                <View style={styles.cardHead}>
                    <Text style={styles.cardLabel} numberOfLines={1}>
                        {goal.category || '진행 중인 레이스'}
                    </Text>
                    <Text style={styles.dday}>{goal.dDayLabel || `D-${goal.daysRemaining}`}</Text>
                </View>

                <View style={styles.raceRow}>
                    <View style={styles.thumb}>
                        <PixelIcon name={goalIcon(goal)} size={38} />
                    </View>
                    <View style={styles.flex}>
                        <Text style={styles.raceTitle} numberOfLines={2}>{goal.title}</Text>
                        {!!goal.progressMessage && (
                            <Text style={styles.raceDesc} numberOfLines={1}>{goal.progressMessage}</Text>
                        )}
                    </View>
                </View>

                <View style={styles.barRow}>
                    <Bar percent={pct} racer style={styles.flex} />
                    <Text style={styles.pct}>{pct}%</Text>
                </View>
            </Card>
        </TouchableOpacity>
    );
}

/** 헤더 마스코트 — 가만히 있을 때도 살짝 숨 쉬듯 움직인다. */
function IdleMascot({ emotion }: { emotion: CheckinCarEmotion }) {
    const bob = useSharedValue(0);

    useEffect(() => {
        bob.value = withRepeat(
            withSequence(
                withTiming(-4, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
                withTiming(0, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
            ),
            -1,
            false,
        );
    }, [bob]);

    const style = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));

    return (
        <Animated.View style={style}>
            <CheckinCarCharacter emotion={emotion} width={58} height={58} />
        </Animated.View>
    );
}

export default function HomeV3View(props: any) {
    const { dashboard, loading } = props;
    const [tab, setTab] = useState(0);

    const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const goals: GoalResponse[] = (dashboard?.activeGoals ?? []).filter(
        (g: GoalResponse) => g.targetDate == null || g.targetDate >= today,
    );
    const tasks: TodayTask[] = dashboard?.todayTasks ?? [];

    const done = tasks.filter((t) => t.status === 'COMPLETED').length;
    const total = tasks.length;
    const remaining = Math.max(total - done, 0);
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;
    const avgProgress = goals.length
        ? Math.round(goals.reduce((s, g) => s + (g.completionRate ?? 0), 0) / goals.length)
        : 0;

    const emotion: CheckinCarEmotion = useMemo(() => {
        if (percent >= 90) return 'overjoyed';
        if (percent >= 60) return 'happy';
        if (percent >= 20) return 'instruct';
        return (dashboard?.currentStreak ?? 0) >= 3 ? 'happy' : 'instruct';
    }, [percent, dashboard?.currentStreak]);

    const inspiration = dashboard?.dailyInspiration;
    const coachLine =
        inspiration?.aiAdvice?.trim() ||
        (remaining === 0
            ? '오늘 몫을 다 채웠어요.\n이 리듬이 연속 기록을 만듭니다!'
            : '오늘은 가볍게 시작해도 좋아요.\n작은 실천이 큰 변화를 만들어요!');

    const greet = (dashboard?.currentStreak ?? 0) >= 3 ? `${dashboard.currentStreak}일 연속!` : '좋은 하루예요!';
    const openCheckIn = (t?: TodayTask) => props.handleCheckInPress?.(t ?? tasks.find((x) => x.status !== 'COMPLETED') ?? tasks[0]);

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
                backdrop={<PageBackdrop scene="create" opacity={0.11} bottomInset={128} />}
                header={
                    <NavyHeader
                        eyebrow={todayLabel()}
                        title={headline(remaining, goals.length > 0)}
                        large
                        right={
                            <View style={styles.mascot}>
                                <Bubble text={greet} onNavy style={styles.mascotBubble} />
                                <IdleMascot emotion={emotion} />
                            </View>
                        }
                    />
                }
            >
                <SegmentTabs tabs={TABS} active={tab} onChange={setTab} />

                <Animated.View
                    key={tab}
                    entering={FadeInDown.duration(280).easing(Easing.out(Easing.cubic))}
                    style={styles.pane}
                >
                {/* ── 통계 ── */}
                {tab === 0 && (
                    <>
                        <Card>
                            <View style={styles.cardHead}>
                                <Text style={styles.cardTitle}>오늘 진행률</Text>
                                <Text style={styles.pct}>{percent}%</Text>
                            </View>
                            <Bar percent={percent} racer style={styles.barTop} />
                            <Text style={styles.raceDesc}>
                                {total === 0 ? '오늘 예정된 할 일이 없어요.' : `${total}개 중 ${done}개 완료 · ${remaining}개 남음`}
                            </Text>
                        </Card>

                        <View style={styles.tileRow}>
                            <StatTile label="연속" value={dashboard?.currentStreak ?? 0} unit="일" tone="red" />
                            <StatTile label="에너지" value={dashboard?.energy ?? 0} unit="%" />
                        </View>
                        <View style={styles.tileRow}>
                            <StatTile label="누적 거리" value={Math.round(dashboard?.totalDistance ?? 0)} unit="km" />
                            <StatTile label="평균 달성" value={avgProgress} unit="%" />
                        </View>

                        <Card>
                            <View style={styles.cardHead}>
                                <Text style={styles.cardTitle}>내 차량</Text>
                                <Text style={styles.lv}>LV {dashboard?.vehicleLevel ?? 1}</Text>
                            </View>
                            <View style={styles.vehicleRow}>
                                <PixelIcon name="car" size={44} tint={V3.red} />
                                <Text style={styles.vehicleName}>{dashboard?.vehicleName ?? '낡은 장난감 카트'}</Text>
                            </View>
                        </Card>

                        <Card padding={0}>
                            <View style={[styles.cardHead, styles.headPad]}>
                                <Text style={styles.cardTitle}>기록 보기</Text>
                            </View>
                            <LinkRow
                                icon="cal"
                                label="캘린더"
                                desc="날짜별로 체크인을 훑어봐요"
                                onPress={() => router.push('/checkin/CheckInCalendarScreen' as any)}
                            />
                            <LinkRow
                                icon="chart"
                                label="히스토리"
                                desc="타임라인 · 통계 · 필름으로 모아보기"
                                divider
                                onPress={() => router.push('/checkin/CheckInHistoryScreen' as any)}
                            />
                            <LinkRow
                                icon="people"
                                label="체크인 피드"
                                desc="다른 레이서들의 오늘"
                                divider
                                onPress={() => router.push('/checkin/CheckInFeedScreen' as any)}
                            />
                        </Card>
                    </>
                )}

                {/* ── 목표 ── */}
                {tab === 1 && (
                    <>
                        {goals.length === 0 ? (
                            <Card style={styles.emptyCard}>
                                <PixelIcon name="flag" size={30} tint={V3.ink4} />
                                <Text style={styles.emptyText}>아직 진행 중인 레이스가 없어요.</Text>
                            </Card>
                        ) : (
                            goals.map((g) => (
                                <GoalCard
                                    key={g.goalId}
                                    goal={g}
                                    onPress={() =>
                                        router.push({
                                            pathname: '/goal/[goalId]/GoalRaceScreen',
                                            params: { goalId: String(g.goalId) },
                                        } as any)
                                    }
                                />
                            ))
                        )}

                        <PillButton
                            label="새 레이스 만들기"
                            icon="plus"
                            variant="navy"
                            onPress={() => router.push('/goal/create/CreateGoalScreen' as any)}
                        />
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => router.push('/goal/GoalArchiveScreen' as any)}
                        >
                            <Card style={styles.linkCard}>
                                <PixelIcon name="trophy" size={20} tint={V3.navy700} />
                                <Text style={styles.linkText}>지난 목표 보기</Text>
                                <Ionicons name="chevron-forward" size={16} color={V3.ink4} />
                            </Card>
                        </TouchableOpacity>
                    </>
                )}

                {/* ── 행동 ── */}
                {tab === 2 && (
                    <>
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
                                        onPress={() => openCheckIn(t)}
                                        style={[styles.taskRow, i > 0 && styles.taskDivider]}
                                    >
                                        <Checkbox done={t.status === 'COMPLETED'} />
                                        <View style={styles.flex}>
                                            <Text
                                                style={[styles.taskText, t.status === 'COMPLETED' && styles.taskDone]}
                                                numberOfLines={1}
                                            >
                                                {t.title}
                                            </Text>
                                            {!!t.goalTitle && (
                                                <Text style={styles.taskGoal} numberOfLines={1}>{t.goalTitle}</Text>
                                            )}
                                        </View>
                                        <Ionicons name="chevron-forward" size={16} color={V3.ink4} />
                                    </TouchableOpacity>
                                ))
                            )}
                        </Card>

                        <PillButton label="체크인하기" onPress={() => openCheckIn()} />
                    </>
                )}

                {/* ── 활동 ── */}
                {tab === 3 && <ActivityPanel />}

                {/* ── AI 코치 ── */}
                {tab === 4 && (
                    <>
                        <Card style={styles.coachCard}>
                            <Text style={styles.coachLabel}>AI 코치가 알려드려요</Text>
                            <View style={styles.coachRow}>
                                <PixelIcon name="aiBuddy" size={40} />
                                <View style={[styles.coachBubble, V3Shadow.card]}>
                                    <Text style={styles.coachText}>{coachLine}</Text>
                                </View>
                            </View>
                        </Card>

                        {!!inspiration?.quote && (
                            <Card style={styles.quoteCard}>
                                <Text style={styles.cardTitle}>오늘의 명언</Text>
                                <Text style={styles.quote}>{inspiration.quote}</Text>
                                {!!inspiration.author && <Text style={styles.quoteBy}>— {inspiration.author}</Text>}
                            </Card>
                        )}

                        <PillButton
                            label="AI 코치와 대화하기"
                            icon="robot"
                            variant="navy"
                            onPress={() => router.push('/aiChat/AIChattingScreen' as any)}
                        />
                    </>
                )}
                </Animated.View>
            </Screen>
        </>
    );
}

const styles = StyleSheet.create({
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: V3.bg },
    flex: { flex: 1 },
    pane: { gap: 12 },

    mascot: { alignItems: 'center', marginLeft: 8, marginBottom: -2 },
    mascotBubble: { marginBottom: 6 },

    cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    headPad: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
    cardLabel: { flex: 1, ...Type.bodyB, color: V3.navy700 },
    cardTitle: { ...Type.h, color: V3.navy800 },
    dday: { ...Type.num, color: V3.red },
    countText: { ...Type.smallM, color: V3.ink3 },
    lv: { ...Type.pixel, color: V3.onNavy, backgroundColor: V3.navy700, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 7, overflow: 'hidden' },

    raceRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
    thumb: {
        width: 56, height: 56, borderRadius: R.md,
        backgroundColor: '#E8EEFB', borderWidth: 1, borderColor: '#D6E0F6',
        alignItems: 'center', justifyContent: 'center',
    },
    raceTitle: { ...Type.bodyB, color: V3.ink },
    raceDesc: { ...Type.small, color: V3.ink3, marginTop: 6 },

    barTop: { marginTop: 14 },
    barRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 14 },
    pct: { ...Type.num, color: V3.red },

    tileRow: { flexDirection: 'row', gap: 12 },
    tile: { flex: 1, gap: 6, paddingVertical: 16, alignItems: 'center' },
    tileLabel: { ...Type.bodyB, color: V3.navy700 },
    tileValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
    tileValue: { ...Type.num, color: V3.red },
    tileValueNavy: { color: V3.navy700 },
    tileUnit: { ...Type.pixel, color: V3.ink3 },

    vehicleRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12 },
    vehicleName: { ...Type.bodyB, color: V3.navy800 },

    linkCard: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    linkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
    linkIcon: {
        width: 38, height: 38, borderRadius: R.sm,
        backgroundColor: '#E8EEFB', borderWidth: 1, borderColor: '#D6E0F6',
        alignItems: 'center', justifyContent: 'center',
    },
    linkText: { ...Type.bodyB, color: V3.ink },

    emptyCard: { alignItems: 'center', gap: 12, paddingVertical: 26 },
    emptyText: { ...Type.body, color: V3.ink3 },

    noTask: { ...Type.body, color: V3.ink3, paddingHorizontal: 16, paddingVertical: 18 },
    taskRow: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        paddingHorizontal: 16, paddingVertical: 14,
    },
    taskDivider: { borderTopWidth: 1, borderTopColor: V3.line },
    taskText: { ...Type.bodyM, color: V3.ink },
    taskGoal: { ...Type.small, color: V3.ink4, marginTop: 2 },
    taskDone: { color: V3.ink4, textDecorationLine: 'line-through' },

    boxOn: {
        width: 22, height: 22, borderRadius: 7, backgroundColor: V3.navy700,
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

    quoteCard: { backgroundColor: 'rgba(232, 238, 251, 0.72)', borderColor: '#D6E0F6' },
    quote: { ...Type.body, color: V3.navy800, marginTop: 10 },
    quoteBy: { ...Type.small, color: V3.ink4, marginTop: 8, textAlign: 'right' },
});
