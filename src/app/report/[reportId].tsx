import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, {
    FadeIn,
    FadeInDown,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withSpring,
    withTiming,
    ZoomIn,
} from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useReportDetail } from '@hooks/report/useReportDetail';
import { ProfileSource, ReportContent, ReportInsight, ReportProfile } from '@/types/report';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Aura from '@components/v4/Aura';
import Button from '@components/v4/Button';
import IconButton from '@components/v4/IconButton';
import MorphText from '@components/v4/MorphText';
import Press, { haptic } from '@components/v4/Press';
import Progress from '@components/v4/Progress';
import Reveal, { useReveal } from '@components/v4/Reveal';
import Supervisor from '@components/supervisor/Supervisor';
import CalendarPlanView from '@components/ui/report/CalendarPlanView';
import SupervisorSays from '@components/supervisor/SupervisorSays';
import type { Mood } from '@components/supervisor/config';
import { useSupervisor } from '@/context/SupervisorContext';
import { storage } from '@utils/storage';
import { Ease, R4, Spring, T, V4 } from '@/constants/v4';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const rise = (i: number) => FadeInDown.delay(80 + Math.min(i, 10) * 70).springify().damping(18).stiffness(170);

const RESULT_LABEL = { COMPLETED: '완주 성공', PARTIAL: '부분 달성', FAILED: '미완주' } as const;

/** 감독관 표정은 결과를 따라간다 — 기록이 부족하면 졸고, 잘 달렸으면 환호한다 */
function moodOf(c: ReportContent): Mood {
    if (!c.enoughData) return 'sleepy';
    if (c.stats.completionRate >= 80) return 'cheer';
    if (c.stats.completionRate >= 50) return 'happy';
    return 'idle';
}

/** 이름 끝 글자에 받침이 있으면 '이', 없으면 '가' */
function subj(name: string) {
    const code = name.charCodeAt(name.length - 1) - 0xac00;
    return code >= 0 && code <= 11171 && code % 28 !== 0 ? '이' : '가';
}

function fmt(s: string) {
    return s.slice(0, 10).replace(/-/g, '.');
}

/** 장 머리 — 아이콘 원 하나와 큰 제목. 장이 나타날 때 아이콘이 한 번 튀어 오른다 */
function Chapter({ no, title, sub, icon }: { no: number; title: string; sub?: string; icon: IconName }) {
    const p = useReveal();
    const pop = useAnimatedStyle(() => {
        const v = p ? p.value : 1;
        return { transform: [{ scale: 0.4 + v * 0.6 }, { rotate: `${(1 - v) * -40}deg` }] };
    });
    return (
        <View style={styles.chapter}>
            <Animated.View style={[styles.chapterIcon, pop]}>
                <Ionicons name={icon} size={20} color={V4.red} />
            </Animated.View>
            <View style={styles.flex}>
                <Text style={styles.chapterNo}>CHAPTER {String(no).padStart(2, '0')}</Text>
                <Text style={styles.chapterTitle}>{title}</Text>
                {!!sub && <Text style={styles.chapterSub}>{sub}</Text>}
            </View>
        </View>
    );
}

function Tile({ label, value, unit, icon, hot }: {
    label: string;
    value: string | number;
    unit?: string;
    icon: IconName;
    hot?: boolean;
}) {
    return (
        <View style={styles.tile}>
            <View style={styles.tileHead}>
                <Ionicons name={icon} size={15} color={hot ? V4.red : V4.ink3} />
                <Text style={styles.tileLabel}>{label}</Text>
            </View>
            <View style={styles.tileRow}>
                <MorphText value={value} style={[styles.tileValue, hot && { color: V4.red }]} />
                {!!unit && <Text style={styles.tileUnit}>{unit}</Text>}
            </View>
        </View>
    );
}

/** 강점 · 약점 한 줄. 근거 숫자는 항상 같이 — AI 문장이 근거 없이 떠다니지 않게 */
function InsightList({ items, tone, empty, icon: iconOverride }: {
    items: ReportInsight[];
    tone: 'good' | 'bad';
    empty: string;
    icon?: IconName;
}) {
    if (items.length === 0) {
        return (
            <Card padding={18}>
                <Text style={styles.muted}>{empty}</Text>
            </Card>
        );
    }
    const good = tone === 'good';
    const icon: IconName = iconOverride ?? (good ? 'trending-up' : 'alert-circle');
    return (
        <Card padding={0}>
            {items.map((it, i) => (
                <View key={i} style={[styles.insight, i > 0 && styles.divider]}>
                    <View style={[styles.insightIcon, good && styles.insightIconGood]}>
                        <Ionicons name={icon} size={18} color={good ? V4.red : V4.ink2} />
                    </View>
                    <View style={styles.flex}>
                        <Text style={styles.insightTitle}>{it.title}</Text>
                        <Text style={styles.insightDetail}>{it.detail}</Text>
                        <View style={[styles.evidence, good && styles.evidenceGood]}>
                            <Ionicons name="stats-chart" size={11} color={good ? V4.red : V4.ink2} />
                            <Text style={[styles.evidenceText, good && { color: V4.red }]}>{it.evidence}</Text>
                        </View>
                    </View>
                </View>
            ))}
        </Card>
    );
}

const SOURCE_ICON: Record<ProfileSource, IconName> = {
    '설문': 'chatbox-ellipses-outline',
    '캘린더': 'calendar-outline',
    '체크인 기록': 'checkmark-done-outline',
};

const TRAIT_ICON: Record<string, IconName> = {
    '생활': 'person-outline',
    '하루 여유': 'hourglass-outline',
    '힘든 시간': 'battery-dead-outline',
    '동기': 'flame-outline',
    '지난 도전': 'refresh-outline',
    '실제로 움직이는 때': 'walk-outline',
    '빡빡한 날': 'warning-outline',
    '이번 주 일정 밀도': 'layers-outline',
    '캘린더': 'calendar-outline',
};

function SourceTag({ source }: { source: ProfileSource }) {
    return (
        <View style={styles.source}>
            <Ionicons name={SOURCE_ICON[source] ?? 'ellipse-outline'} size={10} color={V4.ink3} />
            <Text style={styles.sourceText}>{source}</Text>
        </View>
    );
}

/** 나라는 사람 — 말한 것(설문) · 비어 있는 것(캘린더) · 실제로 한 것(체크인)을 한 장에 */
function ProfileCard({ p }: { p: ReportProfile }) {
    return (
        <>
            <Card padding={18}>
                <View style={styles.quoteRow}>
                    <Ionicons name="person-circle" size={22} color={V4.red} />
                    <Text style={styles.profileSummary}>{p.summary}</Text>
                </View>
                {p.traits.length > 0 && (
                    <View style={styles.traitGrid}>
                        {p.traits.map((t, i) => (
                            <Animated.View key={t.label} entering={FadeIn.delay(150 + i * 60)} style={styles.traitCell}>
                                <View style={styles.tileHead}>
                                    <Ionicons name={TRAIT_ICON[t.label] ?? 'ellipse-outline'} size={14} color={V4.ink3} />
                                    <Text style={styles.traitLabel}>{t.label}</Text>
                                </View>
                                <Text style={styles.traitValue} numberOfLines={2}>{t.value}</Text>
                                <SourceTag source={t.source} />
                            </Animated.View>
                        ))}
                    </View>
                )}
            </Card>

            <Card padding={0}>
                <View style={styles.cardHeadRow}>
                    <Ionicons name="cafe-outline" size={18} color={V4.red} />
                    <Text style={styles.cardHead}>여유 있는 시간</Text>
                </View>
                {p.freeWindows.length === 0 ? (
                    <Text style={[styles.muted, styles.cardPad]}>
                        {p.calendarConnected
                            ? '체크인이 더 쌓이면 실제로 움직이는 시간을 찾아 드릴게요'
                            : '체크인이 더 쌓이면 찾아 드릴게요. 구글 캘린더를 연결하면 비어 있는 시간까지 함께 봐요'}
                    </Text>
                ) : (
                    p.freeWindows.map((w, i) => (
                        <View key={`${w.day}-${w.time}-${i}`} style={[styles.window, i > 0 && styles.divider]}>
                            <View style={[styles.windowDay, i === 0 && styles.windowDayOn]}>
                                <Text style={[styles.windowDayText, i === 0 && { color: V4.onRed }]}>{w.day}</Text>
                            </View>
                            <View style={styles.flex}>
                                <Text style={styles.windowTime}>{w.time}</Text>
                                <Text style={styles.windowNote}>{w.note}</Text>
                            </View>
                            <SourceTag source={w.source} />
                        </View>
                    ))
                )}
                {p.busyPercent != null && (
                    <View style={[styles.busy, styles.divider]}>
                        <Text style={styles.busyLabel}>이번 주 일정 밀도</Text>
                        <Progress percent={p.busyPercent} height={6} style={styles.flex} />
                        <Text style={styles.busyValue}>{p.busyPercent}%</Text>
                    </View>
                )}
            </Card>

            {p.tendencies.length > 0 && (
                <>
                    <View style={styles.subHeadRow}>
                        <Ionicons name="git-compare" size={16} color={V4.ink2} />
                        <Text style={styles.subHead}>이런 경향이 있어요</Text>
                    </View>
                    <InsightList items={p.tendencies} tone="bad" empty="" icon="git-compare-outline" />
                </>
            )}
        </>
    );
}

/** 세로 막대 — 장이 나타날 때 바닥에서 자라 오른다. 칸마다 조금씩 늦게 */
function GrowBar({ percent, index, on }: { percent: number; index: number; on: boolean }) {
    const p = useReveal();
    const grow = useSharedValue(0);
    useEffect(() => {
        grow.value = withDelay(120 + index * 70, withSpring(1, Spring.bouncy));
    }, [grow, index]);
    const anim = useAnimatedStyle(() => {
        const shown = p ? Math.min(p.value, 1) : 1;
        return { height: `${Math.max(0, percent * grow.value * shown)}%` };
    });
    return <Animated.View style={[styles.dayFill, on && { backgroundColor: V4.red }, anim]} />;
}

/** 가로 막대 — 왼쪽에서 밀려 나온다 */
function SlideBar({ percent, index, on }: { percent: number; index: number; on: boolean }) {
    const p = useReveal();
    const w = useSharedValue(0);
    useEffect(() => {
        w.value = withDelay(200 + index * 80, withTiming(1, { duration: 700, easing: Ease.out }));
    }, [w, index]);
    const anim = useAnimatedStyle(() => {
        const shown = p ? Math.min(p.value, 1) : 1;
        return { width: `${percent * w.value * shown}%` };
    });
    return <Animated.View style={[styles.bandFill, on && { backgroundColor: V4.red }, anim]} />;
}

/** 요일 막대 · 시간대 막대. 가장 높은 칸만 빨강 */
function Rhythm({ c }: { c: ReportContent }) {
    const days = c.dayRates;
    // 할 일 1개짜리 요일은 빨강으로 띄우지 않는다 — 본문과 같은 기준(2개 이상)
    const bestDay = Math.max(...days.filter((d) => d.total >= 2).map((d) => d.rate), -1);
    const bandMax = Math.max(...c.timeBands.map((b) => b.count), 0);
    const BAND_ICON: Record<string, IconName> = {
        dawn: 'partly-sunny-outline',
        morning: 'sunny-outline',
        afternoon: 'cafe-outline',
        evening: 'moon-outline',
        night: 'cloudy-night-outline',
    };

    return (
        <Card padding={18}>
            <View style={styles.cardHeadRowTight}>
                <Ionicons name="calendar-number-outline" size={16} color={V4.ink2} />
                <Text style={styles.cardLabelB}>요일별 달성률</Text>
            </View>
            <View style={styles.dayBars}>
                {days.map((d, i) => {
                    const on = d.total >= 2 && d.rate === bestDay;
                    return (
                        <View key={d.day} style={styles.dayCol}>
                            <Text style={[styles.dayPct, on && { color: V4.red }, d.total === 0 && { color: V4.ink4 }]}>
                                {d.total === 0 ? '–' : d.rate}
                            </Text>
                            <View style={styles.dayTrack}>
                                {d.total > 0 && <GrowBar percent={Math.max(6, d.rate)} index={i} on={on} />}
                            </View>
                            <Text style={[styles.dayName, on && { color: V4.red }]}>{d.day}</Text>
                        </View>
                    );
                })}
            </View>

            <View style={[styles.cardHeadRowTight, { marginTop: 24 }]}>
                <Ionicons name="time-outline" size={16} color={V4.ink2} />
                <Text style={styles.cardLabelB}>움직인 시간대</Text>
            </View>
            {bandMax === 0 ? (
                <Text style={[styles.muted, { marginTop: 8 }]}>아직 체크인 시각 기록이 없어요</Text>
            ) : (
                c.timeBands.map((b, i) => {
                    const on = b.count === bandMax;
                    return (
                        <View key={b.key} style={styles.bandRow}>
                            <Ionicons name={BAND_ICON[b.key] ?? 'time-outline'} size={16} color={on ? V4.red : V4.ink3} />
                            <Text style={[styles.bandLabel, on && { color: V4.ink }]}>{b.label}</Text>
                            <View style={styles.bandTrack}>
                                {b.count > 0 && <SlideBar percent={Math.max(4, (b.count / bandMax) * 100)} index={i} on={on} />}
                            </View>
                            <Text style={[styles.bandCount, on && { color: V4.red }]}>{b.count}</Text>
                        </View>
                    );
                })
            )}
        </Card>
    );
}

/** 미션 하나 — 누르면 체크가 튀어 오르며 줄이 그어진다. 리포트마다 따로 기억한다 */
function Mission({ text, index, done, onToggle }: { text: string; index: number; done: boolean; onToggle: () => void }) {
    const s = useSharedValue(done ? 1 : 0);
    useEffect(() => {
        s.value = withSpring(done ? 1 : 0, Spring.bouncy);
    }, [done, s]);
    const check = useAnimatedStyle(() => ({ transform: [{ scale: 0.6 + s.value * 0.4 }], opacity: 0.25 + s.value * 0.75 }));
    return (
        <Press scale={0.97} haptic="none" onPress={onToggle} style={[styles.mission, index > 0 && styles.divider]}>
            <View style={[styles.checkBox, done && styles.checkBoxOn]}>
                <Animated.View style={check}>
                    <Ionicons name="checkmark" size={16} color={done ? V4.onRed : V4.ink4} />
                </Animated.View>
            </View>
            <Text style={[styles.missionText, done && styles.missionDone]}>{text}</Text>
            <Ionicons name="flag" size={14} color={done ? V4.red : V4.ink4} />
        </Press>
    );
}

function Missions({ reportId, missions }: { reportId: number; missions: string[] }) {
    const key = `report.missions.${reportId}`;
    const [done, setDone] = useState<boolean[]>(missions.map(() => false));

    useEffect(() => {
        storage.getItem(key).then((v) => {
            if (!v) return;
            try {
                const saved = JSON.parse(v) as boolean[];
                setDone(missions.map((_, i) => !!saved[i]));
            } catch {
                // 망가진 값이면 처음부터
            }
        });
    }, [key, missions]);

    const toggle = (i: number) => {
        const next = done.map((d, j) => (j === i ? !d : d));
        haptic(next[i] ? (next.every(Boolean) ? 'success' : 'medium') : 'select');
        setDone(next);
        storage.setItem(key, JSON.stringify(next)).catch(() => {});
    };

    const count = done.filter(Boolean).length;

    return (
        <Card padding={0}>
            <View style={styles.missionHead}>
                <Text style={styles.missionHeadText}>달성 {count} / {missions.length}</Text>
                <Progress percent={missions.length ? (count / missions.length) * 100 : 0} height={6} style={styles.flex} />
            </View>
            {missions.map((m, i) => (
                <Mission key={i} text={m} index={i} done={done[i]} onToggle={() => toggle(i)} />
            ))}
        </Card>
    );
}

/** 표지의 감독관은 둥실 떠 있다 */
function Floating({ children }: { children: React.ReactNode }) {
    const y = useSharedValue(0);
    useEffect(() => {
        y.value = withRepeat(withSequence(
            withTiming(-6, { duration: 1400, easing: Ease.out }),
            withTiming(0, { duration: 1400, easing: Ease.out }),
        ), -1);
    }, [y]);
    const anim = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
    return <Animated.View style={anim}>{children}</Animated.View>;
}

export default function ReportDetailScreen() {
    const { reportId } = useLocalSearchParams<{ reportId: string }>();
    const { detail, loading, togglePin } = useReportDetail(Number(reportId));
    const { supervisor } = useSupervisor();

    if (loading || !detail) {
        return (
            <Screen showBack title="퍼스널 리포트">
                <View style={styles.center}>
                    {loading ? (
                        <ActivityIndicator color={V4.red} />
                    ) : (
                        <>
                            <Ionicons name="alert-circle-outline" size={32} color={V4.ink4} />
                            <Text style={styles.muted}>리포트를 불러오지 못했어요</Text>
                        </>
                    )}
                </View>
            </Screen>
        );
    }

    const { summary: s, content: c } = detail;
    if (s.type === 'CALENDAR' && c.plan) return <CalendarPlanView detail={detail} togglePin={togglePin} />;
    const st = c.stats;
    const race = c.race;
    const delta = st.prevCompletionRate == null ? null : st.completionRate - st.prevCompletionRate;
    let ch = 0;

    return (
        <Screen
            showBack
            aura
            eyebrow={`${race ? '완주 리포트' : '주간 리포트'} · ${fmt(s.periodStart)} – ${fmt(s.periodEnd)}`}
            title={s.title}
            right={
                <IconButton
                    icon={s.pinned ? 'pin' : 'pin-outline'}
                    color={s.pinned ? V4.red : V4.ink}
                    haptic="select"
                    onPress={togglePin}
                />
            }
        >
            {/* 표지 — 감독관이 유형을 직접 발표한다 */}
            <Animated.View entering={rise(0)}>
                <Card tone="red" padding={22} style={styles.cover}>
                    <Aura height={260} strength={0.9} fade={null} glow={c.enoughData} />
                    <View style={styles.coverTop}>
                        <Animated.View entering={ZoomIn.delay(150).springify().damping(10).stiffness(200)}>
                            <Floating>
                                <Supervisor config={supervisor} size={104} mood={moodOf(c)} glow={c.enoughData ? 0.8 : 0.3} />
                            </Floating>
                        </Animated.View>
                        <View style={styles.flex}>
                            <View style={styles.coverEyebrowRow}>
                                <Ionicons name="sparkles" size={13} color={V4.red} />
                                <Text style={styles.coverEyebrow}>
                                    {c.enoughData ? `${supervisor.name}${subj(supervisor.name)} 본 나는` : '데이터 수집 중'}
                                </Text>
                            </View>
                            <Animated.Text entering={FadeInDown.delay(350).springify().damping(14)} style={styles.coverName}>
                                {c.persona.name}
                            </Animated.Text>
                            <Animated.Text entering={FadeIn.delay(550)} style={styles.coverTagline}>
                                {c.persona.tagline}
                            </Animated.Text>
                        </View>
                    </View>
                    <Animated.Text entering={FadeIn.delay(700).duration(500)} style={styles.coverDesc}>
                        {c.persona.description}
                    </Animated.Text>
                    <View style={styles.traits}>
                        {c.persona.traits.map((t, i) => (
                            <Animated.View key={t} entering={ZoomIn.delay(850 + i * 90).springify().damping(12)} style={styles.trait}>
                                <Ionicons name="pricetag" size={11} color={V4.red} />
                                <Text style={styles.traitText}>{t}</Text>
                            </Animated.View>
                        ))}
                    </View>
                </Card>
            </Animated.View>

            <Animated.View entering={FadeIn.delay(900).duration(600)} style={styles.headlineWrap}>
                <Ionicons name="chatbubble-ellipses" size={20} color={V4.red} />
                <Text style={styles.headline}>{c.headline}</Text>
            </Animated.View>

            {/* 기록 */}
            <Reveal style={styles.block}>
                <Chapter no={++ch} icon="speedometer" title={race ? '레이스 기록' : '이번 주 기록'} sub={`${st.periodDays}일 동안의 숫자`} />
                <Card padding={20}>
                    <View style={styles.rateHead}>
                        <Text style={styles.cardLabel}>{race ? '최종 달성률' : '할 일 달성률'}</Text>
                        {race && (
                            <Text style={[styles.badge, race.resultStatus === 'COMPLETED' && styles.badgeOn]}>
                                {RESULT_LABEL[race.resultStatus]}
                            </Text>
                        )}
                        {delta != null && (
                            <View style={styles.deltaRow}>
                                <Ionicons
                                    name={delta > 0 ? 'arrow-up' : delta < 0 ? 'arrow-down' : 'remove'}
                                    size={13}
                                    color={delta > 0 ? V4.red : V4.ink3}
                                />
                                <Text style={[styles.delta, delta > 0 && { color: V4.red }]}>지난주 대비 {Math.abs(delta)}%p</Text>
                            </View>
                        )}
                    </View>
                    <View style={styles.rateRow}>
                        <MorphText value={s.completionRate} style={styles.rateValue} />
                        <Text style={styles.rateUnit}>%</Text>
                    </View>
                    <Progress percent={Math.min(s.completionRate, 100)} height={12} delay={300} />
                </Card>
                <View style={styles.tiles}>
                    <Tile icon="checkmark-circle" label="완료 / 전체" value={`${st.completedTasks}/${st.totalTasks}`} unit="개" />
                    <Tile icon="flame" label="최장 연속" value={st.longestStreak} unit="일" hot />
                    <Tile icon="footsteps" label="움직인 날" value={`${st.activeDays}/${st.periodDays}`} unit="일" />
                    {race ? (
                        <Tile icon="construct" label="AI 재설계" value={race.aiRedesignCount} unit="회" />
                    ) : (
                        <Tile icon="alarm" label="지각 체크인" value={st.lateCount} unit="회" />
                    )}
                </View>
            </Reveal>

            {/* 나라는 사람 — 기록이 적어도 설문 · 캘린더로는 읽을 수 있다 */}
            {!!c.profile && (
                <Reveal style={styles.block}>
                    <Chapter no={++ch} icon="finger-print" title="나라는 사람" sub="언제 여유가 있고, 어떤 경향이 있는지" />
                    <ProfileCard p={c.profile} />
                </Reveal>
            )}

            {c.enoughData ? (
                <>
                    <Reveal style={styles.block}>
                        <Chapter no={++ch} icon="pulse" title="나의 리듬" sub="언제 잘 되고, 언제 무너지는지" />
                        <Rhythm c={c} />
                    </Reveal>

                    <Reveal style={styles.block}>
                        <Chapter no={++ch} icon="trophy" title="잘하고 있는 것" />
                        <InsightList items={c.strengths} tone="good" empty="다음 리포트에서 강점을 찾아볼게요" />
                    </Reveal>

                    <Reveal style={styles.block}>
                        <Chapter no={++ch} icon="build" title="보완하면 좋은 것" />
                        <InsightList items={c.weaknesses} tone="bad" empty="이번엔 뚜렷한 약점이 보이지 않아요" />
                    </Reveal>

                    {c.goalFits.length > 0 && (
                        <Reveal style={styles.block}>
                            <Chapter no={++ch} icon="heart" title="목표 궁합" sub="어떤 목표에서 잘 달리는지" />
                            <Card padding={18}>
                                {!!c.fitSummary && <Text style={styles.fitSummary}>{c.fitSummary}</Text>}
                                {c.goalFits.map((g, i) => (
                                    <View key={g.goalId} style={[styles.fitRow, i === 0 && !c.fitSummary && { marginTop: 0 }]}>
                                        <View style={styles.fitHead}>
                                            {i === 0 && c.goalFits.length > 1 && <Ionicons name="medal" size={16} color={V4.red} />}
                                            <Text style={styles.fitType}>{g.typeLabel}</Text>
                                            <Text style={styles.fitTitle} numberOfLines={1}>{g.title}</Text>
                                            <Text style={styles.fitRate}>{g.rate}%</Text>
                                        </View>
                                        <Progress percent={g.rate} height={8} delay={200 + i * 80} />
                                    </View>
                                ))}
                            </Card>
                        </Reveal>
                    )}

                    <Reveal style={styles.block}>
                        <Chapter no={++ch} icon="medkit" title="나에게 맞는 목표 설계" sub="AI 감독관의 처방" />
                        <Card tone="red" padding={20} style={styles.cover}>
                            <Aura height={180} strength={0.6} fade={null} />
                            <View style={styles.rxHead}>
                                <View style={styles.rxIcon}>
                                    <Ionicons name="bandage" size={18} color={V4.onRed} />
                                </View>
                                <Text style={styles.rxTitle}>{c.prescription.title}</Text>
                            </View>
                            <Text style={styles.rxDetail}>{c.prescription.detail}</Text>
                            <View style={styles.rxRows}>
                                <RxRow icon="repeat" label="횟수" value={c.prescription.frequency} />
                                <RxRow icon="time-outline" label="시간대" value={c.prescription.timeSlot} />
                                {c.prescription.focusDays.length > 0 && (
                                    <RxRow icon="calendar-outline" label="잘 되는 요일" value={c.prescription.focusDays.join(' · ')} />
                                )}
                            </View>
                        </Card>
                    </Reveal>

                    <Reveal style={styles.block}>
                        <Chapter no={++ch} icon="flag" title={race ? '다음 레이스 미션' : '다음 주 미션'} sub="눌러서 체크해 보세요" />
                        <Missions reportId={s.reportId} missions={c.missions} />
                    </Reveal>
                </>
            ) : (
                <Reveal>
                    <Card padding={20}>
                        <View style={styles.cardHeadRowTight}>
                            <Ionicons name="hourglass" size={16} color={V4.red} />
                            <Text style={styles.cardLabelB}>유형 판정까지</Text>
                        </View>
                        <Text style={styles.warmTitle}>할 일 {st.totalTasks} / 5개</Text>
                        <Progress percent={Math.min(100, (st.totalTasks / 5) * 100)} height={10} delay={200} />
                        <Text style={[styles.muted, { marginTop: 12 }]}>
                            기록 몇 개로 사람을 단정하지 않으려고 해요. 할 일이 5개 이상 쌓이면 리듬 · 강점 · 약점 · 처방을 모두 보여드릴게요.
                        </Text>
                    </Card>
                </Reveal>
            )}

            {/* 마지막 한마디는 감독관이 직접 */}
            <Reveal>
                <SupervisorSays
                    title={c.closing}
                    subtitle={c.aiGenerated ? '기록을 읽고 직접 썼어요' : '기록을 바탕으로 자동 분석했어요'}
                    mood={moodOf(c)}
                    size={84}
                    style={styles.says}
                />
            </Reveal>

            {c.enoughData && (
                <Reveal>
                    <Button
                        label="처방대로 새 목표 설계하기"
                        icon="arrow-forward"
                        onPress={() => router.push('/goal/create/CreateGoalScreen' as any)}
                    />
                </Reveal>
            )}
        </Screen>
    );
}

function RxRow({ icon, label, value }: { icon: IconName; label: string; value: string }) {
    return (
        <View style={styles.rxRow}>
            <View style={styles.rxRowIcon}>
                <Ionicons name={icon} size={15} color={V4.red} />
            </View>
            <Text style={styles.rxLabel}>{label}</Text>
            <Text style={styles.rxValue}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    center: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80, gap: 10 },
    muted: { ...T.small, fontSize: 14, lineHeight: 20, color: V4.ink3 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    block: { gap: 12 },

    cover: { overflow: 'hidden' },
    coverTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    coverEyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    coverEyebrow: { ...T.caption, fontSize: 13, color: V4.red },
    coverName: { ...T.title, fontSize: 28, lineHeight: 34, color: V4.ink, marginTop: 4 },
    coverTagline: { ...T.bodyB, fontSize: 16, color: V4.ink2, marginTop: 4 },
    coverDesc: { ...T.body, fontSize: 16, lineHeight: 25, color: V4.ink, marginTop: 16 },
    traits: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 16 },
    trait: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: V4.bg, borderRadius: R4.full, paddingHorizontal: 11, paddingVertical: 6,
    },
    traitText: { ...T.caption, fontSize: 13, color: V4.ink },

    headlineWrap: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', paddingHorizontal: 6, marginVertical: 6 },
    headline: { ...T.h, fontSize: 20, lineHeight: 28, color: V4.ink, flex: 1 },

    chapter: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
    chapterIcon: {
        width: 44, height: 44, borderRadius: 22, backgroundColor: V4.redSoft,
        alignItems: 'center', justifyContent: 'center',
    },
    chapterNo: { ...T.caption, fontSize: 11, letterSpacing: 1, color: V4.red },
    chapterTitle: { ...T.title, fontSize: 22, lineHeight: 28, color: V4.ink },
    chapterSub: { ...T.small, fontSize: 14, color: V4.ink3, marginTop: 1 },

    cardLabel: { ...T.small, fontSize: 14, color: V4.ink3 },
    cardLabelB: { ...T.bodyB, color: V4.ink2 },
    cardHeadRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 4 },
    cardHeadRowTight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    cardHead: { ...T.h, fontSize: 17, color: V4.ink },
    cardPad: { paddingHorizontal: 18, paddingBottom: 16, paddingTop: 4 },
    subHeadRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
    subHead: { ...T.h, fontSize: 17, color: V4.ink2 },

    rateHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    badge: {
        ...T.caption, color: V4.ink2, backgroundColor: V4.surface, borderRadius: R4.full,
        paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden',
    },
    badgeOn: { color: V4.onRed, backgroundColor: V4.red },
    deltaRow: { flexDirection: 'row', alignItems: 'center', gap: 2, marginLeft: 'auto' },
    delta: { ...T.caption, fontSize: 13, color: V4.ink3 },
    rateRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 4, marginBottom: 14 },
    rateValue: { ...T.numLg, fontSize: 56, lineHeight: 60, color: V4.ink },
    rateUnit: { ...T.h, fontSize: 22, color: V4.ink3, marginBottom: 8, marginLeft: 2 },

    tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    tile: { width: '48%', flexGrow: 1, backgroundColor: V4.surface, borderRadius: R4.md, padding: 16, gap: 6 },
    tileHead: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    tileLabel: { ...T.caption, fontSize: 13, color: V4.ink3 },
    tileRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
    tileValue: { ...T.num, fontSize: 28, lineHeight: 32, color: V4.ink },
    tileUnit: { ...T.small, color: V4.ink3 },

    dayBars: { flexDirection: 'row', gap: 8, marginTop: 14, height: 150 },
    dayCol: { flex: 1, alignItems: 'center', gap: 6 },
    dayPct: { ...T.caption, fontSize: 12, color: V4.ink2 },
    dayTrack: {
        flex: 1, width: '100%', maxWidth: 28, borderRadius: R4.sm,
        backgroundColor: V4.surface, justifyContent: 'flex-end', overflow: 'hidden',
    },
    dayFill: { width: '100%', borderRadius: R4.sm, backgroundColor: V4.ink4 },
    dayName: { ...T.bodyB, fontSize: 14, color: V4.ink3 },

    bandRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
    bandLabel: { ...T.small, fontSize: 14, color: V4.ink3, width: 34 },
    bandTrack: { flex: 1, height: 10, borderRadius: 5, backgroundColor: V4.surface, overflow: 'hidden' },
    bandFill: { height: '100%', borderRadius: 5, backgroundColor: V4.ink4 },
    bandCount: { ...T.bodyB, fontSize: 14, color: V4.ink2, width: 22, textAlign: 'right' },

    insight: { flexDirection: 'row', gap: 12, paddingHorizontal: 18, paddingVertical: 18 },
    insightIcon: {
        width: 36, height: 36, borderRadius: 18, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    insightIconGood: { backgroundColor: V4.redSoft },
    insightTitle: { ...T.h, fontSize: 17, color: V4.ink },
    insightDetail: { ...T.body, fontSize: 15, lineHeight: 23, color: V4.ink2, marginTop: 5 },
    evidence: {
        flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', marginTop: 10,
        backgroundColor: V4.surface, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 5,
    },
    evidenceGood: { backgroundColor: V4.redSoft },
    evidenceText: { ...T.caption, fontSize: 12, color: V4.ink2 },

    quoteRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
    profileSummary: { ...T.body, fontSize: 16, lineHeight: 25, color: V4.ink, flex: 1 },
    traitGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
    traitCell: { width: '48%', flexGrow: 1, backgroundColor: V4.surface, borderRadius: R4.md, padding: 13, gap: 5 },
    traitLabel: { ...T.caption, fontSize: 12, color: V4.ink3 },
    traitValue: { ...T.h, fontSize: 17, color: V4.ink },
    source: { flexDirection: 'row', alignItems: 'center', gap: 3, alignSelf: 'flex-start' },
    sourceText: { ...T.caption, fontSize: 10, color: V4.ink3 },

    window: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 13 },
    windowDay: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    windowDayOn: { backgroundColor: V4.red },
    windowDayText: { ...T.h, fontSize: 17, color: V4.ink },
    windowTime: { ...T.h, fontSize: 17, color: V4.ink },
    windowNote: { ...T.caption, fontSize: 12, color: V4.ink3, marginTop: 2 },
    busy: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingVertical: 14 },
    busyLabel: { ...T.small, color: V4.ink3 },
    busyValue: { ...T.bodyB, color: V4.ink, minWidth: 36, textAlign: 'right' },

    fitSummary: { ...T.body, fontSize: 16, lineHeight: 24, color: V4.ink },
    fitRow: { marginTop: 16, gap: 8 },
    fitHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    fitType: {
        ...T.caption, fontSize: 11, color: V4.ink2, backgroundColor: V4.surface,
        borderRadius: R4.full, paddingHorizontal: 7, paddingVertical: 2, overflow: 'hidden',
    },
    fitTitle: { ...T.small, fontSize: 14, color: V4.ink, flex: 1 },
    fitRate: { ...T.h, fontSize: 17, color: V4.ink },

    rxHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    rxIcon: {
        width: 36, height: 36, borderRadius: 18, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    rxTitle: { ...T.title, fontSize: 21, lineHeight: 27, color: V4.ink, flex: 1 },
    rxDetail: { ...T.body, fontSize: 16, lineHeight: 24, color: V4.ink, marginTop: 12 },
    rxRows: { marginTop: 16, gap: 10 },
    rxRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    rxRowIcon: {
        width: 28, height: 28, borderRadius: 14, backgroundColor: V4.bg,
        alignItems: 'center', justifyContent: 'center',
    },
    rxLabel: { ...T.small, fontSize: 14, color: V4.ink2, width: 80 },
    rxValue: { ...T.h, fontSize: 17, color: V4.ink, flex: 1 },

    missionHead: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 8 },
    missionHeadText: { ...T.bodyB, color: V4.ink2 },
    mission: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 15 },
    checkBox: {
        width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: V4.line,
        alignItems: 'center', justifyContent: 'center',
    },
    checkBoxOn: { backgroundColor: V4.red, borderColor: V4.red },
    missionText: { flex: 1, ...T.bodyB, fontSize: 16, color: V4.ink },
    missionDone: { color: V4.ink3, textDecorationLine: 'line-through' },

    warmTitle: { ...T.title, fontSize: 22, color: V4.ink, marginTop: 6, marginBottom: 12 },

    says: { marginTop: 8 },
});
