import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import CoachBrief from '@components/coach/CoachBrief';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import { computeInsights, DOW_LABELS } from '@utils/checkinInsights';
import type { CheckInFeedItem } from '@/types/goal';
import { T, V4 } from '@/constants/v4';

const PLOT_H = 96;

/** 막대를 누르면 그 값이 제목 줄에 나온다. 평소엔 강조할 막대 하나의 값만 보인다 */
function Bars({
    title,
    data,
    highlight,
    unit,
}: {
    title: string;
    data: { label: string; count: number }[];
    highlight: number;
    unit: string;
}) {
    const [picked, setPicked] = useState<number | null>(null);
    const on = picked ?? highlight;
    const max = Math.max(1, ...data.map((d) => d.count));

    return (
        <Card>
            <View style={styles.barHead}>
                <Text style={styles.cardTitle}>{title}</Text>
                <Text style={styles.barValue}>
                    {data[on]?.label} · {data[on]?.count}{unit}
                </Text>
            </View>
            <View style={styles.plot} accessibilityLabel={`${title}: ${data.map((d) => `${d.label} ${d.count}${unit}`).join(', ')}`}>
                {data.map((d, i) => (
                    <Pressable key={d.label} onPress={() => setPicked(i)} style={styles.col}>
                        <View style={styles.colPlot}>
                            <View
                                style={[
                                    styles.bar,
                                    { height: d.count === 0 ? 3 : Math.max(6, (d.count / max) * PLOT_H) },
                                    i === on ? styles.barOn : styles.barOff,
                                ]}
                            />
                        </View>
                        <Text style={[styles.colLabel, i === on && styles.colLabelOn]} numberOfLines={1}>{d.label}</Text>
                    </Pressable>
                ))}
            </View>
        </Card>
    );
}

/** 통계의 맨 위 — 숫자를 나열하기 전에 감독관이 읽어 준 한 문단과 핵심 수치부터 */
export default function CheckInInsights({ items }: { items: CheckInFeedItem[] }) {
    const s = useMemo(() => computeInsights(items), [items]);
    const diff = s.thisWeek - s.lastWeek;
    const dow = DOW_LABELS.map((label, i) => ({ label, count: s.byDow[i] }));

    return (
        <View style={styles.stack}>
            <CoachBrief
                compact
                line={s.line}
                mood={s.thisWeek > 0 ? 'happy' : 'idle'}
                actionLabel="AI 코치와 상의하기"
                actionIcon="chatbubble-ellipses-outline"
                onAction={() => router.push('/aiChat/AIChattingScreen' as any)}
            />

            <Card>
                <Text style={styles.heroLabel}>최근 30일 중 실천한 날</Text>
                <View style={styles.heroRow}>
                    <Text style={styles.heroNum}>{s.activeDays30}</Text>
                    <Text style={styles.heroUnit}>일 · {s.rate30}%</Text>
                </View>
                <View style={styles.kpis}>
                    <View style={styles.kpi}>
                        <Text style={styles.kpiLabel}>이번 주</Text>
                        <Text style={styles.kpiValue}>{s.thisWeek}회</Text>
                        <Text style={styles.kpiSub}>
                            {diff === 0 ? '지난주와 같아요' : `지난주보다 ${Math.abs(diff)}회 ${diff > 0 ? '더' : '덜'}`}
                        </Text>
                    </View>
                    <View style={styles.kpiLine} />
                    <View style={styles.kpi}>
                        <Text style={styles.kpiLabel}>연속</Text>
                        <Text style={styles.kpiValue}>{s.streak}일</Text>
                        <Text style={styles.kpiSub}>총 {s.total}회 체크인</Text>
                    </View>
                </View>
            </Card>

            <Bars title="주간 체크인" data={s.weeks} highlight={s.weeks.length - 1} unit="회" />
            <Bars title="요일별 체크인" data={dow} highlight={s.bestDow} unit="회" />

            <Press scale={0.98} onPress={() => router.push('/report' as any)} style={styles.report}>
                <Ionicons name="document-text-outline" size={18} color={V4.ink2} />
                <Text style={styles.reportText}>퍼스널 리포트에서 자세히 보기</Text>
                <Ionicons name="chevron-forward" size={16} color={V4.ink4} />
            </Press>
        </View>
    );
}

const styles = StyleSheet.create({
    stack: { gap: 12 },
    cardTitle: { ...T.h, color: V4.ink },

    heroLabel: { ...T.small, color: V4.ink3 },
    heroRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 4 },
    heroNum: { ...T.numLg, color: V4.ink, fontVariant: ['tabular-nums'] },
    heroUnit: { ...T.h, color: V4.ink3 },

    kpis: {
        flexDirection: 'row', marginTop: 16, paddingTop: 14,
        borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line,
    },
    kpi: { flex: 1, gap: 2 },
    kpiLine: { width: StyleSheet.hairlineWidth, backgroundColor: V4.line, marginHorizontal: 14 },
    kpiLabel: { ...T.caption, color: V4.ink3 },
    kpiValue: { ...T.num, fontSize: 24, lineHeight: 30, color: V4.ink, fontVariant: ['tabular-nums'] },
    kpiSub: { ...T.small, color: V4.ink3 },

    barHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginBottom: 14 },
    barValue: { ...T.small, color: V4.ink2, fontVariant: ['tabular-nums'] },
    plot: { flexDirection: 'row', gap: 2 },
    col: { flex: 1, alignItems: 'center', gap: 6 },
    colPlot: { height: PLOT_H, justifyContent: 'flex-end', alignItems: 'center', alignSelf: 'stretch' },
    bar: { width: '62%', maxWidth: 22, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
    barOn: { backgroundColor: V4.red },
    barOff: { backgroundColor: V4.surface2 },
    colLabel: { ...T.caption, fontSize: 11, color: V4.ink3 },
    colLabelOn: { color: V4.ink },

    report: {
        flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52,
        paddingHorizontal: 16, borderRadius: 16, borderCurve: 'continuous', backgroundColor: V4.surface,
    },
    reportText: { flex: 1, ...T.bodyB, color: V4.ink },
});
