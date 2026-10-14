import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Button from '@components/v4/Button';
import Progress from '@components/v4/Progress';
import Segment from '@components/v4/Segment';
import Press from '@components/v4/Press';
import MorphText from '@components/v4/MorphText';
import StreamText from '@components/v4/StreamText';
import Aura from '@components/v4/Aura';
import CheckInModal from '@components/ui/checkin/CheckInModal';
import CheckInResultModal from '@components/ui/checkin/CheckInResultModal';
import ActivityPanel from './ActivityPanel';
import SupervisorCard from '@components/supervisor/SupervisorCard';
import type { GoalResponse, TodayTask } from '@/types/goal';
import { R4, T, V4 } from '@/constants/v4';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const TABS = ['할 일', '목표', '활동', 'AI 코치'];
const WDAY = ['일', '월', '화', '수', '목', '금', '토'];

function todayLabel() {
    const d = new Date();
    return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WDAY[d.getDay()]}요일`;
}

function headline(name: string, remaining: number, hasGoal: boolean) {
    if (!hasGoal) return `${name}님,\n첫 목표를 세워볼까요`;
    if (remaining === 0) return `${name}님,\n오늘 몫을 다 했어요`;
    return `${name}님,\n오늘도 한 걸음`;
}

/** 위에서부터 차례로 떠오른다. 한꺼번에 나타나면 '로딩 끝' 으로 읽히고, 차례로 오면 '열린다' 로 읽힌다 */
const rise = (i: number) => FadeInDown.delay(80 + i * 70).springify().damping(18).stiffness(160);

function Check({ done }: { done: boolean }) {
    if (!done) return <View style={styles.boxOff} />;
    // 완료 배지는 튀어나온다 — 끝냈다는 게 손끝에 느껴지게
    return (
        <Animated.View entering={ZoomIn.springify().damping(12).stiffness(260)} style={styles.boxOn}>
            <Ionicons name="checkmark" size={15} color={V4.onRed} />
        </Animated.View>
    );
}

function Stat({ label, value, unit, hot }: { label: string; value: number; unit: string; hot?: boolean }) {
    return (
        <Card tone="soft" padding={16} style={styles.stat}>
            <Text style={styles.statLabel}>{label}</Text>
            <View style={styles.statRow}>
                <MorphText value={value} style={[styles.statValue, hot && { color: V4.red }]} />
                <Text style={styles.statUnit}>{unit}</Text>
            </View>
        </Card>
    );
}

function LinkRow({
    icon,
    label,
    desc,
    divider,
    onPress,
}: {
    icon: IconName;
    label: string;
    desc: string;
    divider?: boolean;
    onPress: () => void;
}) {
    return (
        <Press scale={0.98} onPress={onPress} style={[styles.linkRow, divider && styles.divider]}>
            <View style={styles.linkIcon}>
                <Ionicons name={icon} size={18} color={V4.red} />
            </View>
            <View style={styles.flex}>
                <Text style={styles.rowTitle}>{label}</Text>
                <Text style={styles.rowSub}>{desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={V4.ink4} />
        </Press>
    );
}

function GoalCard({ goal, index }: { goal: GoalResponse; index: number }) {
    const pct = Math.round(goal.completionRate ?? 0);
    return (
        <Card
            onPress={() =>
                router.push({
                    pathname: '/goal/[goalId]/GoalRaceScreen',
                    params: { goalId: String(goal.goalId) },
                } as any)
            }
        >
            <View style={styles.goalHead}>
                <Text style={styles.goalCat} numberOfLines={1}>{goal.category || '진행 중'}</Text>
                <View style={styles.chip}>
                    <Text style={styles.chipText}>{goal.dDayLabel || `D-${goal.daysRemaining}`}</Text>
                </View>
            </View>
            <Text style={styles.goalTitle} numberOfLines={2}>{goal.title}</Text>
            {!!goal.progressMessage && (
                <Text style={styles.rowSub} numberOfLines={1}>{goal.progressMessage}</Text>
            )}
            <View style={styles.goalBar}>
                <Progress percent={pct} delay={120 + index * 80} style={styles.flex} />
                <Text style={styles.goalPct}>{pct}%</Text>
            </View>
        </Card>
    );
}

export default function HomeV4View(props: any) {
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

    const name = dashboard?.nickname || dashboard?.username || '레이서';
    const inspiration = dashboard?.dailyInspiration;
    const coachLine =
        inspiration?.aiAdvice?.trim() ||
        (remaining === 0
            ? '오늘 몫을 다 채웠어요. 이 리듬이 연속 기록을 만듭니다.'
            : '오늘은 가볍게 시작해도 좋아요. 작은 실천이 큰 변화를 만들어요.');

    const openCheckIn = (t?: TodayTask) =>
        props.handleCheckInPress?.(t ?? tasks.find((x) => x.status !== 'COMPLETED') ?? tasks[0]);

    if (loading && !dashboard) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator color={V4.red} />
            </View>
        );
    }

    if (!dashboard && props.loadError) {
        return (
            <View style={styles.loadError}>
                <Ionicons name="cloud-offline-outline" size={30} color={V4.ink3} />
                <Text style={styles.loadErrorText}>{props.loadError}</Text>
                <Button label="다시 불러오기" icon="refresh" onPress={props.loadDashboard} />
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

            <CheckInResultModal
                visible={!!props.checkInResult}
                {...(props.checkInResult ?? {})}
                onClose={props.handleResultClose}
            />

            <Screen
                aura
                glow={total > 0 && remaining === 0}
                showBell
                eyebrow={todayLabel()}
                title={headline(name, remaining, goals.length > 0)}
                refreshing={loading}
                onRefresh={props.loadDashboard}
            >
                <Animated.View entering={rise(0)}>
                    <SupervisorCard streak={dashboard?.currentStreak ?? 0} remaining={remaining} total={total} />
                </Animated.View>

                {/* 오늘 */}
                <Animated.View entering={rise(0)}>
                    <Card padding={20}>
                        <Text style={styles.todayLabel}>오늘 할 일</Text>
                        <View style={styles.todayRow}>
                            <View style={styles.todayNumRow}>
                                <MorphText value={done} style={[styles.todayNum, { color: V4.red }]} />
                                <Text style={styles.todayOf}> / {total}</Text>
                            </View>
                            <MorphText value={`${percent}%`} style={styles.todayPct} stagger={30} />
                        </View>
                        <Progress percent={percent} height={10} delay={240} style={styles.todayBar} />
                        <Text style={styles.rowSub}>
                            {total === 0
                                ? '오늘 예정된 할 일이 없어요.'
                                : remaining === 0
                                    ? '모두 끝냈어요. 연속 기록이 이어집니다.'
                                    : `${remaining}개 남았어요. 하나만 끝내도 연속은 이어져요.`}
                        </Text>
                        {total > 0 && remaining > 0 && (
                            <Button
                                label="체크인하기"
                                icon="checkmark"
                                onPress={() => openCheckIn()}
                                style={styles.todayBtn}
                            />
                        )}
                    </Card>
                </Animated.View>

                {/* 숫자 */}
                <Animated.View entering={rise(1)} style={styles.statGrid}>
                    <Stat label="연속" value={dashboard?.currentStreak ?? 0} unit="일" hot />
                    <Stat label="에너지" value={dashboard?.energy ?? 0} unit="%" />
                    <Stat label="평균 달성" value={avgProgress} unit="%" />
                </Animated.View>

                <Animated.View entering={rise(2)}>
                    <Card tone="soft" padding={16} style={styles.vehicle}>
                        <View style={styles.vehicleIcon}>
                            <Ionicons name="car-sport" size={20} color={V4.red} />
                        </View>
                        <View style={styles.flex}>
                            <Text style={styles.rowTitle}>{dashboard?.vehicleName ?? '낡은 장난감 카트'}</Text>
                            <Text style={styles.rowSub}>
                                LV {dashboard?.vehicleLevel ?? 1} · 누적 {Math.round(dashboard?.totalDistance ?? 0)}km
                            </Text>
                        </View>
                    </Card>
                </Animated.View>

                <Animated.View entering={rise(3)}>
                    <Segment tabs={TABS} active={tab} onChange={setTab} style={styles.segment} />
                </Animated.View>

                <Animated.View key={tab} entering={FadeIn.duration(220)} style={styles.pane}>
                    {/* 할 일 */}
                    {tab === 0 && (
                        <Card padding={0}>
                            {total === 0 ? (
                                <Text style={styles.empty}>오늘 예정된 할 일이 없어요.</Text>
                            ) : (
                                tasks.map((t, i) => (
                                    <Animated.View key={t.taskId} entering={rise(i)}>
                                        <Press
                                            scale={0.98}
                                            onPress={() => openCheckIn(t)}
                                            style={[styles.taskRow, i > 0 && styles.divider]}
                                        >
                                            <Check done={t.status === 'COMPLETED'} />
                                            <View style={styles.flex}>
                                                <Text
                                                    style={[styles.rowTitle, t.status === 'COMPLETED' && styles.taskDone]}
                                                    numberOfLines={1}
                                                >
                                                    {t.title}
                                                </Text>
                                                {!!t.goalTitle && (
                                                    <Text style={styles.rowSub} numberOfLines={1}>{t.goalTitle}</Text>
                                                )}
                                            </View>
                                            <Ionicons name="chevron-forward" size={16} color={V4.ink4} />
                                        </Press>
                                    </Animated.View>
                                ))
                            )}
                        </Card>
                    )}

                    {/* 목표 */}
                    {tab === 1 && (
                        <>
                            {goals.length === 0 ? (
                                <Card style={styles.emptyCard}>
                                    <Ionicons name="flag-outline" size={28} color={V4.ink4} />
                                    <Text style={styles.emptyText}>아직 진행 중인 목표가 없어요.</Text>
                                </Card>
                            ) : (
                                goals.map((g, i) => (
                                    <Animated.View key={g.goalId} entering={rise(i)}>
                                        <GoalCard goal={g} index={i} />
                                    </Animated.View>
                                ))
                            )}
                            <Button
                                label="새 목표 만들기"
                                icon="add"
                                onPress={() => router.push('/goal/create/CreateGoalScreen' as any)}
                            />
                            <Button
                                label="지난 목표 보기"
                                variant="secondary"
                                onPress={() => router.push('/goal/GoalArchiveScreen' as any)}
                            />
                        </>
                    )}

                    {/* 활동 */}
                    {tab === 2 && (
                        <>
                            <Card padding={0}>
                                <LinkRow
                                    icon="calendar-outline"
                                    label="캘린더"
                                    desc="날짜별로 체크인을 훑어봐요"
                                    onPress={() => router.push('/checkin/CheckInCalendarScreen' as any)}
                                />
                                <LinkRow
                                    icon="stats-chart-outline"
                                    label="히스토리"
                                    desc="타임라인 · 통계 · 필름으로 모아보기"
                                    divider
                                    onPress={() => router.push('/checkin/CheckInHistoryScreen' as any)}
                                />
                                <LinkRow
                                    icon="people-outline"
                                    label="체크인 피드"
                                    desc="다른 사람들의 오늘"
                                    divider
                                    onPress={() => router.push('/checkin/CheckInFeedScreen' as any)}
                                />
                                <LinkRow
                                    icon="document-text-outline"
                                    label="퍼스널 리포트"
                                    desc="나의 유형 · 강점 · 약점 · 처방"
                                    divider
                                    onPress={() => router.push('/report' as any)}
                                />
                            </Card>
                            <ActivityPanel />
                        </>
                    )}

                    {/* AI 코치 */}
                    {tab === 3 && (
                        <>
                            <Card tone="red" padding={20} style={styles.coachCard}>
                                <Aura height={220} strength={0.7} fade={null} />
                                <View style={styles.coachHead}>
                                    <Ionicons name="sparkles" size={16} color={V4.red} />
                                    <Text style={styles.coachLabel}>AI 코치</Text>
                                </View>
                                <View style={styles.coachBody}>
                                    <StreamText text={coachLine} style={styles.coachText} delay={180} />
                                </View>
                            </Card>

                            {!!inspiration?.quote && (
                                <Card>
                                    <Text style={styles.quote}>“{inspiration.quote}”</Text>
                                    {!!inspiration.author && <Text style={styles.quoteBy}>{inspiration.author}</Text>}
                                </Card>
                            )}

                            <Button
                                label="AI 코치와 대화하기"
                                icon="chatbubble-ellipses-outline"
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
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: V4.bg },
    loadError: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 28, backgroundColor: V4.bg },
    loadErrorText: { ...T.body, color: V4.ink3, textAlign: 'center' },
    flex: { flex: 1 },
    pane: { gap: 12 },

    todayLabel: { ...T.small, color: V4.ink3 },
    todayRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 4 },
    todayNumRow: { flexDirection: 'row', alignItems: 'flex-end' },
    todayNum: { ...T.numLg, color: V4.ink },
    todayOf: { ...T.num, color: V4.ink4, marginBottom: 4 },
    todayPct: { ...T.h, color: V4.ink3, marginBottom: 6 },
    todayBar: { marginTop: 14, marginBottom: 12 },
    todayBtn: { marginTop: 18 },

    statGrid: { flexDirection: 'row', gap: 10 },
    stat: { flex: 1, gap: 4 },
    statLabel: { ...T.caption, color: V4.ink3 },
    statRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
    statValue: { ...T.num, color: V4.ink },
    statUnit: { ...T.small, color: V4.ink3 },

    vehicle: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    vehicleIcon: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: V4.bg,
        alignItems: 'center', justifyContent: 'center',
    },

    segment: { marginTop: 10 },

    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    rowTitle: { ...T.bodyB, color: V4.ink },
    rowSub: { ...T.small, color: V4.ink3, marginTop: 2 },

    taskRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingVertical: 15 },
    taskDone: { color: V4.ink4, textDecorationLine: 'line-through' },
    boxOn: {
        width: 24, height: 24, borderRadius: 12, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    boxOff: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: V4.ink4 },

    empty: { ...T.body, color: V4.ink3, padding: 20 },
    emptyCard: { alignItems: 'center', gap: 10, paddingVertical: 30 },
    emptyText: { ...T.body, color: V4.ink3 },

    goalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    goalCat: { flex: 1, ...T.caption, color: V4.ink3 },
    chip: { backgroundColor: V4.redSoft, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 4 },
    chipText: { ...T.caption, color: V4.red },
    goalTitle: { ...T.h, color: V4.ink, marginTop: 8 },
    goalBar: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
    goalPct: { ...T.bodyB, color: V4.ink, minWidth: 40, textAlign: 'right' },

    linkRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingVertical: 14 },
    linkIcon: {
        width: 38, height: 38, borderRadius: 19, backgroundColor: V4.redSoft,
        alignItems: 'center', justifyContent: 'center',
    },

    coachHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    coachLabel: { ...T.caption, color: V4.red },
    coachCard: { overflow: 'hidden' },
    coachBody: { marginTop: 10 },
    coachText: { ...T.body, color: V4.ink },
    quote: { ...T.body, color: V4.ink2 },
    quoteBy: { ...T.small, color: V4.ink3, marginTop: 10 },
});
