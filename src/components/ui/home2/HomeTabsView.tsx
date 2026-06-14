import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Dimensions,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Svg, { Polyline, Text as SvgText } from 'react-native-svg';
import { router } from 'expo-router';

import PixelIcon from '@components/pixel/PixelIcon';
import { GOAL_TYPE_INFO, type DashboardResponse, type GoalResponse, type TodayTask } from '@/types/goal';

const HC = {
    red: '#FF3048',
    pink: '#F36BA4',
    purple: '#9B7AE8',
    text: '#151A2D',
    sub: '#6F7588',
    faint: '#9A8BB5',
    card: 'rgba(255,255,255,0.86)',
    cardBorder: 'rgba(255,255,255,0.95)',
    glass: 'rgba(255,255,255,0.6)',
};

const SCREEN_W = Dimensions.get('window').width;
const CARD_W = Math.min(SCREEN_W, 420) - 32;
const MINI_W = Math.round(CARD_W * 0.66);

const softShadow = {
    shadowColor: '#9A78AF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 4,
};

const TYPE_COLOR: Record<string, { fg: string; bg: string }> = {
    TYPE_A: { fg: '#3E6FC4', bg: '#E2ECFF' },
    TYPE_B: { fg: '#E08A1E', bg: '#FFF0DA' },
    TYPE_C: { fg: '#7E54C9', bg: '#ECE4FF' },
    TYPE_D: { fg: '#D33D67', bg: '#FFE3EC' },
};

function typeMeta(goalType?: string) {
    const color = TYPE_COLOR[goalType ?? 'TYPE_D'] ?? TYPE_COLOR.TYPE_D;
    const label = GOAL_TYPE_INFO[goalType ?? 'TYPE_D']?.label ?? '목표';
    return { ...color, label };
}

function fmtDate(s?: string) {
    if (!s) return '';
    return s.slice(0, 10).replace(/-/g, '.');
}

function greetingByHour() {
    const h = new Date().getHours();
    if (h < 6) return '늦은 밤이에요';
    if (h < 11) return '좋은 아침이에요';
    if (h < 17) return '좋은 오후예요';
    if (h < 21) return '좋은 저녁이에요';
    return '오늘도 수고했어요';
}

const TABS = ['AI 인삿말', '내 목표', 'AI 분석'];

function DetailTabs({ active, onChange }: { active: number; onChange: (i: number) => void }) {
    return (
        <View style={styles.tabs}>
            {TABS.map((t, i) => {
                const on = i === active;
                return (
                    <TouchableOpacity key={t} style={[styles.tab, on && styles.tabOn]} onPress={() => onChange(i)} activeOpacity={0.8}>
                        <Text style={[styles.tabText, on && styles.tabTextOn]}>{t}</Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const BANNER_SLIDES = [
    { icon: 'robot', title: 'CheckInClub에 오신 걸 환영해요!', desc: '목표를 세우고, 체크인하고, 성장하는 나를 만나보세요.' },
    { icon: 'flag', title: '작은 체크인이 큰 변화를 만들어요', desc: '오늘의 한 걸음이 내일의 성취로 이어져요.' },
    { icon: 'robot', title: 'AI가 매일 당신을 도와드려요', desc: '조언·명언·분석으로 꾸준한 루틴을 만들어드려요.' },
    { icon: 'trophy', title: '목표는 기록될 때 더 강해져요', desc: '나의 진행률과 활동 패턴을 한눈에 확인해보세요.' },
];

function OnboardingBanner() {
    const [idx, setIdx] = useState(0);
    const [playing, setPlaying] = useState(true);

    useEffect(() => {
        if (!playing) return;
        const t = setInterval(() => setIdx((p) => (p + 1) % BANNER_SLIDES.length), 3500);
        return () => clearInterval(t);
    }, [playing]);

    const slide = BANNER_SLIDES[idx];
    return (
        <View style={[styles.banner, softShadow]}>
            <View style={styles.bannerAvatar}>
                <PixelIcon name={slide.icon} size={30} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={styles.bannerTitle} numberOfLines={1}>{slide.title}</Text>
                <Text style={styles.bannerDesc} numberOfLines={2}>{slide.desc}</Text>
            </View>
            <View style={styles.bannerDots}>
                {BANNER_SLIDES.map((_, i) => (
                    <View key={i} style={[styles.dot, i === idx && styles.dotOn]} />
                ))}
            </View>
            <TouchableOpacity style={styles.bannerPause} onPress={() => setPlaying((p) => !p)} activeOpacity={0.7}>
                <PixelIcon name={playing ? 'pause' : 'play'} size={12} />
            </TouchableOpacity>
        </View>
    );
}

function GreetingPanel({ dashboard }: { dashboard: DashboardResponse | null }) {
    const nickname = dashboard?.nickname || dashboard?.username || '레이서';
    const insp = dashboard?.dailyInspiration;
    const quote = insp?.quote ?? '시작이 반이라는 말처럼, 지금의 나를 믿고 한 걸음씩 나아가요.';
    const author = insp?.author ?? '';
    const advice = insp?.aiAdvice ?? '완벽하려고 하지 않아도 괜찮아요. 오늘 할 수 있는 작은 한 걸음이면 충분해요.';

    const miniCards = [
        { icon: 'star', discBg: '#FFE3EC', title: '오늘의 명언', body: author ? `${quote}\n— ${author}` : quote },
        { icon: 'timer', discBg: '#FFF0DA', title: '오늘의 미션', body: '오늘 목표 하나를 확인하고 체크인을 시작해보세요.' },
        { icon: 'fire', discBg: '#FFE3EC', title: '동기부여 한마디', body: '지금의 노력이 미래의 나를 바꿔요!' },
        { icon: 'bgm', discBg: '#ECE4FF', title: '집중 BGM', body: '집중력을 높이는 플레이리스트' },
    ];

    return (
        <View>
            <SectionHeader no="1" color={HC.red} bg="#FFE3EC" title="AI 인삿말" sub="매일 인사·조언·명언" />
            <View style={[styles.card, softShadow]}>
                <View style={styles.greetRow}>
                    <View style={styles.greetAvatar}><PixelIcon name="robot" size={42} /></View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.greetTitle}>{nickname}님,{'\n'}{greetingByHour()}!</Text>
                        <Text style={styles.greetQuote}>오늘의 작은 집중이 내일의 큰 변화를 만들어요.</Text>
                    </View>
                </View>
                <View style={styles.adviceBox}>
                    <Text style={styles.adviceLabel}>AI 매일 조언</Text>
                    <Text style={styles.adviceText}>{advice}</Text>
                </View>
                <Text style={styles.moreText}>더 많은 조언 보기 ›</Text>
            </View>

            <HScroll>
                {miniCards.map((m) => (
                    <View key={m.title} style={[styles.mini, softShadow]}>
                        <View style={styles.miniHead}>
                            <View style={[styles.miniDisc, { backgroundColor: m.discBg }]}><PixelIcon name={m.icon} size={18} /></View>
                            <Text style={styles.miniTitle}>{m.title}</Text>
                        </View>
                        <Text style={styles.miniBody}>{m.body}</Text>
                    </View>
                ))}
            </HScroll>
        </View>
    );
}

function GoalsPanel({
    dashboard,
    onAddGoal,
}: {
    dashboard: DashboardResponse | null;
    onAddGoal: () => void;
}) {
    const today = new Date().toISOString().slice(0, 10);
    const goals = (dashboard?.activeGoals ?? []).filter((g) => g.targetDate == null || g.targetDate >= today);
    const tasks = dashboard?.todayTasks ?? [];

    const checkinOf = (goalId: number) => {
        const t = tasks.filter((x) => x.goalId === goalId);
        const done = t.filter((x) => x.status === 'COMPLETED').length;
        return { done, total: t.length };
    };

    if (goals.length === 0) {
        return (
            <View>
                <SectionHeader no="2" color="#F39B28" bg="#FFE9D6" title="내 목표" sub="진행 중인 목표 관리" />
                <View style={[styles.card, softShadow, { alignItems: 'center', paddingVertical: 32 }]}>
                    <PixelIcon name="flag" size={40} />
                    <Text style={[styles.greetQuote, { marginTop: 12, textAlign: 'center' }]}>아직 진행 중인 목표가 없어요.{'\n'}첫 레이스를 시작해볼까요?</Text>
                    <TouchableOpacity onPress={onAddGoal} activeOpacity={0.85} style={styles.addBtn}>
                        <Text style={styles.addBtnText}>＋ 새 레이스 추가하기</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    const main = goals[0];
    const rest = goals.slice(1);

    return (
        <View>
            <SectionHeader no="2" color="#F39B28" bg="#FFE9D6" title="내 목표" sub="진행 중인 목표 관리" />
            <GoalCard goal={main} checkin={checkinOf(main.goalId)} streak={dashboard?.currentStreak ?? 0} large />

            {rest.length > 0 && (
                <HScroll>
                    {rest.map((g) => (
                        <View key={g.goalId} style={{ width: MINI_W }}>
                            <GoalCard goal={g} checkin={checkinOf(g.goalId)} streak={dashboard?.currentStreak ?? 0} />
                        </View>
                    ))}
                </HScroll>
            )}

            <View style={styles.pager}>
                <Text style={styles.pagerText}>1 / {goals.length}</Text>
            </View>
            <TouchableOpacity onPress={onAddGoal} activeOpacity={0.85}>
                <Text style={styles.addGoalText}>＋ 새 레이스 추가하기</Text>
            </TouchableOpacity>
        </View>
    );
}

function GoalCard({
    goal,
    checkin,
    streak,
    large,
}: {
    goal: GoalResponse;
    checkin: { done: number; total: number };
    streak: number;
    large?: boolean;
}) {
    const meta = typeMeta(goal.goalType);
    const dday = goal.dDayLabel || `D-${goal.daysRemaining}`;
    const pct = Math.max(0, Math.min(100, Math.round(goal.completionRate ?? 0)));

    return (
        <View style={[styles.card, softShadow, !large && styles.miniGoal]}>
            <View style={styles.rowBetween}>
                <View style={[styles.badge, { backgroundColor: meta.bg }]}>
                    <Text style={[styles.badgeText, { color: meta.fg }]}>{meta.label}</Text>
                </View>
                <Text style={[styles.dday, { color: meta.fg }]}>{dday}</Text>
            </View>

            <Text style={[styles.goalTitle, !large && { fontSize: 16 }]} numberOfLines={2}>{goal.title}</Text>
            {large && <Text style={styles.goalDate}>{fmtDate(goal.startDate)} ~ {fmtDate(goal.targetDate)} ({goal.daysRemaining}일)</Text>}

            <View style={styles.prgRow}>
                <Text style={styles.prgLabel}>오늘 진행률 · {checkin.done} / {checkin.total} 완료</Text>
                <Text style={[styles.prgPct, { color: meta.fg }]}>{pct}%</Text>
            </View>

            <View style={styles.road}>
                <PixelIcon name="car" size={large ? 22 : 18} />
                <View style={styles.roadTrack}>
                    <View style={[styles.roadFill, { width: `${pct}%`, backgroundColor: meta.fg }]} />
                </View>
                <PixelIcon name="flag" size={large ? 20 : 16} />
            </View>

            {large && (
                <View style={styles.stat3}>
                    <Stat value={`${streak}일`} label="연속 인증" />
                    <Stat value={`${pct}%`} label="전체 완료율" />
                    <Stat value={`${checkin.done} / ${checkin.total}`} label="체크인" last />
                </View>
            )}
        </View>
    );
}

function AnalysisPanel({ dashboard }: { dashboard: DashboardResponse | null }) {
    const streak = dashboard?.currentStreak ?? 0;
    return (
        <View>
            <SectionHeader no="3" color={HC.purple} bg="#ECE4FF" title="AI 분석" sub="활동 리뷰·인사이트" />
            <View style={[styles.card, softShadow, { backgroundColor: 'rgba(245,240,255,0.9)' }]}>
                <View style={styles.rowBetween}>
                    <View>
                        <Text style={[styles.adviceLabel, { color: HC.purple }]}>종합 점수</Text>
                        <Text style={styles.scoreBig}>85</Text>
                        <Text style={styles.scoreGr}>Great!</Text>
                    </View>
                    <View style={styles.scoreAvatar}><PixelIcon name="robot" size={42} /></View>
                </View>
                <Text style={styles.scoreReview}>정말 잘하고 있어요! 꾸준한 모습이 멋져요.</Text>
                <Text style={styles.moreText}>상세 분석 보기 ›</Text>
            </View>

            <HScroll>
                <View style={[styles.mini, softShadow]}>
                    <View style={styles.miniHead}>
                        <View style={[styles.miniDisc, { backgroundColor: '#ECE4FF' }]}><PixelIcon name="chart" size={18} /></View>
                        <Text style={styles.miniTitle}>주간 요약</Text>
                    </View>
                    <KV k="체크인 횟수" v="12회" up="▲20%" />
                    <KV k="목표 달성률" v="64%" up="▲12%" />
                    <KV k="연속 인증" v={`${streak}일`} up="▲2일" />
                </View>

                <View style={[styles.mini, softShadow]}>
                    <View style={styles.miniHead}>
                        <View style={[styles.miniDisc, { backgroundColor: '#FFE3EC' }]}><PixelIcon name="chart" size={18} /></View>
                        <Text style={styles.miniTitle}>활동 추이</Text>
                    </View>
                    <Svg width={MINI_W - 32} height={84} style={{ marginTop: 8 }}>
                        <Polyline points="6,58 36,44 66,50 96,28 126,36 156,16" fill="none" stroke="#FF6F8B" strokeWidth={2.5} />
                        <Polyline points="6,68 36,62 66,38 96,46 126,26 156,32" fill="none" stroke="#9B7AE8" strokeWidth={2.5} />
                        {['월', '화', '수', '목', '금', '토'].map((d, i) => (
                            <SvgText key={d} x={4 + i * 30} y={82} fontSize={9} fill="#9A8BB5">{d}</SvgText>
                        ))}
                    </Svg>
                </View>

                <View style={[styles.mini, softShadow]}>
                    <View style={styles.miniHead}>
                        <View style={[styles.miniDisc, { backgroundColor: '#E2ECFF' }]}><PixelIcon name="robot" size={18} /></View>
                        <Text style={styles.miniTitle}>AI 리뷰</Text>
                    </View>
                    <Text style={styles.miniBody}>이번 주는 운동 목표를 꾸준히 잘 실천했어요! 다음 주엔 학습 목표에도 조금 더 집중해봐요.</Text>
                </View>

                <View style={[styles.mini, softShadow]}>
                    <View style={styles.miniHead}>
                        <View style={[styles.miniDisc, { backgroundColor: '#FFF0DA' }]}><PixelIcon name="bulb" size={18} /></View>
                        <Text style={styles.miniTitle}>개선 제안</Text>
                    </View>
                    <Text style={styles.miniBody}>학습 목표 체크인 비율을 높여보세요. 저녁 시간대 집중력이 높아요.</Text>
                </View>
            </HScroll>
        </View>
    );
}

function SectionHeader({ no, color, bg, title, sub }: { no: string; color: string; bg: string; title: string; sub: string }) {
    return (
        <View style={styles.sectionHead}>
            <View style={[styles.sectionNo, { backgroundColor: bg }]}><Text style={[styles.sectionNoText, { color }]}>{no}</Text></View>
            <Text style={styles.sectionTitle}>{title}</Text>
            <Text style={styles.sectionSub}>{sub}</Text>
        </View>
    );
}

function HScroll({ children }: { children: React.ReactNode }) {
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            snapToInterval={MINI_W + 12}
            contentContainerStyle={{ paddingVertical: 12, paddingRight: 16, gap: 12 }}
            style={{ marginHorizontal: -16, paddingLeft: 16 }}
        >
            {children}
        </ScrollView>
    );
}

function Stat({ value, label, last }: { value: string; label: string; last?: boolean }) {
    return (
        <View style={[styles.statItem, !last && styles.statDivider]}>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );
}

function KV({ k, v, up }: { k: string; v: string; up?: string }) {
    return (
        <View style={styles.kvRow}>
            <Text style={styles.kvK}>{k}</Text>
            <Text style={styles.kvV}>{v} {up ? <Text style={styles.kvUp}>{up}</Text> : null}</Text>
        </View>
    );
}

export default function HomeTabsView(props: any) {
    const { dashboard, loading, loadDashboard, moveToCreateGoal } = props;
    const [tab, setTab] = useState(0);

    return (
        <View style={{ flex: 1 }}>
            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scroll}
                    refreshControl={<RefreshControl refreshing={!!loading} onRefresh={loadDashboard} tintColor={HC.red} />}
                >
                    <View style={styles.header}>
                        <View style={styles.logoRow}>
                            <View style={styles.logoFlag}><PixelIcon name="flag" size={22} /></View>
                            <Text style={styles.logoText}>CheckIn<Text style={{ color: HC.red }}>Club</Text></Text>
                        </View>
                        <TouchableOpacity
                            style={styles.bell}
                            activeOpacity={0.75}
                            onPress={() => router.push('/notification/NotificationScreen' as any)}
                        >
                            <PixelIcon name="bell" size={18} />
                            <View style={styles.bellDot} />
                        </TouchableOpacity>
                    </View>

                    <DetailTabs active={tab} onChange={setTab} />
                    <OnboardingBanner />

                    {tab === 0 && <GreetingPanel dashboard={dashboard} />}
                    {tab === 1 && <GoalsPanel dashboard={dashboard} onAddGoal={moveToCreateGoal} />}
                    {tab === 2 && <AnalysisPanel dashboard={dashboard} />}
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    scroll: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 150 },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
    logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    logoFlag: { width: 36, height: 36, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.78)', alignItems: 'center', justifyContent: 'center' },
    logoText: { fontSize: 18, fontWeight: '800', color: HC.text, letterSpacing: -0.3 },
    bell: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.72)', alignItems: 'center', justifyContent: 'center' },
    bellDot: { position: 'absolute', top: 9, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: HC.red, borderWidth: 1.5, borderColor: '#fff' },

    tabs: { flexDirection: 'row', gap: 6, backgroundColor: 'rgba(255,255,255,0.55)', borderRadius: 16, padding: 5, marginBottom: 14 },
    tab: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 12 },
    tabOn: { backgroundColor: '#fff' },
    tabText: { fontSize: 13, fontWeight: '700', color: HC.faint },
    tabTextOn: { color: HC.red },

    banner: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,233,243,0.9)', borderRadius: 20, borderWidth: 1, borderColor: HC.cardBorder, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 18, minHeight: 84 },
    bannerAvatar: { width: 48, height: 48, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' },
    bannerTitle: { fontSize: 13, fontWeight: '800', color: HC.text },
    bannerDesc: { fontSize: 11, color: '#7C6E9A', marginTop: 3, lineHeight: 15 },
    bannerDots: { position: 'absolute', bottom: 8, left: 16, flexDirection: 'row', gap: 5 },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(150,110,160,0.3)' },
    dotOn: { width: 14, backgroundColor: HC.red },
    bannerPause: { position: 'absolute', bottom: 8, right: 10, width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center' },

    card: { backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 24, padding: 20 },
    miniGoal: { padding: 16, borderRadius: 20 },

    sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 2, marginBottom: 12 },
    sectionNo: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
    sectionNoText: { fontSize: 12, fontWeight: '800' },
    sectionTitle: { fontSize: 15, fontWeight: '800', color: HC.text },
    sectionSub: { fontSize: 11, color: HC.faint, fontWeight: '600' },

    greetRow: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
    greetAvatar: { width: 62, height: 62, borderRadius: 31, backgroundColor: '#ECE4FF', alignItems: 'center', justifyContent: 'center' },
    greetTitle: { fontSize: 20, fontWeight: '800', color: HC.text, lineHeight: 27, letterSpacing: -0.4 },
    greetQuote: { fontSize: 13, color: HC.sub, lineHeight: 21, marginTop: 8 },
    adviceBox: { marginTop: 14, backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#F2E6F0' },
    adviceLabel: { fontSize: 12, fontWeight: '800', color: '#C94AA3' },
    adviceText: { fontSize: 13, color: '#5A4D78', lineHeight: 21, marginTop: 5 },
    moreText: { marginTop: 12, textAlign: 'center', fontSize: 12, fontWeight: '700', color: HC.faint },

    mini: { width: MINI_W, backgroundColor: 'rgba(255,255,255,0.85)', borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 20, padding: 16 },
    miniHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    miniDisc: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
    miniTitle: { fontSize: 13, fontWeight: '800', color: HC.text },
    miniBody: { fontSize: 12, color: HC.sub, lineHeight: 18, marginTop: 8 },

    rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    badge: { borderRadius: 999, paddingHorizontal: 11, paddingVertical: 4, alignSelf: 'flex-start' },
    badgeText: { fontSize: 10, fontWeight: '700' },
    dday: { fontSize: 14, fontWeight: '800' },
    goalTitle: { fontSize: 19, fontWeight: '800', color: HC.text, marginTop: 12, marginBottom: 5, letterSpacing: -0.3 },
    goalDate: { fontSize: 12, color: HC.faint },
    prgRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 12 },
    prgLabel: { fontSize: 12, color: HC.sub, fontWeight: '700' },
    prgPct: { fontSize: 17, fontWeight: '800' },
    road: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
    roadTrack: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#E8DFF0', overflow: 'hidden' },
    roadFill: { height: 4, borderRadius: 2 },
    stat3: { flexDirection: 'row', marginTop: 14, borderTopWidth: 1, borderTopColor: '#F0E8F2', paddingTop: 12 },
    statItem: { flex: 1, alignItems: 'center' },
    statDivider: { borderRightWidth: 1, borderRightColor: '#F0E8F2' },
    statValue: { fontSize: 14, fontWeight: '800', color: HC.text },
    statLabel: { fontSize: 10, color: HC.faint, marginTop: 2 },

    pager: { alignItems: 'center', marginTop: 8 },
    pagerText: { fontSize: 11, color: HC.faint, fontWeight: '700' },
    addGoalText: { marginTop: 10, textAlign: 'center', fontSize: 13, fontWeight: '800', color: HC.red },
    addBtn: { marginTop: 16, backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 18, paddingVertical: 11, borderWidth: 1, borderColor: '#FFC0D0' },
    addBtnText: { fontSize: 13, fontWeight: '800', color: HC.red },

    scoreBig: { fontSize: 40, fontWeight: '800', color: HC.purple, marginTop: 2 },
    scoreGr: { fontSize: 13, fontWeight: '800', color: HC.purple, marginTop: 4 },
    scoreReview: { fontSize: 13, color: '#5A4D78', lineHeight: 20, marginTop: 8 },
    scoreAvatar: { width: 64, height: 64, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' },

    kvRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 6 },
    kvK: { fontSize: 13, color: HC.sub, fontWeight: '600' },
    kvV: { fontSize: 13, fontWeight: '800', color: HC.text },
    kvUp: { fontSize: 11, fontWeight: '700', color: '#27C36A' },
});
