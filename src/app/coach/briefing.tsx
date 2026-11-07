import React, { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import apiClient from '@services/api';
import homeService from '@services/HomeService';
import reportService from '@services/reportService';
import calendarService from '@services/calendarService';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Button from '@components/v4/Button';
import Press from '@components/v4/Press';
import MainBottomNav from '@components/common/MainButtonNav';
import QuickCheckInSheet from '@components/common/QuickCheckInSheet';
import { CardTitle, CoachHero, CoachTabs, Evidence } from '@components/coach/CoachTabs';
import type { DashboardResponse, TodayTask } from '@/types/goal';
import type { ReportSummary } from '@/types/report';
import type { AgendaDay, TodayPace } from '@/types/calendar';
import { R4, T, V4 } from '@/constants/v4';

const rise = (i: number) => FadeInDown.delay(40 + i * 60).springify().damping(18);
const seoulToday = () => new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
const DAY_START = 9;
const DAY_END = 21;

type Survey = { availableTime?: string | null; hardTime?: string | null };
type Data = {
    home: DashboardResponse;
    weeks: ReportSummary[];
    pace: TodayPace | null;
    agenda: AgendaDay | null;
    survey: Survey | null;
};

const AVAILABLE: Record<string, string> = { UNDER_30M: '30분 미만', UNDER_1H: '30분~1시간', OVER_1H: '1시간 이상' };
const HARD: Record<string, string> = { MORNING: '아침', LUNCH: '점심', EVENING: '저녁', WEEKEND: '주말' };

const dateLabel = (d: string) => {
    const date = new Date(`${d}T00:00:00+09:00`);
    return new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'long' }).format(date);
};

const position = (time: string) => {
    const [h, m] = time.split(':').map(Number);
    return Math.max(0, Math.min(1, (h + m / 60 - DAY_START) / (DAY_END - DAY_START)));
};

function Reason({ title, body, evidence, source, last }: {
    title: string; body: string; evidence: string; source: string; last?: boolean;
}) {
    return (
        <View style={[styles.reason, !last && styles.divider]}>
            <Text style={styles.reasonTitle}>{title}</Text>
            <Text style={styles.reasonBody}>{body}</Text>
            <Evidence text={evidence} source={source} />
        </View>
    );
}

function DayBar({ agenda }: { agenda: AgendaDay }) {
    return (
        <View>
            <View style={styles.dayBar}>
                {agenda.busy.map((b, i) => {
                    const left = position(b.start);
                    const width = position(b.end) - left;
                    return width > 0 ? <View key={i} style={[styles.busy, { left: `${left * 100}%`, width: `${width * 100}%` }]} /> : null;
                })}
                {agenda.items.map((it) => (
                    <View key={it.actionId} style={[styles.pick, { left: `${position(it.start) * 100}%` }]} />
                ))}
            </View>
            <View style={styles.hours}>
                {[9, 12, 15, 18, 21].map((h) => <Text key={h} style={styles.hour}>{h}</Text>)}
            </View>
        </View>
    );
}

export default function BriefingScreen() {
    const [data, setData] = useState<Data | null>(null);
    const [failed, setFailed] = useState(false);
    const [checkIn, setCheckIn] = useState(false);

    const load = useCallback(async () => {
        setFailed(false);
        try {
            const today = seoulToday();
            const [home, reports, pace, agenda, survey] = await Promise.all([
                homeService.getDashboard(),
                reportService.getMyReports().catch(() => [] as ReportSummary[]),
                calendarService.getTodayPace().catch(() => null),
                calendarService.getAgenda(today, 1).catch(() => [] as AgendaDay[]),
                apiClient.get('/users/context').then((r) => r.data.data as Survey).catch(() => null),
            ]);
            setData({
                home,
                weeks: reports.filter((r) => r.type === 'WEEKLY'),
                pace,
                agenda: agenda[0] ?? null,
                survey,
            });
        } catch {
            setFailed(true);
        }
    }, []);

    useFocusEffect(useCallback(() => { load(); }, [load]));

    const body = () => {
        if (failed) {
            return (
                <Card padding={20} style={styles.stateCard}>
                    <Text style={styles.stateText}>브리핑을 불러오지 못했어요. 연결을 확인하고 다시 시도해 주세요.</Text>
                    <Button label="다시 시도" onPress={load} />
                </Card>
            );
        }
        if (!data) return <ActivityIndicator color={V4.red} style={styles.spinner} />;

        const { home, weeks, pace, agenda, survey } = data;
        const tasks = home.todayTasks ?? [];
        const pending: TodayTask[] = tasks
            .filter((t) => t.status === 'PENDING')
            .sort((a, b) => (a.sequenceOrder ?? 999) - (b.sequenceOrder ?? 999));
        const pick = pending.slice(0, pace?.heavy ? 1 : 3);
        const headline = tasks.length === 0
            ? '오늘은 잡힌 할 일이\n없어요'
            : pending.length === 0
                ? '오늘 몫을\n다 끝냈어요'
                : pick.length < pending.length
                    ? `오늘은 ${pick.length}개만\n먼저 달려요`
                    : `오늘은 ${pick.length}개를\n달리면 돼요`;

        const reasons: { title: string; body: string; evidence: string; source: string }[] = [];
        if (pick.length > 0 && pick.length < pending.length) {
            reasons.push({
                title: pace?.heavy ? '오늘 일정이 많아요' : '남은 할 일이 많아요',
                body: pace?.message ?? `남은 ${pending.length}개를 한 번에 보면 부담이 커요. 순서가 빠른 ${pick.length}개를 먼저 골랐어요.`,
                evidence: `남은 할 일 ${pending.length}개 · 먼저 할 일 ${pick.length}개`,
                source: pace?.heavy ? '캘린더 · 오늘 할 일' : '오늘 할 일',
            });
        }
        if (survey?.availableTime) {
            reasons.push({
                title: '설문에서 알려 준 시간을 봤어요',
                body: survey.hardTime
                    ? `여유 시간과 힘든 시간을 함께 보고 분량을 판단해요.`
                    : '알려 준 여유 시간을 기준으로 분량을 판단해요.',
                evidence: `하루 여유 ${AVAILABLE[survey.availableTime] ?? survey.availableTime}${survey.hardTime ? ` · 힘든 때 ${HARD[survey.hardTime] ?? survey.hardTime}` : ''}`,
                source: '설문',
            });
        }
        if (weeks.length >= 2) {
            const delta = weeks[0].completionRate - weeks[1].completionRate;
            reasons.push({
                title: delta > 0 ? '요즘 흐름이 좋아요' : delta < 0 ? '지난주보다 조금 내려왔어요' : '지난주와 같은 흐름이에요',
                body: delta > 0
                    ? `지난 리포트보다 달성률이 ${delta}% 올랐어요.`
                    : delta < 0
                        ? `지난 리포트보다 달성률이 ${-delta}% 내려왔어요. 오늘은 작게 시작해도 돼요.`
                        : '달성률이 그대로예요. 지금 속도를 이어 가요.',
                evidence: `최근 ${weeks[0].completionRate}% · 그 전 ${weeks[1].completionRate}%`,
                source: '주간 리포트',
            });
        }
        if ((home.currentStreak ?? 0) > 0) {
            reasons.push({
                title: `${home.currentStreak}일째 이어 가고 있어요`,
                body: pending.length > 0 ? `오늘 하나만 해도 ${home.currentStreak + 1}일로 늘어요.` : '오늘 기록까지 이어졌어요.',
                evidence: `현재 연속 ${home.currentStreak}일 · 최장 ${home.longestStreak ?? home.currentStreak}일`,
                source: '체크인',
            });
        }

        const advice = home.dailyInspiration;
        const connected = !!pace?.connected;
        return (
            <>
                <Animated.View entering={rise(0)}><CoachHero eyebrow={`Today · ${dateLabel(seoulToday())}`} title={headline} /></Animated.View>
                <Animated.View entering={rise(1)} style={styles.stats}>
                    {[
                        { n: `${pending.length}개`, l: '남은 할 일' },
                        { n: `${pick.length}개`, l: '먼저 할 일' },
                        { n: `${home.currentStreak ?? 0}일`, l: '현재 연속' },
                    ].map((s) => (
                        <View key={s.l} style={styles.stat}>
                            <Text style={styles.statNum}>{s.n}</Text>
                            <Text style={styles.statLabel}>{s.l}</Text>
                        </View>
                    ))}
                </Animated.View>

                {reasons.length > 0 && (
                    <Animated.View entering={rise(2)}>
                        <Card>
                            <CardTitle icon="sparkles" color="#B05CE0" title="왜 이렇게 판단했나요" />
                            {reasons.map((r, i) => <Reason key={r.title} {...r} last={i === reasons.length - 1} />)}
                        </Card>
                    </Animated.View>
                )}

                <Animated.View entering={rise(3)}>
                    <Card>
                        <CardTitle icon="calendar" color="#4D8DFF" title="오늘 일정" />
                        {connected && agenda ? (
                            <>
                                <DayBar agenda={agenda} />
                                <Text style={styles.note}>회색은 일정, 빨간 점은 캘린더에 잡힌 할 일이에요</Text>
                            </>
                        ) : (
                            <Press scale={0.98} onPress={() => router.push('/profile/calendar-settings' as any)}>
                                <Text style={styles.reasonBody}>캘린더를 연결하면 빈 시간까지 보고 할 일을 잡아 드려요.</Text>
                                <Text style={styles.link}>캘린더 연결하기</Text>
                            </Press>
                        )}
                    </Card>
                </Animated.View>

                {pick.length > 0 && (
                    <Animated.View entering={rise(4)}>
                        <Card>
                            <CardTitle icon="list" title="오늘의 순서" />
                            {pick.map((t, i) => (
                                <View key={t.taskId} style={styles.order}>
                                    <View style={styles.orderNum}><Text style={styles.orderNumText}>{i + 1}</Text></View>
                                    <View style={styles.flex}>
                                        <Text style={styles.orderTitle}>{t.title}</Text>
                                        {!!t.goalTitle && <Text style={styles.orderGoal}>{t.goalTitle}</Text>}
                                        {!!t.rationale && <Text style={styles.orderWhy}>{t.rationale}</Text>}
                                    </View>
                                </View>
                            ))}
                            <Button label="체크인하기" icon="checkmark" onPress={() => setCheckIn(true)} />
                        </Card>
                    </Animated.View>
                )}

                {!!advice?.aiAdvice && (
                    <Animated.View entering={rise(5)}>
                        <Card>
                            <CardTitle icon="chatbubble-ellipses" color="#B05CE0" title="체키의 오늘 한마디" />
                            <Text style={styles.reasonBody}>{advice.aiAdvice}</Text>
                            {!!advice.quote && <Text style={styles.quote}>{advice.quote}{advice.author ? ` — ${advice.author}` : ''}</Text>}
                        </Card>
                    </Animated.View>
                )}

                <Text style={styles.foot}>숫자는 규칙으로 계산, 한마디는 AI 작성</Text>
            </>
        );
    };

    return (
        <View style={styles.flex}>
            <Screen onRefresh={load} refreshing={false}>
                <CoachTabs active={0} />
                {body()}
            </Screen>
            <MainBottomNav currentTab="ai" />
            <QuickCheckInSheet visible={checkIn} onClose={() => { setCheckIn(false); load(); }} />
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    spinner: { marginTop: 80 },
    stateCard: { gap: 14 },
    stateText: { ...T.body, color: V4.ink2 },
    stats: { flexDirection: 'row', gap: 8 },
    stat: { flex: 1, backgroundColor: V4.bg, borderRadius: R4.md, borderCurve: 'continuous', padding: 12 },
    statNum: { ...T.num, fontSize: 20, lineHeight: 25, color: V4.ink, fontVariant: ['tabular-nums'] },
    statLabel: { ...T.small, color: V4.ink2 },
    reason: { paddingVertical: 12 },
    divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: V4.line },
    reasonTitle: { ...T.bodyB, color: V4.ink, marginBottom: 3 },
    reasonBody: { ...T.body, color: V4.ink2 },
    dayBar: { height: 26, borderRadius: 8, backgroundColor: V4.surface, overflow: 'hidden' },
    busy: { position: 'absolute', top: 0, bottom: 0, backgroundColor: V4.ink4, opacity: 0.55 },
    pick: { position: 'absolute', top: 7, width: 12, height: 12, borderRadius: 6, marginLeft: -6, backgroundColor: V4.red },
    hours: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
    hour: { ...T.caption, color: V4.ink3, fontVariant: ['tabular-nums'] },
    note: { ...T.small, color: V4.ink2, marginTop: 8 },
    link: { ...T.bodyB, color: V4.red, marginTop: 10 },
    order: { flexDirection: 'row', gap: 10, marginBottom: 14 },
    orderNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: V4.redSoft, alignItems: 'center', justifyContent: 'center' },
    orderNumText: { ...T.caption, color: V4.red },
    orderTitle: { ...T.bodyB, color: V4.ink },
    orderGoal: { ...T.small, color: V4.ink3, marginTop: 1 },
    orderWhy: { ...T.small, color: V4.ink2, marginTop: 4 },
    quote: { ...T.small, color: V4.ink3, marginTop: 10 },
    foot: { ...T.caption, color: V4.ink3, textAlign: 'center' },
});
