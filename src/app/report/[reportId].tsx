import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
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
import Progress from '@components/v4/Progress';
import Supervisor from '@components/supervisor/Supervisor';
import SupervisorSays from '@components/supervisor/SupervisorSays';
import type { Mood } from '@components/supervisor/config';
import { useSupervisor } from '@/context/SupervisorContext';
import { R4, T, V4 } from '@/constants/v4';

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

/** 장 머리 — 번호는 빨강, 제목은 검정. 사주 리포트의 목차처럼 읽히게 */
function Chapter({ no, title, sub }: { no: number; title: string; sub?: string }) {
    return (
        <View style={styles.chapter}>
            <Text style={styles.chapterNo}>{String(no).padStart(2, '0')}</Text>
            <View style={styles.flex}>
                <Text style={styles.chapterTitle}>{title}</Text>
                {!!sub && <Text style={styles.chapterSub}>{sub}</Text>}
            </View>
        </View>
    );
}

function Tile({ label, value, unit, hot }: { label: string; value: string | number; unit?: string; hot?: boolean }) {
    return (
        <View style={styles.tile}>
            <Text style={styles.tileLabel}>{label}</Text>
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
    const icon: IconName = iconOverride ?? (tone === 'good' ? 'trending-up' : 'alert-circle-outline');
    return (
        <Card padding={0}>
            {items.map((it, i) => (
                <View key={i} style={[styles.insight, i > 0 && styles.divider]}>
                    <View style={[styles.insightIcon, tone === 'good' && styles.insightIconGood]}>
                        <Ionicons name={icon} size={15} color={tone === 'good' ? V4.red : V4.ink2} />
                    </View>
                    <View style={styles.flex}>
                        <Text style={styles.insightTitle}>{it.title}</Text>
                        <Text style={styles.insightDetail}>{it.detail}</Text>
                        <View style={styles.evidence}>
                            <Ionicons name="analytics-outline" size={11} color={V4.ink3} />
                            <Text style={styles.evidenceText}>{it.evidence}</Text>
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
                <Text style={styles.profileSummary}>{p.summary}</Text>
                {p.traits.length > 0 && (
                    <View style={styles.traitGrid}>
                        {p.traits.map((t) => (
                            <View key={t.label} style={styles.traitCell}>
                                <Text style={styles.traitLabel}>{t.label}</Text>
                                <Text style={styles.traitValue} numberOfLines={2}>{t.value}</Text>
                                <SourceTag source={t.source} />
                            </View>
                        ))}
                    </View>
                )}
            </Card>

            <Card padding={0}>
                <Text style={styles.cardHead}>여유 있는 시간</Text>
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
                    <Text style={styles.subHead}>이런 경향이 있어요</Text>
                    <InsightList items={p.tendencies} tone="bad" empty="" icon="git-compare-outline" />
                </>
            )}
        </>
    );
}

/** 요일 막대 · 시간대 막대. 가장 높은 칸만 빨강 */
function Rhythm({ c }: { c: ReportContent }) {
    const days = c.dayRates;
    // 할 일 1개짜리 요일은 빨강으로 띄우지 않는다 — 본문과 같은 기준(2개 이상)
    const bestDay = Math.max(...days.filter((d) => d.total >= 2).map((d) => d.rate), -1);
    const bandMax = Math.max(...c.timeBands.map((b) => b.count), 0);

    return (
        <Card padding={18}>
            <Text style={styles.cardLabel}>요일별 달성률</Text>
            <View style={styles.dayBars}>
                {days.map((d) => {
                    const on = d.total >= 2 && d.rate === bestDay;
                    return (
                        <View key={d.day} style={styles.dayCol}>
                            <Text style={[styles.dayPct, d.total === 0 && { color: V4.ink4 }]}>
                                {d.total === 0 ? '–' : d.rate}
                            </Text>
                            <View style={styles.dayTrack}>
                                {d.total > 0 && (
                                    <View
                                        style={[
                                            styles.dayFill,
                                            { height: `${Math.max(6, d.rate)}%` },
                                            on && { backgroundColor: V4.red },
                                        ]}
                                    />
                                )}
                            </View>
                            <Text style={[styles.dayName, on && { color: V4.red }]}>{d.day}</Text>
                        </View>
                    );
                })}
            </View>

            <Text style={[styles.cardLabel, { marginTop: 22 }]}>움직인 시간대</Text>
            {bandMax === 0 ? (
                <Text style={[styles.muted, { marginTop: 8 }]}>아직 체크인 시각 기록이 없어요</Text>
            ) : (
                c.timeBands.map((b) => {
                    const on = b.count === bandMax;
                    return (
                        <View key={b.key} style={styles.bandRow}>
                            <Text style={[styles.bandLabel, on && { color: V4.ink }]}>{b.label}</Text>
                            <View style={styles.bandTrack}>
                                <View
                                    style={[
                                        styles.bandFill,
                                        { width: `${b.count === 0 ? 0 : Math.max(4, (b.count / bandMax) * 100)}%` },
                                        on && { backgroundColor: V4.red },
                                    ]}
                                />
                            </View>
                            <Text style={styles.bandCount}>{b.count}</Text>
                        </View>
                    );
                })
            )}
        </Card>
    );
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
            {/* 표지 — 나의 유형 */}
            <Animated.View entering={rise(0)}>
                <Card tone="red" padding={22} style={styles.cover}>
                    <Aura height={240} strength={0.8} fade={null} glow={c.enoughData} />
                    {/* 감독관이 유형을 직접 발표하는 표지 */}
                    <View style={styles.coverTop}>
                        <Animated.View entering={ZoomIn.springify().damping(12).stiffness(240)}>
                            <Supervisor config={supervisor} size={96} mood={moodOf(c)} glow={c.enoughData ? 0.8 : 0.3} />
                        </Animated.View>
                        <View style={styles.flex}>
                            <Text style={styles.coverEyebrow}>
                                {c.enoughData ? `${supervisor.name}${subj(supervisor.name)} 본 이번 리포트의 나는` : '데이터 수집 중'}
                            </Text>
                            <Text style={styles.coverName}>{c.persona.name}</Text>
                            <Text style={styles.coverTagline}>{c.persona.tagline}</Text>
                        </View>
                    </View>
                    <Animated.Text entering={FadeIn.delay(400).duration(500)} style={styles.coverDesc}>
                        {c.persona.description}
                    </Animated.Text>
                    <View style={styles.traits}>
                        {c.persona.traits.map((t) => (
                            <View key={t} style={styles.trait}>
                                <Text style={styles.traitText}>{t}</Text>
                            </View>
                        ))}
                    </View>
                </Card>
            </Animated.View>

            <Animated.Text entering={rise(1)} style={styles.headline}>“{c.headline}”</Animated.Text>

            {/* 01 기록 */}
            <Animated.View entering={rise(2)} style={styles.block}>
                <Chapter no={++ch} title={race ? '레이스 기록' : '이번 주 기록'} sub={`${st.periodDays}일 동안의 숫자`} />
                <Card padding={20}>
                    <View style={styles.rateHead}>
                        <Text style={styles.cardLabel}>{race ? '최종 달성률' : '할 일 달성률'}</Text>
                        {race && (
                            <Text style={[styles.badge, race.resultStatus === 'COMPLETED' && styles.badgeOn]}>
                                {RESULT_LABEL[race.resultStatus]}
                            </Text>
                        )}
                        {delta != null && (
                            <Text style={[styles.delta, delta > 0 && { color: V4.red }]}>
                                지난주 대비 {delta > 0 ? '+' : ''}{delta}%p
                            </Text>
                        )}
                    </View>
                    <View style={styles.rateRow}>
                        <MorphText value={s.completionRate} style={styles.rateValue} />
                        <Text style={styles.rateUnit}>%</Text>
                    </View>
                    <Progress percent={Math.min(s.completionRate, 100)} height={10} delay={300} />
                </Card>
                <View style={styles.tiles}>
                    <Tile label="완료 / 전체" value={`${st.completedTasks}/${st.totalTasks}`} unit="개" />
                    <Tile label="최장 연속" value={st.longestStreak} unit="일" hot />
                    <Tile label="움직인 날" value={`${st.activeDays}/${st.periodDays}`} unit="일" />
                    {race ? (
                        <Tile label="AI 재설계" value={race.aiRedesignCount} unit="회" />
                    ) : (
                        <Tile label="지각 체크인" value={st.lateCount} unit="회" />
                    )}
                </View>
            </Animated.View>

            {/* 나라는 사람 — 기록이 적어도 설문 · 캘린더로는 읽을 수 있다 */}
            {!!c.profile && (
                <Animated.View entering={rise(3)} style={styles.block}>
                    <Chapter no={++ch} title="나라는 사람" sub="언제 여유가 있고, 어떤 경향이 있는지" />
                    <ProfileCard p={c.profile} />
                </Animated.View>
            )}

            {c.enoughData ? (
                <>
                    {/* 리듬 */}
                    <Animated.View entering={rise(3)} style={styles.block}>
                        <Chapter no={++ch} title="나의 리듬" sub="언제 잘 되고, 언제 무너지는지" />
                        <Rhythm c={c} />
                    </Animated.View>

                    {/* 03 강점 */}
                    <Animated.View entering={rise(4)} style={styles.block}>
                        <Chapter no={++ch} title="잘하고 있는 것" />
                        <InsightList items={c.strengths} tone="good" empty="다음 리포트에서 강점을 찾아볼게요" />
                    </Animated.View>

                    {/* 04 약점 */}
                    <Animated.View entering={rise(5)} style={styles.block}>
                        <Chapter no={++ch} title="보완하면 좋은 것" />
                        <InsightList items={c.weaknesses} tone="bad" empty="이번엔 뚜렷한 약점이 보이지 않아요" />
                    </Animated.View>

                    {/* 05 목표 궁합 */}
                    {c.goalFits.length > 0 && (
                        <Animated.View entering={rise(6)} style={styles.block}>
                            <Chapter no={++ch} title="목표 궁합" sub="어떤 목표에서 잘 달리는지" />
                            <Card padding={18}>
                                {!!c.fitSummary && <Text style={styles.fitSummary}>{c.fitSummary}</Text>}
                                {c.goalFits.map((g, i) => (
                                    <View key={g.goalId} style={[styles.fitRow, i === 0 && !c.fitSummary && { marginTop: 0 }]}>
                                        <View style={styles.fitHead}>
                                            <Text style={styles.fitType}>{g.typeLabel}</Text>
                                            <Text style={styles.fitTitle} numberOfLines={1}>{g.title}</Text>
                                            <Text style={styles.fitRate}>{g.rate}%</Text>
                                        </View>
                                        <Progress percent={g.rate} height={6} delay={200 + i * 80} />
                                    </View>
                                ))}
                            </Card>
                        </Animated.View>
                    )}

                    {/* 06 처방 */}
                    <Animated.View entering={rise(7)} style={styles.block}>
                        <Chapter no={++ch} title="나에게 맞는 목표 설계" sub="AI 감독관의 처방" />
                        <Card tone="red" padding={20} style={styles.cover}>
                            <Aura height={180} strength={0.6} fade={null} />
                            <Text style={styles.rxTitle}>{c.prescription.title}</Text>
                            <Text style={styles.rxDetail}>{c.prescription.detail}</Text>
                            <View style={styles.rxRows}>
                                <RxRow icon="repeat" label="횟수" value={c.prescription.frequency} />
                                <RxRow icon="time-outline" label="시간대" value={c.prescription.timeSlot} />
                                {c.prescription.focusDays.length > 0 && (
                                    <RxRow icon="calendar-outline" label="잘 되는 요일" value={c.prescription.focusDays.join(' · ')} />
                                )}
                            </View>
                        </Card>
                    </Animated.View>

                    {/* 07 미션 */}
                    <Animated.View entering={rise(8)} style={styles.block}>
                        <Chapter no={++ch} title={race ? '다음 레이스 미션' : '다음 주 미션'} />
                        <Card padding={0}>
                            {c.missions.map((m, i) => (
                                <View key={i} style={[styles.mission, i > 0 && styles.divider]}>
                                    <View style={[styles.num, i === 0 && styles.numOn]}>
                                        <Text style={[styles.numText, i === 0 && styles.numTextOn]}>{i + 1}</Text>
                                    </View>
                                    <Text style={styles.missionText}>{m}</Text>
                                </View>
                            ))}
                        </Card>
                    </Animated.View>
                </>
            ) : (
                <Animated.View entering={rise(3)}>
                    <Card padding={20}>
                        <Text style={styles.cardLabel}>유형 판정까지</Text>
                        <Text style={styles.warmTitle}>할 일 {st.totalTasks} / 5개</Text>
                        <Progress percent={Math.min(100, (st.totalTasks / 5) * 100)} height={8} delay={200} />
                        <Text style={[styles.muted, { marginTop: 12 }]}>
                            기록 몇 개로 사람을 단정하지 않으려고 해요. 할 일이 5개 이상 쌓이면 리듬 · 강점 · 약점 · 처방을 모두 보여드릴게요.
                        </Text>
                    </Card>
                </Animated.View>
            )}

            {/* 마지막 한마디는 감독관이 직접 */}
            <Animated.View entering={rise(9)}>
                <SupervisorSays
                    title={c.closing}
                    subtitle={c.aiGenerated ? '기록을 읽고 직접 썼어요' : '기록을 바탕으로 자동 분석했어요'}
                    mood={moodOf(c)}
                    style={styles.says}
                />
            </Animated.View>

            {c.enoughData && (
                <Animated.View entering={rise(10)}>
                    <Button
                        label="처방대로 새 목표 설계하기"
                        icon="arrow-forward"
                        onPress={() => router.push('/goal/create/CreateGoalScreen' as any)}
                    />
                </Animated.View>
            )}
        </Screen>
    );
}

function RxRow({ icon, label, value }: { icon: IconName; label: string; value: string }) {
    return (
        <View style={styles.rxRow}>
            <Ionicons name={icon} size={14} color={V4.red} />
            <Text style={styles.rxLabel}>{label}</Text>
            <Text style={styles.rxValue}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    center: { alignItems: 'center', justifyContent: 'center', paddingVertical: 80, gap: 10 },
    muted: { ...T.small, color: V4.ink3 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    block: { gap: 12 },

    cover: { overflow: 'hidden' },
    coverTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    coverEyebrow: { ...T.caption, color: V4.red },
    coverName: { ...T.title, fontSize: 24, lineHeight: 30, color: V4.ink, marginTop: 4 },
    coverTagline: { ...T.bodyB, color: V4.ink2, marginTop: 4 },
    coverDesc: { ...T.body, color: V4.ink2, marginTop: 16 },
    traits: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 14 },
    trait: { backgroundColor: V4.bg, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 5 },
    traitText: { ...T.caption, color: V4.ink2 },

    headline: { ...T.h, color: V4.ink, textAlign: 'center', paddingHorizontal: 8, marginVertical: 4 },

    chapter: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 8 },
    chapterNo: { ...T.bodyB, color: V4.red },
    chapterTitle: { ...T.h, color: V4.ink },
    chapterSub: { ...T.small, color: V4.ink3, marginTop: 2 },

    cardLabel: { ...T.small, color: V4.ink3 },
    rateHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    badge: {
        ...T.caption, color: V4.ink2, backgroundColor: V4.surface, borderRadius: R4.full,
        paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden',
    },
    badgeOn: { color: V4.onRed, backgroundColor: V4.red },
    delta: { ...T.caption, color: V4.ink3, marginLeft: 'auto' },
    rateRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 4, marginBottom: 14 },
    rateValue: { ...T.numLg, color: V4.ink },
    rateUnit: { ...T.h, color: V4.ink3, marginBottom: 6, marginLeft: 2 },

    tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    tile: { width: '48%', flexGrow: 1, backgroundColor: V4.surface, borderRadius: R4.md, padding: 16, gap: 4 },
    tileLabel: { ...T.caption, color: V4.ink3 },
    tileRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
    tileValue: { ...T.num, fontSize: 24, lineHeight: 28, color: V4.ink },
    tileUnit: { ...T.small, color: V4.ink3 },

    dayBars: { flexDirection: 'row', gap: 8, marginTop: 12, height: 130 },
    dayCol: { flex: 1, alignItems: 'center', gap: 6 },
    dayPct: { ...T.caption, fontSize: 11, color: V4.ink2 },
    dayTrack: {
        flex: 1, width: '100%', maxWidth: 26, borderRadius: R4.sm,
        backgroundColor: V4.surface, justifyContent: 'flex-end', overflow: 'hidden',
    },
    dayFill: { width: '100%', borderRadius: R4.sm, backgroundColor: V4.ink4 },
    dayName: { ...T.caption, color: V4.ink3 },

    bandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
    bandLabel: { ...T.small, color: V4.ink3, width: 32 },
    bandTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: V4.surface, overflow: 'hidden' },
    bandFill: { height: '100%', borderRadius: 4, backgroundColor: V4.ink4 },
    bandCount: { ...T.caption, color: V4.ink2, width: 22, textAlign: 'right' },

    insight: { flexDirection: 'row', gap: 12, paddingHorizontal: 18, paddingVertical: 16 },
    insightIcon: {
        width: 28, height: 28, borderRadius: 14, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    insightIconGood: { backgroundColor: V4.redSoft },
    insightTitle: { ...T.bodyB, color: V4.ink },
    insightDetail: { ...T.body, color: V4.ink2, marginTop: 4 },
    evidence: {
        flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', marginTop: 8,
        backgroundColor: V4.surface, borderRadius: R4.full, paddingHorizontal: 8, paddingVertical: 3,
    },
    evidenceText: { ...T.caption, fontSize: 11, color: V4.ink2 },

    fitSummary: { ...T.body, color: V4.ink },
    fitRow: { marginTop: 16, gap: 8 },
    fitHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    fitType: {
        ...T.caption, fontSize: 11, color: V4.ink2, backgroundColor: V4.surface,
        borderRadius: R4.full, paddingHorizontal: 7, paddingVertical: 2, overflow: 'hidden',
    },
    fitTitle: { ...T.small, color: V4.ink, flex: 1 },
    fitRate: { ...T.bodyB, color: V4.ink },

    rxTitle: { ...T.h, color: V4.ink },
    rxDetail: { ...T.body, color: V4.ink2, marginTop: 8 },
    rxRows: { marginTop: 16, gap: 10 },
    rxRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    rxLabel: { ...T.small, color: V4.ink3, width: 72 },
    rxValue: { ...T.bodyB, color: V4.ink, flex: 1 },

    mission: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 14 },
    num: {
        width: 24, height: 24, borderRadius: 12, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    numOn: { backgroundColor: V4.red },
    numText: { ...T.caption, color: V4.ink2 },
    numTextOn: { color: V4.onRed },
    missionText: { flex: 1, ...T.body, color: V4.ink },

    cardHead: { ...T.bodyB, color: V4.ink, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 4 },
    cardPad: { paddingHorizontal: 18, paddingBottom: 16, paddingTop: 4 },
    subHead: { ...T.bodyB, color: V4.ink2, marginTop: 4 },

    profileSummary: { ...T.body, color: V4.ink },
    traitGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
    traitCell: { width: '48%', flexGrow: 1, backgroundColor: V4.surface, borderRadius: R4.md, padding: 12, gap: 4 },
    traitLabel: { ...T.caption, color: V4.ink3 },
    traitValue: { ...T.bodyB, color: V4.ink },
    source: { flexDirection: 'row', alignItems: 'center', gap: 3, alignSelf: 'flex-start' },
    sourceText: { ...T.caption, fontSize: 10, color: V4.ink3 },

    window: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 12 },
    windowDay: {
        width: 34, height: 34, borderRadius: 17, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    windowDayOn: { backgroundColor: V4.red },
    windowDayText: { ...T.bodyB, color: V4.ink },
    windowTime: { ...T.bodyB, color: V4.ink },
    windowNote: { ...T.caption, color: V4.ink3, marginTop: 2 },
    busy: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingVertical: 14 },
    busyLabel: { ...T.small, color: V4.ink3 },
    busyValue: { ...T.bodyB, color: V4.ink, minWidth: 36, textAlign: 'right' },

    warmTitle: { ...T.h, color: V4.ink, marginTop: 6, marginBottom: 12 },

    says: { marginTop: 8 },
});
