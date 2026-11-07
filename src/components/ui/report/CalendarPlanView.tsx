import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Aura from '@components/v4/Aura';
import IconButton from '@components/v4/IconButton';
import Progress from '@components/v4/Progress';
import Reveal from '@components/v4/Reveal';
import Supervisor from '@components/supervisor/Supervisor';
import { useSupervisor } from '@/context/SupervisorContext';
import { PlanLevel, ReportDetail, ReportPlanDay } from '@/types/report';
import { R4, T, V4 } from '@/constants/v4';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const rise = (i: number) => FadeInDown.delay(80 + Math.min(i, 10) * 70).springify().damping(18).stiffness(170);

// 막대 길이는 07:00~23:00 16시간 기준 — 서버가 바쁨을 재는 구간과 같다
const ACTIVE_MINUTES = 16 * 60;

const LEVEL: Record<PlanLevel, { color: string; bg: string; icon: IconName }> = {
    빡빡: { color: V4.red, bg: V4.redSoft, icon: 'speedometer-outline' },
    보통: { color: V4.ink, bg: V4.surface, icon: 'walk-outline' },
    여유: { color: V4.ok, bg: '#E8F7EF', icon: 'leaf-outline' },
};

const fmt = (s: string) => s.slice(0, 10).replace(/-/g, '.');
const md = (s: string) => `${Number(s.slice(5, 7))}/${Number(s.slice(8, 10))}`;
const hours = (m: number) => (m === 0 ? '0시간' : m % 60 === 0 ? `${m / 60}시간` : `${(m / 60).toFixed(1)}시간`);

export default function CalendarPlanView({ detail, togglePin }: { detail: ReportDetail; togglePin: () => void }) {
    const { supervisor } = useSupervisor();
    const { summary: s, content: c } = detail;
    const plan = c.plan!;

    return (
        <Screen
            showBack
            aura
            eyebrow={`캘린더 플랜 · ${fmt(s.periodStart)} – ${fmt(s.periodEnd)}`}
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
            {/* 표지 — 감독관이 이번 주를 한마디로 */}
            <Animated.View entering={rise(0)}>
                <Card tone="red" padding={22} style={styles.cover}>
                    <Aura height={240} strength={0.9} fade={null} glow />
                    <View style={styles.coverTop}>
                        <Animated.View entering={ZoomIn.delay(150).springify().damping(10).stiffness(200)}>
                            <Supervisor config={supervisor} size={96} mood={plan.heavyCount > 0 ? 'idle' : 'happy'} glow={0.8} />
                        </Animated.View>
                        <View style={styles.flex}>
                            <View style={styles.eyebrowRow}>
                                <Ionicons name="calendar" size={13} color={V4.red} />
                                <Text style={styles.eyebrow}>캘린더로 본 이번 주</Text>
                            </View>
                            <Text style={styles.coverName}>{c.persona.name}</Text>
                            <Text style={styles.coverTagline}>{c.persona.tagline}</Text>
                        </View>
                    </View>
                    <Text style={styles.coverDesc}>{c.persona.description}</Text>
                    <View style={styles.traits}>
                        {c.persona.traits.map((t, i) => (
                            <Animated.View key={t} entering={ZoomIn.delay(500 + i * 90).springify().damping(12)} style={styles.trait}>
                                <Ionicons name="pricetag" size={11} color={V4.red} />
                                <Text style={styles.traitText}>{t}</Text>
                            </Animated.View>
                        ))}
                    </View>
                </Card>
            </Animated.View>

            <Animated.View entering={FadeIn.delay(600).duration(500)} style={styles.headlineWrap}>
                <Ionicons name="chatbubble-ellipses" size={20} color={V4.red} />
                <Text style={styles.headline}>{c.headline}</Text>
            </Animated.View>

            {/* 한눈에 — 날마다 개인 일정이 얼마나 찼는지 */}
            <Reveal style={styles.block}>
                <Text style={styles.section}>다음 7일 한눈에</Text>
                <Card padding={18}>
                    <View style={styles.bars}>
                        {plan.days.map((d) => (
                            <View key={d.date} style={styles.barCol}>
                                <View style={styles.barTrack}>
                                    <View
                                        style={[
                                            styles.barFill,
                                            {
                                                height: `${Math.max(4, Math.min(100, (d.busyMinutes / ACTIVE_MINUTES) * 100))}%`,
                                                backgroundColor: LEVEL[d.level].color,
                                            },
                                        ]}
                                    />
                                </View>
                                <Text style={[styles.barDay, d.day === plan.bestDay && styles.barBest]}>{d.day}</Text>
                            </View>
                        ))}
                    </View>
                    <View style={styles.legend}>
                        {(['여유', '보통', '빡빡'] as PlanLevel[]).map((l) => (
                            <View key={l} style={styles.legendItem}>
                                <View style={[styles.legendDot, { backgroundColor: LEVEL[l].color }]} />
                                <Text style={styles.legendText}>{l}</Text>
                            </View>
                        ))}
                        <Text style={[styles.legendText, styles.flex, styles.right]}>평균 바쁨 {plan.busyPercent}%</Text>
                    </View>
                </Card>
            </Reveal>

            {/* 날짜별 추천 */}
            <Reveal style={styles.block}>
                <Text style={styles.section}>날짜별 추천</Text>
                {plan.days.map((d, i) => (
                    <Animated.View key={d.date} entering={rise(i)}>
                        <DayCard d={d} best={d.day === plan.bestDay} />
                    </Animated.View>
                ))}
            </Reveal>

            {c.missions.length > 0 && (
                <Reveal style={styles.block}>
                    <Text style={styles.section}>이번 주 미션</Text>
                    <Card padding={0}>
                        {c.missions.map((m, i) => (
                            <View key={m} style={[styles.mission, i > 0 && styles.divider]}>
                                <View style={styles.missionNo}>
                                    <Text style={styles.missionNoText}>{i + 1}</Text>
                                </View>
                                <Text style={[styles.missionText, styles.flex]}>{m}</Text>
                            </View>
                        ))}
                    </Card>
                </Reveal>
            )}

            <Reveal style={styles.block}>
                <Card tone="soft" padding={18}>
                    <Text style={styles.closing}>{c.closing}</Text>
                    <Text style={styles.source}>
                        {c.aiGenerated ? 'AI 감독관이 바쁜 시간 · 빈 시간만 보고 썼어요. 일정 제목은 읽지 않아요.' : '규칙으로 정리한 플랜이에요.'}
                    </Text>
                </Card>
            </Reveal>
        </Screen>
    );
}

function DayCard({ d, best }: { d: ReportPlanDay; best: boolean }) {
    const lv = LEVEL[d.level];
    return (
        <Card padding={16} style={styles.day}>
            <View style={styles.dayHead}>
                <View style={styles.dayDate}>
                    <Text style={styles.dayName}>{d.day}</Text>
                    <Text style={styles.dayMd}>{md(d.date)}</Text>
                </View>
                <View style={styles.flex}>
                    <View style={styles.dayMeta}>
                        <View style={[styles.level, { backgroundColor: lv.bg }]}>
                            <Ionicons name={lv.icon} size={12} color={lv.color} />
                            <Text style={[styles.levelText, { color: lv.color }]}>{d.level} · {d.focus}</Text>
                        </View>
                        {best && <Text style={styles.best}>가장 여유</Text>}
                    </View>
                    <Text style={styles.dayBusy}>
                        개인 일정 {hours(d.busyMinutes)}{d.freeWindow ? ` · 빈 시간 ${d.freeWindow.replace('-', '–')}` : ''}
                    </Text>
                </View>
            </View>
            <Progress percent={Math.min(100, (d.busyMinutes / ACTIVE_MINUTES) * 100)} height={6} style={styles.dayBar} />
            <Text style={styles.tip}>{d.tip}</Text>
            {d.actions.length > 0 && (
                <View style={styles.actions}>
                    {d.actions.map((a) => (
                        <View key={a} style={styles.action}>
                            <Ionicons name="checkmark-circle-outline" size={13} color={V4.ink3} />
                            <Text style={styles.actionText} numberOfLines={1}>{a}</Text>
                        </View>
                    ))}
                </View>
            )}
        </Card>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    right: { textAlign: 'right' },

    cover: { overflow: 'hidden' },
    coverTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    eyebrow: { ...T.caption, color: V4.red },
    coverName: { ...T.title, color: V4.ink, marginTop: 4 },
    coverTagline: { ...T.small, color: V4.ink2, marginTop: 2 },
    coverDesc: { ...T.body, color: V4.ink, marginTop: 16 },
    traits: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 14 },
    trait: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: V4.bg, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 5,
    },
    traitText: { ...T.caption, color: V4.ink },

    headlineWrap: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingHorizontal: 4 },
    headline: { ...T.h, color: V4.ink, flex: 1 },

    block: { gap: 10 },
    section: { ...T.caption, color: V4.ink3, marginLeft: 4 },

    bars: { flexDirection: 'row', justifyContent: 'space-between', height: 120, alignItems: 'flex-end' },
    barCol: { alignItems: 'center', gap: 6, flex: 1 },
    barTrack: { width: 18, height: 96, borderRadius: 9, backgroundColor: V4.surface, justifyContent: 'flex-end', overflow: 'hidden' },
    barFill: { width: '100%', borderRadius: 9 },
    barDay: { ...T.caption, color: V4.ink3 },
    barBest: { color: V4.ok },
    legend: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    legendDot: { width: 8, height: 8, borderRadius: 4 },
    legendText: { ...T.caption, color: V4.ink3 },

    day: { gap: 10 },
    dayHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    dayDate: {
        width: 48, height: 48, borderRadius: 24, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    dayName: { ...T.bodyB, color: V4.ink },
    dayMd: { ...T.caption, color: V4.ink3 },
    dayMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    level: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 4 },
    levelText: { ...T.caption },
    best: { ...T.caption, color: V4.ok },
    dayBusy: { ...T.small, color: V4.ink3, marginTop: 4 },
    dayBar: { marginTop: 2 },
    tip: { ...T.body, color: V4.ink },
    actions: { gap: 6 },
    action: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    actionText: { ...T.small, color: V4.ink2, flex: 1 },

    mission: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    missionNo: { width: 26, height: 26, borderRadius: 13, backgroundColor: V4.redSoft, alignItems: 'center', justifyContent: 'center' },
    missionNoText: { ...T.caption, color: V4.red },
    missionText: { ...T.bodyB, color: V4.ink },

    closing: { ...T.bodyB, color: V4.ink },
    source: { ...T.caption, color: V4.ink3, marginTop: 8 },
});
