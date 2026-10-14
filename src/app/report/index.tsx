import React, { useMemo, useState } from 'react';
import { ActivityIndicator, ActionSheetIOS, Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useReports } from '@hooks/report/useReports';
import { ReportSummary } from '@/types/report';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Chip from '@components/v4/Chip';
import Button from '@components/v4/Button';
import Aura from '@components/v4/Aura';
import IconButton from '@components/v4/IconButton';
import Supervisor from '@components/supervisor/Supervisor';
import { useSupervisor } from '@/context/SupervisorContext';
import { R4, T, V4 } from '@/constants/v4';

const rise = (i: number) => FadeInDown.delay(60 + Math.min(i, 8) * 60).springify().damping(18).stiffness(170);

type Filter = 'ALL' | 'WEEKLY' | 'RACE' | 'PINNED';

const FILTERS: { key: Filter; label: string }[] = [
    { key: 'ALL', label: '전체' },
    { key: 'WEEKLY', label: '주간' },
    { key: 'RACE', label: '완주' },
    { key: 'PINNED', label: '고정' },
];

function fmt(s: string) {
    return s.slice(5, 10).replace('-', '.');
}

function monthKey(s: string) {
    return `${s.slice(0, 4)}년 ${Number(s.slice(5, 7))}월`;
}

function todayKst() {
    return new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** 주간 리포트들의 달성률 — 오래된 것부터 왼쪽에. 지금 진행 중인 주만 빨강 */
function Trend({ reports }: { reports: ReportSummary[] }) {
    const weeks = reports
        .filter((r) => r.type === 'WEEKLY')
        .slice(0, 8)
        .reverse();
    if (weeks.length < 2) return null;

    const last = weeks[weeks.length - 1];
    const prev = weeks[weeks.length - 2];
    const delta = last.completionRate - prev.completionRate;

    return (
        <Card padding={18}>
            <View style={styles.trendHead}>
                <Text style={styles.trendLabel}>주간 달성률 흐름</Text>
                <Text style={[styles.trendDelta, delta > 0 && { color: V4.red }]}>
                    {delta > 0 ? '▲' : delta < 0 ? '▼' : '–'} {Math.abs(delta)}%p
                </Text>
            </View>
            <View style={styles.trendBars}>
                {weeks.map((w, i) => {
                    const on = i === weeks.length - 1;
                    return (
                        <View key={w.reportId} style={styles.trendCol}>
                            <View style={styles.trendTrack}>
                                <View
                                    style={[
                                        styles.trendFill,
                                        { height: `${Math.max(4, Math.min(w.completionRate, 100))}%` },
                                        on && { backgroundColor: V4.red },
                                    ]}
                                />
                            </View>
                            <Text style={[styles.trendX, on && { color: V4.ink }]}>{fmt(w.periodStart)}</Text>
                        </View>
                    );
                })}
            </View>
        </Card>
    );
}

function ReportCard({
    report,
    index,
    onMore,
}: {
    report: ReportSummary;
    index: number;
    onMore: (r: ReportSummary) => void;
}) {
    const race = report.type === 'RACE';
    const live = !race && report.periodEnd >= todayKst();

    return (
        <Animated.View entering={rise(index)} layout={LinearTransition.springify().damping(18)}>
            <Card onPress={() => router.push({ pathname: '/report/[reportId]', params: { reportId: String(report.reportId) } })}>
                <View style={styles.cardHead}>
                    <View style={[styles.disc, race && styles.discRed]}>
                        <Ionicons name={race ? 'flag' : 'sparkles'} size={17} color={race ? V4.red : V4.ink2} />
                    </View>
                    <View style={styles.flex}>
                        <View style={styles.metaRow}>
                            <Text style={styles.meta}>
                                {race ? '완주 리포트' : '주간 리포트'} · {fmt(report.periodStart)} – {fmt(report.periodEnd)}
                            </Text>
                            {live && <Text style={styles.live}>진행 중</Text>}
                        </View>
                        <View style={styles.titleRow}>
                            {report.pinned && <Ionicons name="pin" size={13} color={V4.red} />}
                            <Text style={[styles.cardTitle, styles.flex]} numberOfLines={1}>{report.title}</Text>
                        </View>
                    </View>
                    <View style={styles.rateBox}>
                        <Text style={styles.rate}>{report.completionRate}</Text>
                        <Text style={styles.rateUnit}>%</Text>
                    </View>
                    <IconButton icon="ellipsis-horizontal" size={32} color={V4.ink3} onPress={() => onMore(report)} />
                </View>

                {!!report.personaName && (
                    <View style={styles.persona}>
                        <Text style={styles.personaText}>{report.personaName}</Text>
                    </View>
                )}
                {!!report.headline && (
                    <Text style={styles.headline} numberOfLines={2}>{report.headline}</Text>
                )}
                {!report.read && <View style={styles.unread} />}
            </Card>
        </Animated.View>
    );
}

export default function ReportArchiveScreen() {
    const { reports, loading, generating, reload, generateWeekly, togglePin, remove } = useReports();
    const { supervisor } = useSupervisor();
    const [filter, setFilter] = useState<Filter>('ALL');

    const unread = reports.filter((r) => !r.read).length;
    const counts: Record<Filter, number> = {
        ALL: reports.length,
        WEEKLY: reports.filter((r) => r.type === 'WEEKLY').length,
        RACE: reports.filter((r) => r.type === 'RACE').length,
        PINNED: reports.filter((r) => r.pinned).length,
    };

    // 고정한 리포트는 '전체'에서 맨 위에 따로 모은다. 나머지는 달별로
    const { pinned, groups } = useMemo(() => {
        const shown = reports.filter((r) =>
            filter === 'ALL' ? true : filter === 'PINNED' ? r.pinned : r.type === filter
        );
        const top = filter === 'ALL' ? shown.filter((r) => r.pinned) : [];
        const rest = filter === 'ALL' ? shown.filter((r) => !r.pinned) : shown;
        const map = new Map<string, ReportSummary[]>();
        rest.forEach((r) => {
            const k = monthKey(r.periodEnd);
            map.set(k, [...(map.get(k) ?? []), r]);
        });
        return { pinned: top, groups: Array.from(map.entries()) };
    }, [reports, filter]);

    const onGenerate = async () => {
        const detail = await generateWeekly();
        if (detail) {
            router.push({ pathname: '/report/[reportId]', params: { reportId: String(detail.summary.reportId) } });
        } else {
            Alert.alert('리포트를 만들지 못했어요', '잠시 후 다시 시도해 주세요.');
        }
    };

    const onMore = (r: ReportSummary) => {
        const pinLabel = r.pinned ? '고정 해제' : '맨 위에 고정';
        const confirmDelete = () =>
            Alert.alert('리포트를 삭제할까요?', '삭제한 리포트는 되돌릴 수 없어요.', [
                { text: '취소', style: 'cancel' },
                { text: '삭제', style: 'destructive', onPress: () => remove(r.reportId) },
            ]);

        if (Platform.OS === 'ios') {
            ActionSheetIOS.showActionSheetWithOptions(
                { options: [pinLabel, '삭제', '취소'], destructiveButtonIndex: 1, cancelButtonIndex: 2, title: r.title },
                (i) => {
                    if (i === 0) togglePin(r.reportId);
                    if (i === 1) confirmDelete();
                }
            );
        } else {
            Alert.alert(r.title, undefined, [
                { text: pinLabel, onPress: () => togglePin(r.reportId) },
                { text: '삭제', style: 'destructive', onPress: confirmDelete },
                { text: '취소', style: 'cancel' },
            ]);
        }
    };

    let index = 0;

    return (
        <Screen
            showBack
            aura
            title="퍼스널 리포트"
            subtitle={reports.length > 0 ? `${reports.length}개 보관 중${unread > 0 ? ` · 새 리포트 ${unread}개` : ''}` : 'AI 감독관의 분석 노트'}
            refreshing={loading && reports.length > 0}
            onRefresh={reload}
        >
            <Animated.View entering={rise(0)}>
                <Card tone="red" padding={20} style={styles.hero}>
                    <Aura height={200} strength={0.7} fade={null} />
                    <View style={styles.heroTop}>
                        <View style={styles.flex}>
                            <View style={styles.heroHead}>
                                <Ionicons name="sparkles" size={14} color={V4.red} />
                                <Text style={styles.heroEyebrow}>AI 감독관 {supervisor.name}</Text>
                            </View>
                            <Text style={styles.heroTitle}>이번 주의 나를{'\n'}분석해 드릴게요</Text>
                        </View>
                        {/* 리포트를 쓰는 동안엔 감독관이 들뜬다 */}
                        <Supervisor config={supervisor} size={92} mood={generating ? 'cheer' : 'idle'} glow={generating ? 1 : 0.5} />
                    </View>
                    <Text style={styles.heroSub}>
                        월요일부터 오늘까지의 체크인으로 유형 · 강점 · 약점 · 처방을 정리해요. 매주 월요일 아침엔 지난주 리포트가 자동으로 도착해요.
                    </Text>
                    <Button
                        label={generating ? 'AI가 리포트를 쓰는 중...' : '이번 주 리포트 받기'}
                        icon={generating ? undefined : 'document-text-outline'}
                        loading={generating}
                        onPress={onGenerate}
                        style={styles.heroBtn}
                    />
                </Card>
            </Animated.View>

            <Animated.View entering={rise(1)}>
                <Trend reports={reports} />
            </Animated.View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterRow}
                style={styles.filterScroll}
            >
                {FILTERS.map((f) => (
                    <Chip key={f.key} label={f.label} count={counts[f.key]} active={filter === f.key} onPress={() => setFilter(f.key)} />
                ))}
            </ScrollView>

            {loading && reports.length === 0 ? (
                <View style={styles.center}><ActivityIndicator color={V4.red} /></View>
            ) : pinned.length === 0 && groups.length === 0 ? (
                <Card style={styles.empty}>
                    <Ionicons name="document-text-outline" size={30} color={V4.ink4} />
                    <Text style={styles.emptyTitle}>
                        {filter === 'PINNED' ? '고정한 리포트가 없어요' : '아직 받은 리포트가 없어요'}
                    </Text>
                    <Text style={styles.emptySub}>
                        {filter === 'PINNED'
                            ? '다시 보고 싶은 리포트를 ··· 에서 고정해 보세요'
                            : '레이스가 끝나면 완주 리포트가, 매주 월요일엔 주간 리포트가 쌓여요'}
                    </Text>
                </Card>
            ) : (
                <>
                    {pinned.length > 0 && (
                        <>
                            <Text style={styles.section}>고정한 리포트</Text>
                            {pinned.map((r) => <ReportCard key={r.reportId} report={r} index={index++} onMore={onMore} />)}
                        </>
                    )}
                    {groups.map(([month, list]) => (
                        <React.Fragment key={month}>
                            <Text style={styles.section}>{month}</Text>
                            {list.map((r) => <ReportCard key={r.reportId} report={r} index={index++} onMore={onMore} />)}
                        </React.Fragment>
                    ))}
                </>
            )}
        </Screen>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    center: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },

    hero: { overflow: 'hidden' },
    heroTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    heroHead: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    heroEyebrow: { ...T.caption, color: V4.red },
    heroTitle: { ...T.title, fontSize: 24, lineHeight: 31, color: V4.ink, marginTop: 10 },
    heroSub: { ...T.small, color: V4.ink2, marginTop: 8 },
    heroBtn: { marginTop: 18 },

    trendHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    trendLabel: { ...T.small, color: V4.ink3 },
    trendDelta: { ...T.caption, color: V4.ink3 },
    trendBars: { flexDirection: 'row', gap: 8, marginTop: 14, height: 96 },
    trendCol: { flex: 1, alignItems: 'center', gap: 6 },
    trendTrack: {
        flex: 1, width: '100%', maxWidth: 22, borderRadius: R4.sm,
        backgroundColor: V4.surface, justifyContent: 'flex-end', overflow: 'hidden',
    },
    trendFill: { width: '100%', borderRadius: R4.sm, backgroundColor: V4.ink4 },
    trendX: { ...T.caption, fontSize: 10, color: V4.ink3 },

    filterScroll: { marginHorizontal: -20 },
    filterRow: { paddingHorizontal: 20, gap: 8 },

    section: { ...T.h, color: V4.ink, marginTop: 6 },

    cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    disc: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    discRed: { backgroundColor: V4.redSoft },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    meta: { ...T.caption, color: V4.ink3 },
    live: {
        ...T.caption, fontSize: 10, color: V4.red, backgroundColor: V4.redSoft,
        borderRadius: R4.full, paddingHorizontal: 6, paddingVertical: 1, overflow: 'hidden',
    },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
    cardTitle: { ...T.bodyB, color: V4.ink },
    rateBox: { flexDirection: 'row', alignItems: 'baseline' },
    rate: { ...T.num, fontSize: 22, lineHeight: 26, color: V4.ink },
    rateUnit: { ...T.small, color: V4.ink3, marginLeft: 1 },

    persona: {
        alignSelf: 'flex-start', marginTop: 12,
        backgroundColor: V4.surface, borderRadius: R4.full, paddingHorizontal: 10, paddingVertical: 4,
    },
    personaText: { ...T.caption, color: V4.ink2 },
    headline: { ...T.small, color: V4.ink2, marginTop: 8 },
    unread: {
        position: 'absolute', top: 14, left: 14,
        width: 8, height: 8, borderRadius: 4, backgroundColor: V4.red,
    },

    empty: { alignItems: 'center', gap: 8, paddingVertical: 36 },
    emptyTitle: { ...T.bodyB, color: V4.ink, marginTop: 4 },
    emptySub: { ...T.small, color: V4.ink3, textAlign: 'center' },
});
