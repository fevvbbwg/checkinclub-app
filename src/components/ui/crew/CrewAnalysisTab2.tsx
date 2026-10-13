import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Polygon, Polyline, Stop, Text as SvgText } from 'react-native-svg';

import Card from '@components/v4/Card';
import MorphText from '@components/v4/MorphText';
import { R4, T, V4 } from '@/constants/v4';

const DAY_LABEL = ['일', '월', '화', '수', '목', '금', '토'];
const CHART_W = 300;
const CHART_H = 90;

const rise = (i: number) => FadeInDown.delay(60 + i * 70).springify().damping(18).stiffness(170);

export default function CrewAnalysisTab2(props: any) {
    const memberProgress = props.memberProgress ?? [];
    const leaderboard = props.leaderboard ?? [];
    const feeds = props.feeds ?? [];

    const feedRanking = useMemo(() => {
        const map = new Map<string, { name: string; count: number }>();
        feeds.forEach((f: any) => {
            const name = f.nickname || f.username || f.memberNickname || '레이서';
            const e = map.get(name) ?? { name, count: 0 };
            e.count += 1;
            map.set(name, e);
        });
        const arr = Array.from(map.values()).sort((a, b) => b.count - a.count);
        const maxCount = Math.max(1, ...arr.map((a) => a.count));
        return arr.map((e, i) => ({
            name: e.name, nickname: e.name, rank: i + 1,
            progress: Math.round((e.count / maxCount) * 100), count: e.count, isMe: false,
        }));
    }, [feeds]);

    const ranked = (leaderboard.length > 0
        ? [...leaderboard].sort((a: any, b: any) => (a.rank ?? 99) - (b.rank ?? 99))
        : feedRanking
    ).map((e: any, i: number) => ({
        ...e,
        rank: e.rank ?? i + 1,
        name: e.name ?? e.nickname ?? '레이서',
        score: Math.round(e.progress ?? e.completionRate ?? 0),
    }));

    const avgProgress = ranked.length
        ? Math.round(ranked.reduce((s: number, e: any) => s + e.score, 0) / ranked.length)
        : 0;
    const activeMembers = ranked.filter((e: any) => e.score > 0).length || ranked.length;

    const trend = useMemo(() => {
        const days: { key: string; label: string; count: number }[] = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            days.push({ key: d.toISOString().slice(0, 10), label: DAY_LABEL[d.getDay()], count: 0 });
        }
        feeds.forEach((f: any) => {
            const k = String(f.checkinDate ?? '').slice(0, 10);
            const day = days.find((x) => x.key === k);
            if (day) day.count += 1;
        });
        const max = Math.max(1, ...days.map((d) => d.count));
        const step = CHART_W / 6;
        const points = days.map((d, i) => `${Math.round(i * step)},${Math.round(CHART_H - (d.count / max) * (CHART_H - 12) - 6)}`);
        return { days, points };
    }, [feeds]);

    const podium = ranked.slice(0, 3);
    const rest = ranked.slice(3);
    // 선 아래를 빛으로 채운다 — 선만 있으면 숫자가 아니라 장식으로 읽힌다
    const area = `0,${CHART_H} ${trend.points.join(' ')} ${CHART_W},${CHART_H}`;

    return (
        <View style={styles.wrap}>
            <Animated.View entering={rise(0)}>
                <Card>
                    <Text style={styles.cardTitle}>이번 주 요약</Text>
                    <View style={styles.metrics}>
                        <Metric value={`${avgProgress}%`} label="평균 진행률" hot />
                        <Metric value={`${activeMembers}`} unit="명" label="활동 멤버" />
                        <Metric value={`${feeds.length}`} unit="회" label="총 체크인" />
                    </View>
                </Card>
            </Animated.View>

            <Animated.View entering={rise(1)}>
                <Card>
                    <Text style={styles.cardTitle}>최근 7일 활동</Text>
                    <Svg width="100%" height={CHART_H + 22} viewBox={`-8 0 ${CHART_W + 16} ${CHART_H + 22}`}>
                        <Defs>
                            <LinearGradient id="crewTrendFill" x1="0" y1="0" x2="0" y2="1">
                                <Stop offset="0" stopColor={V4.red} stopOpacity="0.22" />
                                <Stop offset="1" stopColor={V4.coral} stopOpacity="0" />
                            </LinearGradient>
                        </Defs>
                        <Polygon points={area} fill="url(#crewTrendFill)" />
                        <Polyline points={trend.points.join(' ')} fill="none" stroke={V4.red} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                        {trend.points.map((p, i) => {
                            const [x, y] = p.split(',').map(Number);
                            const last = i === trend.points.length - 1;
                            return (
                                <Circle
                                    key={i}
                                    cx={x}
                                    cy={y}
                                    r={last ? 4.5 : 3}
                                    fill={last ? V4.red : V4.bg}
                                    stroke={V4.red}
                                    strokeWidth={2}
                                />
                            );
                        })}
                        {trend.days.map((d, i) => (
                            <SvgText
                                key={d.key}
                                x={Math.round(i * (CHART_W / 6))}
                                y={CHART_H + 16}
                                fontSize={11}
                                fill={i === trend.days.length - 1 ? V4.ink : V4.ink3}
                                textAnchor="middle"
                            >
                                {d.label}
                            </SvgText>
                        ))}
                    </Svg>
                </Card>
            </Animated.View>

            <Animated.View entering={rise(2)}>
                <Card>
                    <Text style={styles.cardTitle}>종합 순위</Text>
                    {ranked.length === 0 ? (
                        <Text style={styles.emptyText}>순위 데이터가 아직 없어요.</Text>
                    ) : (
                        <>
                            <View style={styles.podium}>
                                {podium[1] ? <PodiumCol entry={podium[1]} place={2} /> : <View style={styles.podCol} />}
                                {podium[0] ? <PodiumCol entry={podium[0]} place={1} /> : <View style={styles.podCol} />}
                                {podium[2] ? <PodiumCol entry={podium[2]} place={3} /> : <View style={styles.podCol} />}
                            </View>

                            {rest.map((e: any, i: number) => (
                                <Animated.View
                                    key={i}
                                    entering={rise(i + 3)}
                                    style={[styles.rankRow, i > 0 && styles.divider, e.isMe && styles.rankRowMe]}
                                >
                                    <Text style={styles.rankNum}>{e.rank ?? i + 4}</Text>
                                    <View style={styles.rankAvatar}><Text style={styles.rankInitial}>{(e.name ?? '?').slice(0, 1)}</Text></View>
                                    <Text style={styles.rankName} numberOfLines={1}>{e.name}</Text>
                                    <Text style={[styles.rankScore, e.isMe && { color: V4.red }]}>{e.score ?? 0}%</Text>
                                </Animated.View>
                            ))}
                        </>
                    )}
                </Card>
            </Animated.View>
        </View>
    );
}

function Metric({ value, unit, label, hot }: { value: string; unit?: string; label: string; hot?: boolean }) {
    return (
        <View style={styles.metric}>
            <View style={styles.metricRow}>
                <MorphText value={value} style={[styles.metricValue, hot && { color: V4.red }]} />
                {!!unit && <Text style={styles.metricUnit}>{unit}</Text>}
            </View>
            <Text style={styles.metricLabel}>{label}</Text>
        </View>
    );
}

/** 단상. 1등만 빨강이고 가운데가 한 칸 높다 — 2 · 3등은 회색으로 물러난다 */
function PodiumCol({ entry, place }: { entry: any; place: number }) {
    const name = entry.name ?? entry.nickname ?? '?';
    const top = place === 1;
    return (
        <View style={styles.podCol}>
            <View style={[styles.podAvatar, top && styles.podAvatarTop]}>
                <Text style={[styles.podInitial, top && styles.podInitialTop]}>{name.slice(0, 1)}</Text>
                <View style={[styles.podMedal, top && styles.podMedalTop]}>
                    <Text style={[styles.podMedalText, top && styles.podMedalTextTop]}>{place}</Text>
                </View>
            </View>
            <Text style={styles.podName} numberOfLines={1}>{name}</Text>
            <Text style={[styles.podScore, top && { color: V4.red }]}>
                {entry.score ?? Math.round(entry.progress ?? entry.completionRate ?? 0)}%
            </Text>
            <View style={[styles.podStep, { height: top ? 34 : place === 2 ? 22 : 14 }, top && styles.podStepTop]} />
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { gap: 12 },
    cardTitle: { ...T.h, color: V4.ink, marginBottom: 14 },

    metrics: { flexDirection: 'row', gap: 8 },
    metric: { flex: 1, backgroundColor: V4.surface, borderRadius: R4.md, paddingVertical: 14, alignItems: 'center', gap: 2 },
    metricRow: { flexDirection: 'row', alignItems: 'baseline', gap: 1 },
    metricValue: { ...T.num, fontSize: 22, lineHeight: 26, color: V4.ink },
    metricUnit: { ...T.small, color: V4.ink3 },
    metricLabel: { ...T.caption, color: V4.ink3 },

    emptyText: { ...T.body, color: V4.ink3, textAlign: 'center', paddingVertical: 10 },

    podium: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', marginBottom: 12 },
    podCol: { flex: 1, alignItems: 'center', gap: 3 },
    podAvatar: {
        width: 48, height: 48, borderRadius: 24, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center', marginBottom: 4,
    },
    podAvatarTop: { width: 60, height: 60, borderRadius: 30, backgroundColor: V4.redSoft },
    podInitial: { ...T.bodyB, color: V4.ink2 },
    podInitialTop: { ...T.h, color: V4.red },
    podMedal: {
        position: 'absolute', right: -2, bottom: -2,
        width: 20, height: 20, borderRadius: 10, backgroundColor: V4.ink,
        alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: V4.bg,
    },
    podMedalTop: { backgroundColor: V4.red },
    podMedalText: { ...T.caption, fontSize: 10, lineHeight: 12, color: V4.bg },
    podMedalTextTop: { color: V4.onRed },
    podName: { ...T.bodyB, fontSize: 14, color: V4.ink, maxWidth: '90%' },
    podScore: { ...T.caption, color: V4.ink3 },
    podStep: { alignSelf: 'stretch', marginHorizontal: 10, marginTop: 6, borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: V4.surface },
    podStepTop: { backgroundColor: V4.redTint },

    rankRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    rankRowMe: { backgroundColor: V4.redSoft, borderRadius: R4.md, paddingHorizontal: 10, marginHorizontal: -6 },
    rankNum: { width: 22, textAlign: 'center', ...T.bodyB, color: V4.ink3 },
    rankAvatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: V4.surface, alignItems: 'center', justifyContent: 'center' },
    rankInitial: { ...T.caption, color: V4.ink2 },
    rankName: { flex: 1, ...T.bodyB, fontSize: 14, color: V4.ink },
    rankScore: { ...T.bodyB, fontSize: 14, color: V4.ink2 },
});
