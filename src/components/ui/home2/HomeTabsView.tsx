import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Image,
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
import { GOAL_TYPE_INFO, type CheckInFeedItem, type DashboardResponse, type GoalResponse, type TodayTask } from '@/types/goal';
import checkInService from '@services/checkinService';
import crewService from '@services/CrewService';
import actionService from '@services/ActionService';
import notificationService from '@services/notificationService';

const ACTIVITY_EVENT_TYPES = ['GOAL_CREATED', 'CREW_CREATED', 'COURSE_DESIGNED'];
import { resolveImageUrl } from '@utils/image';
import GlassView from '@components/common/GlassView';
import GlassHomeView from './GlassHomeView';
import SegmentProgress from '@components/ui/progress/SegmentProgress';
import { useTheme } from '@/context/ThemeContext';

const DONE_ST = ['COMPLETED', 'VERIFIED', 'APPROVED'];

const HC = {
    red: '#E8192C',
    pink: '#E8192C',
    purple: '#2B4FA8',
    text: '#183472',
    sub: '#6B7897',
    faint: '#9AA5BD',
    card: 'rgba(255, 255, 255, 0.24)',
    cardBorder: 'rgba(255, 255, 255, 0.80)',
    glass: 'rgba(255, 255, 255, 0.20)',
};

const SCREEN_W = Dimensions.get('window').width;
const CARD_W = Math.min(SCREEN_W, 420) - 32;
const MINI_W = Math.round(CARD_W * 0.66);

const softShadow = {
    shadowColor: '#13285F',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 4,
};

const TYPE_COLOR: Record<string, { fg: string; bg: string }> = {
    TYPE_A: { fg: '#1E3F94', bg: '#E8EEFB' },
    TYPE_B: { fg: '#E08A1E', bg: '#E8EEFB' },
    TYPE_C: { fg: '#1E3F94', bg: '#E8EEFB' },
    TYPE_D: { fg: '#D33D67', bg: '#FFECEF' },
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

const WDAY = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function topDate() {
    const d = new Date();
    return `${WDAY[d.getDay()]} \u00B7 ${MON[d.getMonth()]} ${d.getDate()}`;
}

function greetingByHour() {
    const h = new Date().getHours();
    if (h < 6) return '늦은 밤이에요';
    if (h < 11) return '좋은 아침이에요';
    if (h < 17) return '좋은 오후예요';
    if (h < 21) return '좋은 저녁이에요';
    return '오늘도 수고했어요';
}

const TABS = ['내 목표', 'AI 분석', '내 활동'];

function DetailTabs({ active, onChange }: { active: number; onChange: (i: number) => void }) {
    return (
        <GlassView style={styles.tabs}>
            {TABS.map((t, i) => {
                const on = i === active;
                return (
                    <TouchableOpacity key={t} style={[styles.tab, on && styles.tabOn]} onPress={() => onChange(i)} activeOpacity={0.8}>
                        <Text style={[styles.tabText, on && styles.tabTextOn]}>{t}</Text>
                    </TouchableOpacity>
                );
            })}
        </GlassView>
    );
}

const BANNER_SLIDES = [
    { icon: 'aiBuddy', title: 'CheckInClub에 오신 걸 환영해요!', desc: '목표를 세우고, 체크인하고, 성장하는 나를 만나보세요.' },
    { icon: 'flag', title: '작은 체크인이 큰 변화를 만들어요', desc: '오늘의 한 걸음이 내일의 성취로 이어져요.' },
    { icon: 'aiBuddy', title: 'AI가 매일 당신을 도와드려요', desc: '조언·명언·분석으로 꾸준한 루틴을 만들어드려요.' },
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
        <GlassView style={[styles.banner, softShadow]}>
            <GlassView style={styles.bannerAvatar}>
                <PixelIcon name={slide.icon} size={30} />
            </GlassView>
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
        </GlassView>
    );
}

function GreetingPanel({ dashboard }: { dashboard: DashboardResponse | null }) {
    const nickname = dashboard?.nickname || dashboard?.username || '레이서';
    const insp = dashboard?.dailyInspiration;
    const quote = insp?.quote ?? '시작이 반이라는 말처럼, 지금의 나를 믿고 한 걸음씩 나아가요.';
    const author = insp?.author ?? '';
    const advice = insp?.aiAdvice ?? '완벽하려고 하지 않아도 괜찮아요. 오늘 할 수 있는 작은 한 걸음이면 충분해요.';

    const miniCards = [
        { icon: 'star', discBg: '#FFECEF', title: '오늘의 명언', body: author ? `${quote}\n— ${author}` : quote },
        { icon: 'timer', discBg: '#E8EEFB', title: '오늘의 미션', body: '오늘 목표 하나를 확인하고 체크인을 시작해보세요.' },
        { icon: 'fire', discBg: '#FFECEF', title: '동기부여 한마디', body: '지금의 노력이 미래의 나를 바꿔요!' },
        { icon: 'bgm', discBg: '#E8EEFB', title: '집중 BGM', body: '집중력을 높이는 플레이리스트' },
    ];

    return (
        <View>
            <SectionHeader no="1" color={HC.red} bg="#FFECEF" title="AI 데일리 리포트" sub="매일 조언 · 명언 · 미션" />
            <GlassView intensity={17} style={[styles.card, softShadow]}>
                <View style={styles.greetRow}>
                    <PixelIcon name="aiBuddy" size={40} />
                    <View style={{ flex: 1, gap: 6 }}>
                        <Text style={styles.reportLabel}>AI 감독관 브리핑</Text>
                        <Text style={styles.reportText}>{advice}</Text>
                    </View>
                </View>
                <GlassView intensity={13} style={styles.adviceBox}>
                    <Text style={styles.adviceLabel}>오늘의 명언</Text>
                    <Text style={styles.adviceText}>{author ? `${quote}\n— ${author}` : quote}</Text>
                </GlassView>
                <Text style={styles.moreText}>더 많은 조언 보기 ›</Text>
            </GlassView>

            <HScroll>
                {miniCards.map((m) => (
                    <View key={m.title} style={[styles.mini, softShadow]}>
                        <View style={styles.miniHead}>
                            <GlassView style={[styles.miniDisc, { backgroundColor: m.discBg }]}><PixelIcon name={m.icon} size={18} /></GlassView>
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
    const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const goals = (dashboard?.activeGoals ?? []).filter((g) => g.targetDate == null || g.targetDate >= today);
    const tasks = dashboard?.todayTasks ?? [];

    const [goalSource, setGoalSource] = useState<'all' | 'personal' | 'crew'>('all');
    const [selCat, setSelCat] = useState('전체');

    const sourced = goalSource === 'all' ? goals
        : goalSource === 'crew' ? goals.filter((g) => g.crewId != null)
            : goals.filter((g) => g.crewId == null);

    const cats = Array.from(new Set(sourced.map((g) => (g.category || '').trim()).filter((c) => !!c)));
    const hasUncat = sourced.some((g) => !g.category);
    const filtered =
        selCat === '전체' ? sourced
            : selCat === '미분류' ? sourced.filter((g) => !g.category)
                : sourced.filter((g) => (g.category || '').trim() === selCat);

    const SOURCE_TABS: { key: 'all' | 'personal' | 'crew'; label: string }[] = [
        { key: 'all', label: '전체' },
        { key: 'personal', label: '개인 목표' },
        { key: 'crew', label: '크루 목표' },
    ];

    const checkinOf = (goalId: number) => {
        const t = tasks.filter((x) => x.goalId === goalId);
        const done = t.filter((x) => x.status === 'COMPLETED').length;
        return { done, total: t.length };
    };

    if (goals.length === 0) {
        return (
            <View>
                <SectionHeader no="2" color="#F39B28" bg="#FFE9D6" title="내 목표" sub="진행 중인 목표 관리" />
                <GlassView style={[styles.card, softShadow, { alignItems: 'center', paddingVertical: 32 }]}>
                    <PixelIcon name="flag" size={40} />
                    <Text style={[styles.greetQuote, { marginTop: 12, textAlign: 'center' }]}>아직 진행 중인 목표가 없어요.{'\n'}첫 레이스를 시작해볼까요?</Text>
                    <TouchableOpacity onPress={onAddGoal} activeOpacity={0.85} style={styles.addBtn}>
                        <Text style={styles.addBtnText}>＋ 새 레이스 추가하기</Text>
                    </TouchableOpacity>
                </GlassView>
                <TouchableOpacity style={styles.archiveBtn} onPress={() => router.push('/goal/GoalArchiveScreen')} activeOpacity={0.85}>
                    <PixelIcon name="trophy" size={14} />
                    <Text style={styles.archiveText}>지난 목표 보기 ›</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View>
            <SectionHeader no="2" color="#F39B28" bg="#FFE9D6" title="내 목표" sub="진행 중인 목표 관리" />

            <GlassView style={styles.srcTabs}>
                {SOURCE_TABS.map((t) => {
                    const on = goalSource === t.key;
                    return (
                        <TouchableOpacity
                            key={t.key}
                            style={[styles.srcTab, on && styles.srcTabOn]}
                            onPress={() => { setGoalSource(t.key); setSelCat('전체'); }}
                            activeOpacity={0.85}
                        >
                            <Text style={[styles.srcTabText, on && styles.srcTabTextOn]}>{t.label}</Text>
                        </TouchableOpacity>
                    );
                })}
            </GlassView>

            {cats.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catBar}>
                    {['전체', ...cats, ...(hasUncat ? ['미분류'] : [])].map((c) => {
                        const on = selCat === c;
                        return (
                            <TouchableOpacity key={c} style={[styles.catFilterChip, on && styles.catFilterChipOn]} onPress={() => setSelCat(c)} activeOpacity={0.85}>
                                <Text style={[styles.catFilterText, on && styles.catFilterTextOn]}>{c}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            )}

            {filtered.length === 0 ? (
                <GlassView style={[styles.card, softShadow, { alignItems: 'center', paddingVertical: 24 }]}>
                    <Text style={styles.miniBody}>이 카테고리에 진행 중인 목표가 없어요.</Text>
                </GlassView>
            ) : (
                filtered.map((g) => (
                    <View key={g.goalId} style={{ marginBottom: 14 }}>
                        <GoalCard goal={g} checkin={checkinOf(g.goalId)} streak={dashboard?.currentStreak ?? 0} large />
                    </View>
                ))
            )}

            <TouchableOpacity onPress={onAddGoal} activeOpacity={0.85}>
                <Text style={styles.addGoalText}>＋ 새 레이스 추가하기</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.archiveBtn} onPress={() => router.push('/goal/GoalArchiveScreen')} activeOpacity={0.85}>
                <PixelIcon name="trophy" size={14} />
                <Text style={styles.archiveText}>지난 목표 보기 ›</Text>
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
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => router.push({ pathname: '/goal/[goalId]/GoalRaceScreen', params: { goalId: String(goal.goalId) } })}
            style={[styles.card, softShadow, !large && styles.miniGoal]}
        >
            <View style={styles.rowBetween}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                    <View style={[styles.badge, { backgroundColor: meta.bg }]}>
                        <Text style={[styles.badgeText, { color: meta.fg }]}>{meta.label}</Text>
                    </View>
                    {goal.category ? (
                        <View style={styles.goalCatBadge}>
                            <PixelIcon name="target" size={9} />
                            <Text style={styles.goalCatBadgeText} numberOfLines={1}>{goal.category}</Text>
                        </View>
                    ) : null}
                </View>
                <Text style={[styles.dday, { color: meta.fg }]}>{dday}</Text>
            </View>

            <View style={styles.raceHead}>
                <Text style={[styles.goalTitle, { flex: 1 }]} numberOfLines={2}>{goal.title}</Text>
                <View style={styles.racePctRow}>
                    <Text style={styles.racePct}>{pct}</Text>
                    <Text style={styles.racePctUnit}>%</Text>
                </View>
            </View>

            <SegmentProgress percent={pct} color={meta.fg} racer style={{ marginTop: 11 }} />

            <Text style={styles.raceMeta}>
                {dday} \u00B7 LAP {checkin.done} / {checkin.total} \u00B7 {streak > 0 ? `${streak}일 연속` : '오늘 미완료'}
            </Text>

            {large && (
                <View style={styles.stat3}>
                    <Stat value={`${streak}일`} label="연속 인증" />
                    <Stat value={`${pct}%`} label="전체 완료율" />
                    <Stat value={`${checkin.done} / ${checkin.total}`} label="체크인" last />
                </View>
            )}
        </TouchableOpacity>
    );
}

const DOW = ['일', '월', '화', '수', '목', '금', '토'];
function ymd(d: Date) {
    const m = `${d.getMonth() + 1}`.padStart(2, '0');
    const day = `${d.getDate()}`.padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
}

type GoalDist = { title: string; count: number; success: number };
type AnalysisStats = {
    dayLabels: string[];
    counts: number[];
    successCounts: number[];
    maxC: number;
    weekTotal: number;
    weekSuccess: number;
    weekRate: number;
    totalAll: number;
    allRate: number;
    score: number;
    bestDay: string;
    prevWeekTotal: number;
    prevWeekRate: number;
    deltaCount: number;
    deltaRate: number;
    goalDist: GoalDist[];
};

function AnalysisPanel({ dashboard }: { dashboard: DashboardResponse | null }) {
    const { isDark } = useTheme();
    const streak = dashboard?.currentStreak ?? 0;
    const [busy, setBusy] = useState(true);
    const [stats, setStats] = useState<AnalysisStats | null>(null);
    const [review, setReview] = useState<{ summary: string; insights: string[]; suggestion: string } | null>(null);
    const [reviewBusy, setReviewBusy] = useState(true);

    useEffect(() => {
        let alive = true;
        (async () => {
            let items: CheckInFeedItem[] = [];
            try {
                const f = await checkInService.getCheckInFeed('ALL');
                items = Array.isArray(f) ? f : [];
            } catch { items = []; }

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const days: string[] = [];
            for (let i = 6; i >= 0; i--) {
                const d = new Date(today);
                d.setDate(today.getDate() - i);
                days.push(ymd(d));
            }
            const dayLabels = days.map((ds) => DOW[new Date(ds).getDay()]);
            const dayItems = days.map((ds) => items.filter((it) => (it.checkinDate || '').slice(0, 10) === ds));
            const counts = dayItems.map((arr) => arr.length);
            const successCounts = dayItems.map((arr) => arr.filter((it) => DONE_ST.includes(it.status)).length);

            const weekTotal = counts.reduce((a, b) => a + b, 0);
            const weekSuccess = successCounts.reduce((a, b) => a + b, 0);
            const activeGoals = dashboard?.activeGoals ?? [];
            const dailyActions = Math.max((dashboard?.todayTasks ?? []).length, activeGoals.length, 1);
            const weekExpected = dailyActions * 7;
            const weekRate = weekExpected ? Math.min(100, Math.round((weekSuccess / weekExpected) * 100)) : 0;
            const totalAll = items.length;
            const allRate = activeGoals.length
                ? Math.round(activeGoals.reduce((s, g) => s + (g.checkInRate ?? 0), 0) / activeGoals.length)
                : 0;
            const score = Math.min(100, Math.round(weekRate * 0.7 + (Math.min(streak, 14) / 14) * 30));
            const maxC = Math.max(1, ...counts);
            let bestIdx = 0;
            counts.forEach((c, i) => { if (c > counts[bestIdx]) bestIdx = i; });
            const bestDay = weekTotal ? `${dayLabels[bestIdx]}요일` : '아직 없음';

            const prevDays: string[] = [];
            for (let i = 13; i >= 7; i--) {
                const d = new Date(today);
                d.setDate(today.getDate() - i);
                prevDays.push(ymd(d));
            }
            const prevItems = items.filter((it) => prevDays.includes((it.checkinDate || '').slice(0, 10)));
            const prevWeekTotal = prevItems.length;
            const prevWeekSuccess = prevItems.filter((it) => DONE_ST.includes(it.status)).length;
            const prevWeekRate = weekExpected ? Math.min(100, Math.round((prevWeekSuccess / weekExpected) * 100)) : 0;
            const deltaCount = weekTotal - prevWeekTotal;
            const deltaRate = weekRate - prevWeekRate;

            const goalMap = new Map<string, GoalDist>();
            for (const it of items) {
                const title = it.goalTitle || '기타';
                const g = goalMap.get(title) ?? { title, count: 0, success: 0 };
                g.count += 1;
                if (DONE_ST.includes(it.status)) g.success += 1;
                goalMap.set(title, g);
            }
            const goalDist = Array.from(goalMap.values()).sort((a, b) => b.count - a.count).slice(0, 5);

            const st: AnalysisStats = {
                dayLabels, counts, successCounts, maxC,
                weekTotal, weekSuccess, weekRate, totalAll, allRate, score, bestDay,
                prevWeekTotal, prevWeekRate, deltaCount, deltaRate, goalDist,
            };
            if (alive) { setStats(st); setBusy(false); }

            const ctx =
                `최근 7일 체크인 ${weekTotal}회(주간 체크인율 ${weekRate}%). ` +
                `현재 연속 ${streak}일. 전체 누적 체크인 ${totalAll}회, 누적 체크인율 ${allRate}%. ` +
                `가장 활발한 요일: ${bestDay}. 종합 점수 ${score}점.`;
            try {
                const r = await actionService.getAssessment(ctx);
                if (alive) setReview(r);
            } catch {
                if (alive) setReview(null);
            } finally {
                if (alive) setReviewBusy(false);
            }
        })();
        return () => { alive = false; };
    }, [dashboard]);

    const grade = (s: number) => (s >= 80 ? 'Great!' : s >= 60 ? 'Good!' : s >= 40 ? 'Keep going' : 'Warm-up');

    const W = MINI_W - 32;
    const padX = 10, topY = 14, botY = 64;
    const stepX = (W - padX * 2) / 6;
    const lineOf = (arr: number[], max: number) =>
        arr.map((c, i) => `${(padX + i * stepX).toFixed(0)},${(botY - (c / max) * (botY - topY)).toFixed(0)}`).join(' ');

    const delColor = (n: number) => (n > 0 ? '#1E3F94' : n < 0 ? '#E0466E' : HC.faint);
    const delStr = (n: number, suf = '') => (n > 0 ? `▲ ${n}${suf}` : n < 0 ? `▼ ${Math.abs(n)}${suf}` : '– 0');
    const maxGoal = Math.max(1, ...(stats?.goalDist ?? []).map((g) => g.count));

    return (
        <View>
            <SectionHeader no="3" color={HC.purple} bg="#E8EEFB" title="AI 분석" sub="활동 리뷰·인사이트" />

            <GlassView style={[styles.card, softShadow, { backgroundColor: 'rgba(255, 255, 255, 0.29)' }]}>
                <View style={styles.rowBetween}>
                    <View>
                        <Text style={[styles.adviceLabel, { color: HC.purple }]}>종합 점수</Text>
                        <Text style={styles.scoreBig}>{busy ? '–' : stats?.score ?? 0}</Text>
                        <Text style={styles.scoreGr}>{busy ? '계산 중...' : grade(stats?.score ?? 0)}</Text>
                    </View>
                    <GlassView style={styles.scoreAvatar}><PixelIcon name="aiBuddy" size={42} /></GlassView>
                </View>
                {reviewBusy ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                        <ActivityIndicator color={HC.purple} size="small" />
                        <Text style={styles.scoreReview}>AI 감독관이 활동을 분석 중...</Text>
                    </View>
                ) : (
                    <Text style={styles.scoreReview}>
                        {review?.summary || (stats?.totalAll ? '데이터를 바탕으로 분석했어요.' : '아직 체크인 데이터가 없어요. 첫 체크인을 시작해보세요!')}
                    </Text>
                )}
            </GlassView>

            {busy ? (
                <GlassView style={[styles.card, softShadow, { alignItems: 'center', paddingVertical: 26 }]}>
                    <ActivityIndicator color={HC.purple} />
                    <Text style={[styles.miniBody, { marginTop: 10 }]}>통계를 계산하는 중...</Text>
                </GlassView>
            ) : (
                <HScroll>
                    <GlassView style={[styles.mini, softShadow]}>
                        <View style={styles.miniHead}>
                            <GlassView style={[styles.miniDisc, { backgroundColor: '#E8EEFB' }]}><PixelIcon name="chart" size={18} /></GlassView>
                            <Text style={styles.miniTitle}>주간 요약</Text>
                        </View>
                        <KV k="체크인 횟수" v={`${stats?.weekTotal ?? 0}회`} />
                        <KV k="주간 체크인율" v={`${stats?.weekRate ?? 0}%`} />
                        <KV k="연속 인증" v={`${streak}일`} />
                        <KV k="누적 체크인율" v={`${stats?.allRate ?? 0}%`} />
                    </GlassView>

                    <GlassView style={[styles.mini, softShadow]}>
                        <View style={styles.miniHead}>
                            <GlassView style={[styles.miniDisc, { backgroundColor: '#E8EEFB' }]}><PixelIcon name="fire" size={18} /></GlassView>
                            <Text style={styles.miniTitle}>전주 대비</Text>
                        </View>
                        <View style={styles.kvRow}>
                            <Text style={styles.kvK}>체크인 횟수</Text>
                            <Text style={[styles.kvV, { color: delColor(stats?.deltaCount ?? 0) }]}>{delStr(stats?.deltaCount ?? 0, '회')}</Text>
                        </View>
                        <View style={styles.kvRow}>
                            <Text style={styles.kvK}>성공률</Text>
                            <Text style={[styles.kvV, { color: delColor(stats?.deltaRate ?? 0) }]}>{delStr(stats?.deltaRate ?? 0, '%p')}</Text>
                        </View>
                        <Text style={[styles.miniBody, { marginTop: 6 }]}>
                            지난주 {stats?.prevWeekTotal ?? 0}회({stats?.prevWeekRate ?? 0}%) → 이번주 {stats?.weekTotal ?? 0}회({stats?.weekRate ?? 0}%)
                        </Text>
                    </GlassView>

                    <GlassView style={[styles.mini, softShadow]}>
                        <View style={styles.miniHead}>
                            <GlassView style={[styles.miniDisc, { backgroundColor: '#E8EEFB' }]}><PixelIcon name="target" size={18} /></GlassView>
                            <Text style={styles.miniTitle}>목표별 분포</Text>
                        </View>
                        {(stats?.goalDist ?? []).length === 0 ? (
                            <Text style={styles.miniBody}>아직 분포 데이터가 없어요.</Text>
                        ) : (
                            (stats?.goalDist ?? []).map((g, i) => {
                                const rate = g.count ? Math.round((g.success / g.count) * 100) : 0;
                                return (
                                    <View key={i} style={{ marginBottom: 9 }}>
                                        <View style={styles.rowBetween}>
                                            <Text style={[styles.actTitle, { flex: 1 }]} numberOfLines={1}>{g.title}</Text>
                                            <Text style={styles.distMeta}>{g.count}회 · {rate}%</Text>
                                        </View>
                                        <View style={styles.distTrack}>
                                            <View style={[styles.distFill, { width: `${Math.round((g.count / maxGoal) * 100)}%` }]} />
                                        </View>
                                    </View>
                                );
                            })
                        )}
                    </GlassView>

                    <GlassView style={[styles.mini, softShadow]}>
                        <View style={styles.miniHead}>
                            <GlassView style={[styles.miniDisc, { backgroundColor: '#FFECEF' }]}><PixelIcon name="chart" size={18} /></GlassView>
                            <Text style={styles.miniTitle}>활동 추이 (7일)</Text>
                        </View>
                        <Svg width={W} height={84} style={{ marginTop: 8 }}>
                            <Polyline points={lineOf(stats?.counts ?? [], stats?.maxC ?? 1)} fill="none" stroke="#E8192C" strokeWidth={2.5} />
                            <Polyline points={lineOf(stats?.successCounts ?? [], stats?.maxC ?? 1)} fill="none" stroke="#2B4FA8" strokeWidth={2.5} />
                            {(stats?.dayLabels ?? []).map((d, i) => (
                                <SvgText key={i} x={padX + i * stepX - 3} y={80} fontSize={9} fill={isDark ? '#9B9182' : '#9AA5BD'}>{d}</SvgText>
                            ))}
                        </Svg>
                        <Text style={[styles.miniBody, { marginTop: 2 }]}>전체(분홍) · 성공(보라)</Text>
                    </GlassView>

                    <GlassView style={[styles.mini, softShadow]}>
                        <View style={styles.miniHead}>
                            <GlassView style={[styles.miniDisc, { backgroundColor: '#E8EEFB' }]}><PixelIcon name="aiBuddy" size={20} /></GlassView>
                            <Text style={styles.miniTitle}>AI 인사이트</Text>
                        </View>
                        {reviewBusy ? (
                            <Text style={styles.miniBody}>분석 중...</Text>
                        ) : (review?.insights?.length ? (
                            review.insights.map((ins, i) => (
                                <View key={i} style={{ flexDirection: 'row', gap: 6, marginBottom: 6 }}>
                                    <Text style={[styles.miniBody, { color: HC.purple }]}>•</Text>
                                    <Text style={[styles.miniBody, { flex: 1 }]}>{ins}</Text>
                                </View>
                            ))
                        ) : (
                            <Text style={styles.miniBody}>{stats?.bestDay !== '아직 없음' ? `${stats?.bestDay}에 가장 활발했어요.` : '데이터가 쌓이면 인사이트가 보여요.'}</Text>
                        ))}
                    </GlassView>

                    <GlassView style={[styles.mini, softShadow]}>
                        <View style={styles.miniHead}>
                            <GlassView style={[styles.miniDisc, { backgroundColor: '#E8EEFB' }]}><PixelIcon name="bulb" size={18} /></GlassView>
                            <Text style={styles.miniTitle}>개선 제안</Text>
                        </View>
                        <Text style={styles.miniBody}>
                            {reviewBusy ? '분석 중...' : (review?.suggestion || '꾸준함이 가장 강력해요. 가장 쉬운 행동부터 매일 이어가봐요.')}
                        </Text>
                    </GlassView>
                </HScroll>
            )}
        </View>
    );
}

function ActivityPanel() {
    const [feed, setFeed] = useState<CheckInFeedItem[]>([]);
    const [events, setEvents] = useState<any[]>([]);
    const [crewActs, setCrewActs] = useState<any[]>([]);
    const [busy, setBusy] = useState(true);

    useEffect(() => {
        let alive = true;
        (async () => {
            setBusy(true);
            try {
                const f = await checkInService.getCheckInFeed('ALL');
                if (alive) setFeed(Array.isArray(f) ? f : []);
            } catch {
                if (alive) setFeed([]);
            }
            try {
                const ns = await notificationService.getNotifications();
                const evs = (Array.isArray(ns) ? ns : []).filter((n: any) => ACTIVITY_EVENT_TYPES.includes(n.type));
                if (alive) setEvents(evs);
            } catch {
                if (alive) setEvents([]);
            }
            try {
                const crews = await crewService.getMyCrews();
                if (crews && crews.length > 0) {
                    const feeds = await Promise.all(
                        crews.slice(0, 5).map((c: any) => crewService.getCrewFeed(c.crewId).catch(() => []))
                    );
                    const merged = feeds.flat().filter(Boolean);
                    merged.sort((a: any, b: any) =>
                        String(b?.checkinTime ?? b?.checkinDate ?? '').localeCompare(String(a?.checkinTime ?? a?.checkinDate ?? ''))
                    );
                    if (alive) setCrewActs(merged.slice(0, 8));
                } else if (alive) {
                    setCrewActs([]);
                }
            } catch {
                if (alive) setCrewActs([]);
            }
            if (alive) setBusy(false);
        })();
        return () => { alive = false; };
    }, []);

    const eventMeta = (type: string) =>
        type === 'CREW_CREATED' ? { icon: 'people', bg: '#E8EEFB' }
            : type === 'COURSE_DESIGNED' ? { icon: 'bolt', bg: '#E8EEFB' }
                : { icon: 'flag', bg: '#E8EEFB' };

    const myRecent = useMemo(() => {
        const checkins = feed.map((it) => ({
            key: `c${it.checkInId}`,
            icon: DONE_ST.includes(it.status) ? 'check' : 'bolt',
            bg: DONE_ST.includes(it.status) ? '#E8EEFB' : '#FFECEF',
            title: it.actionTitle,
            meta: `${it.goalTitle ? `${it.goalTitle} · ` : ''}${fmtDate(it.checkinDate)}`,
            dist: it.distanceEarned > 0 ? it.distanceEarned : 0,
            time: String(it.checkinDate ?? ''),
        }));
        const evs = events.map((n: any) => {
            const m = eventMeta(n.type);
            return {
                key: `n${n.id}`,
                icon: m.icon,
                bg: m.bg,
                title: n.title,
                meta: n.body ?? '',
                dist: 0,
                time: String(n.createdAt ?? ''),
            };
        });
        return [...checkins, ...evs]
            .sort((a, b) => b.time.localeCompare(a.time))
            .slice(0, 6);
    }, [feed, events]);

    return (
        <View>
            <SectionHeader no="4" color="#1E3F94" bg="#E8EEFB" title="내 활동" sub="활동 내역 · 크루 소식 · 카드뉴스" />

            {busy ? (
                <GlassView style={[styles.card, softShadow, { alignItems: 'center', paddingVertical: 30 }]}>
                    <ActivityIndicator color={HC.red} />
                    <Text style={[styles.miniBody, { marginTop: 10 }]}>활동을 불러오는 중...</Text>
                </GlassView>
            ) : (
                <>
                    <GlassView style={[styles.card, softShadow]}>
                        <Text style={styles.actBlockTitle}>내 활동 내역</Text>
                        {myRecent.length === 0 ? (
                            <Text style={[styles.miniBody, { marginTop: 4 }]}>아직 활동 내역이 없어요. 첫 체크인을 시작해보세요!</Text>
                        ) : (
                            myRecent.map((it, i) => (
                                <View key={it.key} style={[styles.actRow, i < myRecent.length - 1 && styles.actRowBorder]}>
                                    <View style={[styles.actDot, { backgroundColor: it.bg }]}>
                                        <PixelIcon name={it.icon as any} size={12} />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.actTitle} numberOfLines={1}>{it.title}</Text>
                                        <Text style={styles.actMeta} numberOfLines={1}>{it.meta}</Text>
                                    </View>
                                    {it.dist > 0 && <Text style={styles.actDist}>+{it.dist}m</Text>}
                                </View>
                            ))
                        )}
                    </GlassView>

                    <Text style={styles.actGroupLabel}>크루 최근 활동</Text>
                    {crewActs.length === 0 ? (
                        <GlassView style={[styles.card, softShadow, { alignItems: 'center', paddingVertical: 24 }]}>
                            <PixelIcon name="people" size={30} />
                            <Text style={[styles.miniBody, { textAlign: 'center', marginTop: 8 }]}>크루 활동 소식이 아직 없어요</Text>
                        </GlassView>
                    ) : (
                        <HScroll>
                            {crewActs.map((c, i) => {
                                const done = DONE_ST.includes(c.status);
                                return (
                                    <View key={i} style={[styles.crewActCard, softShadow]}>
                                        <View style={styles.crewActHead}>
                                            <View style={styles.crewActAvatar}><PixelIcon name="profile" size={15} /></View>
                                            <Text style={styles.crewActName} numberOfLines={1}>{c.nickname || c.username || '멤버'}</Text>
                                            <View style={[styles.crewActStatus, { backgroundColor: done ? '#E8EEFB' : '#FFECEF' }]}>
                                                <PixelIcon name={done ? 'check' : 'bolt'} size={10} />
                                            </View>
                                        </View>
                                        <Text style={styles.crewActAction} numberOfLines={2}>{c.actionTitle || c.note || '체크인 완료'}</Text>
                                        <Text style={styles.crewActDate}>{fmtDate(c.checkinDate || c.createdAt)}</Text>
                                    </View>
                                );
                            })}
                        </HScroll>
                    )}

                    <Text style={styles.actGroupLabel}>전체 체크인 · 카드뉴스</Text>
                    {feed.length === 0 ? (
                        <GlassView style={[styles.card, softShadow, { alignItems: 'center', paddingVertical: 24 }]}>
                            <PixelIcon name="chart" size={30} />
                            <Text style={[styles.miniBody, { textAlign: 'center', marginTop: 8 }]}>표시할 게시물이 없어요</Text>
                        </GlassView>
                    ) : (
                        feed.map((it) => {
                            const img = resolveImageUrl(it.proofImageUrl);
                            const done = DONE_ST.includes(it.status);
                            return (
                                <View key={it.checkInId} style={[styles.newsCard, softShadow]}>
                                    {img ? <Image source={{ uri: img }} style={styles.newsImg} resizeMode="cover" /> : null}
                                    <View style={styles.newsBody}>
                                        <View style={styles.rowBetween}>
                                            <View style={[styles.newsBadge, { backgroundColor: done ? '#E8EEFB' : '#FFECEF' }]}>
                                                <Text style={[styles.newsBadgeText, { color: done ? '#1E3F94' : '#E8192C' }]}>{done ? '완료' : '미완'}</Text>
                                            </View>
                                            <Text style={styles.newsDate}>{fmtDate(it.checkinDate)}</Text>
                                        </View>
                                        <Text style={styles.newsTitle} numberOfLines={1}>{it.actionTitle}</Text>
                                        {it.goalTitle ? <Text style={styles.newsGoal} numberOfLines={1}>{it.goalTitle}</Text> : null}
                                        {it.note ? <Text style={styles.newsNote} numberOfLines={3}>{it.note}</Text> : null}
                                        {it.aiFeedback ? (
                                            <GlassView style={styles.newsAi}>
                                                <PixelIcon name="aiBuddy" size={18} />
                                                <Text style={styles.newsAiText} numberOfLines={3}>{it.aiFeedback}</Text>
                                            </GlassView>
                                        ) : null}
                                        {it.distanceEarned > 0 ? <Text style={styles.newsDist}>+{it.distanceEarned}m 획득</Text> : null}
                                    </View>
                                </View>
                            );
                        })
                    )}
                </>
            )}
        </View>
    );
}

function SectionHeader({ no, color, bg, title, sub }: { no: string; color: string; bg: string; title: string; sub: string }) {
    return (
        <View style={styles.sectionHead}>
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
    const { isDark, toggleTheme } = useTheme();
    const quickTint = isDark ? '#C4BAAA' : '#3D4A68';

    return (
        <View style={{ flex: 1 }}>
            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scroll}
                    refreshControl={<RefreshControl refreshing={!!loading} onRefresh={loadDashboard} tintColor={HC.red} />}
                >
                    <View style={styles.quickRow}>
                        <View style={styles.brand}>
                            <PixelIcon name="flag" size={22} tint={HC.red} />
                            <Text style={styles.brandText}>
                                <Text style={{ color: HC.red }}>CheckIn</Text>Club
                            </Text>
                        </View>
                        <TouchableOpacity
                            style={styles.quickBtn}
                            activeOpacity={0.75}
                            onPress={toggleTheme}
                        >
                            <PixelIcon name={isDark ? 'sun' : 'moon'} size={16} tint={quickTint} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickBtn}
                            activeOpacity={0.75}
                            onPress={() => router.push('/checkin/CheckInHistoryScreen' as any)}
                        >
                            <PixelIcon name="chart" size={16} tint={quickTint} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickBtn}
                            activeOpacity={0.75}
                            onPress={() => router.push('/checkin/CheckInCalendarScreen')}
                        >
                            <PixelIcon name="cal" size={16} tint={quickTint} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.quickBtn}
                            activeOpacity={0.75}
                            onPress={() => router.push('/notification/NotificationScreen' as any)}
                        >
                            <PixelIcon name="bell" size={16} tint={quickTint} />
                            <View style={styles.bellDot} />
                        </TouchableOpacity>
                    </View>

                    <GlassHomeView dashboard={dashboard} />

                    <View style={styles.reportGap} />
                    <GreetingPanel dashboard={dashboard} />

                    <View style={styles.moreDivider} />

                    <DetailTabs active={tab} onChange={setTab} />
                    <OnboardingBanner />

                    {tab === 0 && <GoalsPanel dashboard={dashboard} onAddGoal={moveToCreateGoal} />}
                    {tab === 1 && <AnalysisPanel dashboard={dashboard} />}
                    {tab === 2 && <ActivityPanel />}
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    scroll: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 150 },
    quickRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14, paddingHorizontal: 4 },
    brand: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9 },
    brandText: { fontSize: 24, fontFamily: 'Mona', color: '#183472', letterSpacing: -0.6 },
    quickBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.24)', borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.74)', alignItems: 'center', justifyContent: 'center' },
    moreDivider: { height: 1, backgroundColor: 'rgba(120, 104, 78, 0.14)', marginTop: 30, marginBottom: 20, marginHorizontal: 6 },
    reportGap: { height: 22 },
    reportLabel: { fontSize: 12, fontFamily: 'Mona', color: '#E8192C', letterSpacing: 0.72 },
    reportText: { fontSize: 12, fontFamily: 'Mona', color: '#183472', lineHeight: 18 },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
    logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    logoFlag: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.24)', alignItems: 'center', justifyContent: 'center' },
    logoText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona', color: HC.text, letterSpacing: 0 },
    bell: { width: 38, height: 38, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.24)', alignItems: 'center', justifyContent: 'center' },
    bellDot: { position: 'absolute', top: 9, right: 10, width: 8, height: 8, borderRadius: 6, backgroundColor: HC.red, borderWidth: 1.5, borderColor: '#fff' },

    tabs: { flexDirection: 'row', gap: 4, backgroundColor: 'rgba(255,255,255,0.24)', borderRadius: 20, padding: 5, marginBottom: 14 },
    tab: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 18 },
    tabOn: { backgroundColor: '#fff' },
    tabText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona', color: HC.faint },
    tabTextOn: { color: HC.red },

    actBlockTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginBottom: 12 },
    actRow: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 9 },
    actRowBorder: { borderBottomWidth: 1.5, borderBottomColor: '#EFF3FB' },
    actDot: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    actTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text },
    actMeta: { fontSize: 12, fontFamily: 'Mona', color: HC.faint, marginTop: 1 },
    actDist: { fontSize: 12, fontFamily: 'Mona', color: HC.red },
    actGroupLabel: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginTop: 18, marginBottom: 10, marginLeft: 2 },

    crewActCard: { width: MINI_W, backgroundColor: 'rgba(255,255,255,0.24)', borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 20, padding: 14 },
    crewActHead: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 9 },
    crewActAvatar: { width: 26, height: 26, borderRadius: 8, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center' },
    crewActName: { flex: 1, fontSize: 12.5, fontFamily: 'Mona', color: HC.text },
    crewActStatus: { width: 22, height: 22, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    crewActAction: { fontSize: 12.5, fontFamily: 'Mona', color: '#183472', lineHeight: 18, minHeight: 36 },
    crewActDate: { fontSize: 12.5, fontFamily: 'Mona', color: HC.faint, marginTop: 8 },

    newsCard: { backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 22, overflow: 'hidden', marginBottom: 12 },
    newsImg: { width: '100%', height: 180 },
    newsBody: { padding: 16 },
    newsBadge: { borderRadius: 8, paddingHorizontal: 9, paddingVertical: 3 },
    newsBadgeText: { fontSize: 12.5, fontFamily: 'Mona' },
    newsDate: { fontSize: 12, fontFamily: 'Mona', color: HC.faint },
    newsTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginTop: 10 },
    newsGoal: { fontSize: 12.5, fontFamily: 'Mona', color: HC.faint, marginTop: 2 },
    newsNote: { fontSize: 12, fontFamily: 'Mona', color: '#6B7897', lineHeight: 18, marginTop: 8 },
    newsAi: { flexDirection: 'row', gap: 7, backgroundColor: 'rgba(255, 255, 255, 0.24)', borderRadius: 18, padding: 11, marginTop: 10 },
    newsAiText: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: '#6B7897', lineHeight: 18 },
    newsDist: { fontSize: 12, fontFamily: 'Mona', color: HC.red, marginTop: 10 },

    banner: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255, 255, 255, 0.24)', borderRadius: 22, borderWidth: 1.5, borderColor: HC.cardBorder, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 18, minHeight: 84 },
    bannerAvatar: { width: 48, height: 48, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.24)', alignItems: 'center', justifyContent: 'center' },
    bannerTitle: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona', color: HC.text },
    bannerDesc: { fontSize: 12, color: '#6B7897', marginTop: 3, lineHeight: 18 },
    bannerDots: { position: 'absolute', bottom: 8, left: 16, flexDirection: 'row', gap: 5 },
    dot: { width: 6, height: 6, borderRadius: 6, backgroundColor: 'rgba(150,110,160,0.3)' },
    dotOn: { width: 14, backgroundColor: HC.red },
    bannerPause: { position: 'absolute', bottom: 8, right: 10, width: 22, height: 22, borderRadius: 18, backgroundColor: 'rgba(255, 255, 255, 0.24)', alignItems: 'center', justifyContent: 'center' },

    card: { backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 26, padding: 18 },
    miniGoal: { padding: 16, borderRadius: 22 },

    sectionHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 6, marginBottom: 10 },
    sectionNo: { width: 22, height: 22, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    sectionNoText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    sectionTitle: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona', color: '#6B7897', letterSpacing: 1.2 },
    sectionSub: { fontSize: 12, color: '#9AA5BD', fontWeight: '400', fontFamily: 'Mona', letterSpacing: 1.2 },

    greetRow: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
    topMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4, marginBottom: 14 },
    topMetaDate: { fontSize: 12, fontFamily: 'Mona', color: '#6B7897', letterSpacing: 0.7 },
    topMetaLv: { fontSize: 12, fontFamily: 'Mona', color: '#FBF6EA', backgroundColor: '#183472', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 7, letterSpacing: 0.7 },
    greetAvatar: { width: 62, height: 62, borderRadius: 26, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center' },
    greetTitle: { fontSize: 24, fontWeight: '400', fontFamily: 'Mona', color: HC.text, lineHeight: 32, letterSpacing: -0.6 },
    greetQuote: { fontSize: 12, color: HC.sub, lineHeight: 18, marginTop: 6 },
    vehicleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, backgroundColor: '#E8EEFB', borderRadius: 18, paddingHorizontal: 12, paddingVertical: 9 },
    vehicleDisc: { width: 30, height: 30, borderRadius: 8, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
    vehicleName: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: '#C77E1A' },
    lvBadge: { backgroundColor: '#E8192C', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 },
    lvText: { fontSize: 12, fontFamily: 'Mona', color: '#fff' },
    adviceBox: { marginTop: 14, backgroundColor: 'rgba(255, 255, 255, 0.24)', borderRadius: 20, padding: 14, borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.74)' },
    adviceLabel: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona', color: '#D33D67' },
    adviceText: { fontSize: 12, color: '#6B7897', lineHeight: 18, marginTop: 5 },
    moreText: { marginTop: 12, textAlign: 'center', fontSize: 12, fontWeight: '400', fontFamily: 'Mona', color: HC.faint },

    mini: { width: MINI_W, backgroundColor: 'rgba(255,255,255,0.24)', borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 22, padding: 16 },
    miniHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    miniDisc: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    miniTitle: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona', color: HC.text },
    miniBody: { fontSize: 12, color: HC.sub, lineHeight: 18, marginTop: 8 },

    rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    badge: { borderRadius: 999, paddingHorizontal: 11, paddingVertical: 4, alignSelf: 'flex-start' },
    badgeText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    dday: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    goalTitle: { fontSize: 24, fontWeight: '400', fontFamily: 'Mona', color: HC.text, marginTop: 12, marginBottom: 5, letterSpacing: -0.3 },
    goalDate: { fontSize: 12, color: HC.faint },
    prgRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 12 },
    prgLabel: { fontSize: 12, color: HC.sub, fontWeight: '400', fontFamily: 'Mona' },
    prgPct: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    road: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
    raceHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
    racePctRow: { flexDirection: 'row', alignItems: 'baseline', gap: 1 },
    racePct: { fontSize: 24, fontFamily: 'Mona', color: '#183472', letterSpacing: -1 },
    racePctUnit: { fontSize: 12, fontFamily: 'Mona', color: '#9AA5BD' },
    raceMeta: { fontSize: 12, fontFamily: 'Mona', color: '#6B7897', letterSpacing: 0.6, marginTop: 11 },
    roadTrack: { flex: 1, height: 4, borderRadius: 6, backgroundColor: '#E8EEFB', overflow: 'hidden' },
    roadFill: { height: 4, borderRadius: 6 },
    stat3: { flexDirection: 'row', marginTop: 14, borderTopWidth: 1.5, borderTopColor: '#EFF3FB', paddingTop: 12 },
    statItem: { flex: 1, alignItems: 'center' },
    statDivider: { borderRightWidth: 1.5, borderRightColor: '#EFF3FB' },
    statValue: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona', color: HC.text },
    statLabel: { fontSize: 12, color: HC.faint, marginTop: 2 },

    pager: { alignItems: 'center', marginTop: 8 },
    pagerText: { fontSize: 12, color: HC.faint, fontWeight: '400', fontFamily: 'Mona' },
    addGoalText: { marginTop: 10, textAlign: 'center', fontSize: 12, fontWeight: '400', fontFamily: 'Mona', color: HC.red },
    archiveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 14, backgroundColor: 'rgba(255, 255, 255, 0.24)', borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 18, paddingVertical: 12 },
    archiveText: { fontSize: 12, fontFamily: 'Mona', color: HC.sub },
    addBtn: { marginTop: 16, backgroundColor: '#fff', borderRadius: 18, paddingHorizontal: 18, paddingVertical: 11, borderWidth: 1.5, borderColor: '#C7D5F1' },
    addBtnText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona', color: HC.red },

    scoreBig: { fontSize: 36, fontWeight: '400', fontFamily: 'Mona', color: HC.purple, marginTop: 2 },
    scoreGr: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona', color: HC.purple, marginTop: 4 },
    scoreReview: { fontSize: 12, color: '#6B7897', lineHeight: 18, marginTop: 8 },
    scoreAvatar: { width: 64, height: 64, borderRadius: 20, backgroundColor: 'rgba(255, 255, 255, 0.24)', alignItems: 'center', justifyContent: 'center' },

    kvRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 6 },
    kvK: { fontSize: 12, color: HC.sub, fontWeight: '400', fontFamily: 'Mona' },
    kvV: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona', color: HC.text },
    kvUp: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona', color: '#1E3F94' },
    srcTabs: { flexDirection: 'row', gap: 6, backgroundColor: 'rgba(255,255,255,0.24)', borderRadius: 18, padding: 5, marginBottom: 12 },
    srcTab: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 8 },
    srcTabOn: { backgroundColor: '#fff' },
    srcTabText: { fontSize: 12, fontFamily: 'Mona', color: HC.faint },
    srcTabTextOn: { color: HC.red },
    catBar: { gap: 8, paddingBottom: 12, paddingRight: 8 },
    catFilterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: 'rgba(255, 255, 255, 0.24)', borderWidth: 1.5, borderColor: HC.cardBorder },
    catFilterChipOn: { backgroundColor: '#FFECEF', borderColor: '#C7D5F1' },
    catFilterText: { fontSize: 12.5, fontFamily: 'Mona', color: HC.sub },
    catFilterTextOn: { color: HC.red, fontFamily: 'Mona' },
    goalCatBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#EFF3FB', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, maxWidth: 130 },
    goalCatBadgeText: { fontSize: 12.5, fontFamily: 'Mona', color: HC.purple },
    distMeta: { fontSize: 12, fontFamily: 'Mona', color: HC.purple, marginLeft: 6 },
    distTrack: { height: 7, borderRadius: 999, backgroundColor: '#EFF3FB', overflow: 'hidden', marginTop: 5 },
    distFill: { height: '100%', borderRadius: 999, backgroundColor: '#2B4FA8' },
});
