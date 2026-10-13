import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import Button from '@components/v4/Button';
import Progress from '@components/v4/Progress';
import Aura from '@components/v4/Aura';
import { R4, T, V4 } from '@/constants/v4';

const rise = (i: number) => FadeInDown.delay(60 + i * 55).springify().damping(18).stiffness(170);

export default function CrewMyCourseTab(props: any) {
    const myActions = props.myActions ?? [];
    const myGoalId = props.myGoalId;
    const onDesignClick = props.onDesignClick;
    const todayAllDone = !!props.todayAllDone;
    const todayDone = props.todayCompletedCount ?? 0;
    const todayTotal = props.todayTotalCount ?? 0;

    const goToRace = () => {
        if (!myGoalId) return;
        router.push({ pathname: '/goal/[goalId]/GoalRaceScreen', params: { goalId: String(myGoalId) } });
    };

    const pct = todayTotal > 0 ? Math.round((todayDone / todayTotal) * 100) : 0;

    return (
        <View style={styles.wrap}>
            {/* 오늘 상태 — 끝났으면 회색 면으로 가라앉고, 남았으면 빨강이 앞에 선다 */}
            {myActions.length > 0 && (
                <Animated.View entering={rise(0)}>
                    <Card tone={todayAllDone ? 'soft' : 'red'} padding={16}>
                        <View style={styles.todayRow}>
                            <View style={[styles.todayIcon, todayAllDone && styles.todayIconDone]}>
                                <Ionicons name={todayAllDone ? 'checkmark' : 'flag'} size={17} color={todayAllDone ? V4.ok : V4.onRed} />
                            </View>
                            <View style={styles.flex}>
                                <Text style={[styles.todayTitle, !todayAllDone && { color: V4.red }]}>
                                    {todayAllDone ? '오늘 체크인 마감 완료' : '오늘 체크인 진행 중'}
                                </Text>
                                <Text style={styles.todaySub}>
                                    {todayTotal > 0 ? `오늘 ${todayDone}/${todayTotal} 행동 완료` : '오늘 할 일을 불러오는 중...'}
                                </Text>
                            </View>
                            {todayAllDone && (
                                <View style={styles.doneBadge}>
                                    <Text style={styles.doneBadgeText}>완료</Text>
                                </View>
                            )}
                        </View>
                        {todayTotal > 0 && !todayAllDone && (
                            <Progress percent={pct} height={6} delay={160} track="rgba(255,255,255,0.8)" style={styles.todayBar} />
                        )}
                    </Card>
                </Animated.View>
            )}

            {/* 코스 설계 진입 — 빛이 번지는 카드라 다른 카드와 성격이 다르다는 게 보인다 */}
            <Animated.View entering={rise(1)}>
                <Press scale={0.98} onPress={onDesignClick} style={styles.design}>
                    <Aura height={150} strength={0.8} fade={null} />
                    <View style={styles.designIcon}>
                        <Ionicons name="sparkles" size={20} color={V4.red} />
                    </View>
                    <View style={styles.flex}>
                        <Text style={styles.designTitle}>AI 감독관과 코스 만들기</Text>
                        <Text style={styles.designDesc}>나에게 맞는 레이스 코스를 설계·관리해요</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={V4.ink3} />
                </Press>
            </Animated.View>

            <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>내 레이스 코스</Text>
                {myGoalId ? (
                    <Press scale={0.92} onPress={goToRace} hitSlop={8} style={styles.linkRow}>
                        <Text style={styles.linkText}>레이스 보기</Text>
                        <Ionicons name="chevron-forward" size={14} color={V4.red} />
                    </Press>
                ) : null}
            </View>

            {myActions.length === 0 ? (
                <Animated.View entering={rise(2)}>
                    <Card style={styles.empty}>
                        <Ionicons name="flag-outline" size={30} color={V4.ink4} />
                        <Text style={styles.emptyText}>
                            아직 코스가 없어요.{'\n'}AI 감독관과 나만의 코스를 만들어보세요.
                        </Text>
                        <Button label="코스 만들기" icon="add" onPress={onDesignClick} style={styles.makeBtn} />
                    </Card>
                </Animated.View>
            ) : (
                myActions.map((a: any, i: number) => (
                    <Animated.View key={a.id ?? i} entering={rise(i + 2)}>
                        <Card padding={16} tone={a.todayDone ? 'soft' : 'white'}>
                            <View style={styles.stepRow}>
                                <View style={[styles.stepNo, a.todayDone && styles.stepNoDone]}>
                                    {a.todayDone ? (
                                        <Ionicons name="checkmark" size={15} color={V4.onRed} />
                                    ) : (
                                        <Text style={styles.stepNoText}>{i + 1}</Text>
                                    )}
                                </View>
                                <View style={styles.flex}>
                                    <View style={styles.stepTitleRow}>
                                        <Text style={[styles.stepTitle, a.todayDone && styles.stepTitleDone]} numberOfLines={2}>
                                            {a.title}
                                        </Text>
                                        <View style={[styles.tag, !a.todayDone && styles.tagOn]}>
                                            <Text style={[styles.tagText, !a.todayDone && styles.tagTextOn]}>
                                                {a.todayDone ? '오늘 완료' : '오늘 대기'}
                                            </Text>
                                        </View>
                                    </View>
                                    {a.desc ? <Text style={styles.stepDesc}>{a.desc}</Text> : null}
                                    <View style={styles.stepMeta}>
                                        {a.difficultyLevel ? (
                                            <View style={styles.chip}>
                                                <Text style={styles.chipText}>난이도 {a.difficultyLevel}</Text>
                                            </View>
                                        ) : null}
                                        <View style={styles.streakRow}>
                                            <Ionicons name="flame-outline" size={13} color={V4.ink3} />
                                            <Text style={styles.streakText}>{a.currentStreak ?? 0}일 연속</Text>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        </Card>
                    </Animated.View>
                ))
            )}

            {myActions.length > 0 && myGoalId ? (
                <Button
                    label="레이스 코스 전체 보기"
                    icon="flag-outline"
                    variant="secondary"
                    onPress={goToRace}
                    style={styles.fullBtn}
                />
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { gap: 10 },
    flex: { flex: 1 },

    todayRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    todayIcon: {
        width: 38, height: 38, borderRadius: 19, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    todayIconDone: { backgroundColor: V4.bg },
    todayTitle: { ...T.bodyB, color: V4.ink },
    todaySub: { ...T.small, color: V4.ink3, marginTop: 2 },
    todayBar: { marginTop: 14 },
    doneBadge: { backgroundColor: V4.bg, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 4 },
    doneBadgeText: { ...T.caption, color: V4.ok },

    design: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        backgroundColor: V4.bg, borderRadius: R4.card, padding: 16, overflow: 'hidden',
        borderWidth: StyleSheet.hairlineWidth, borderColor: V4.redTint,
    },
    designIcon: {
        width: 44, height: 44, borderRadius: 22, backgroundColor: V4.bg,
        alignItems: 'center', justifyContent: 'center',
    },
    designTitle: { ...T.bodyB, color: V4.ink },
    designDesc: { ...T.small, color: V4.ink3, marginTop: 2 },

    sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
    sectionTitle: { ...T.h, color: V4.ink },
    linkRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    linkText: { ...T.caption, color: V4.red },

    empty: { alignItems: 'center', gap: 10, paddingVertical: 28 },
    emptyText: { ...T.body, color: V4.ink3, textAlign: 'center' },
    makeBtn: { marginTop: 8, alignSelf: 'stretch' },

    stepRow: { flexDirection: 'row', gap: 12 },
    stepNo: {
        width: 28, height: 28, borderRadius: 14, backgroundColor: V4.redSoft,
        alignItems: 'center', justifyContent: 'center',
    },
    stepNoDone: { backgroundColor: V4.red },
    stepNoText: { ...T.caption, color: V4.red },
    stepTitleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
    stepTitle: { flex: 1, ...T.bodyB, color: V4.ink },
    stepTitleDone: { color: V4.ink3 },
    stepDesc: { ...T.small, color: V4.ink3, marginTop: 4 },
    tag: { borderRadius: R4.full, paddingHorizontal: 8, paddingVertical: 3, backgroundColor: V4.bg },
    tagOn: { backgroundColor: V4.redSoft },
    tagText: { ...T.caption, fontSize: 11, color: V4.ink3 },
    tagTextOn: { color: V4.red },
    stepMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
    chip: { backgroundColor: V4.surface, borderRadius: R4.full, paddingHorizontal: 8, paddingVertical: 3 },
    chipText: { ...T.caption, fontSize: 11, color: V4.ink2 },
    streakRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    streakText: { ...T.caption, color: V4.ink3 },

    fullBtn: { marginTop: 4 },
});
