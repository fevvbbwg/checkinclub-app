import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Polyline, Text as SvgText } from 'react-native-svg';
import PixelIcon from '@components/pixel/PixelIcon';
import GlassView from '@components/common/GlassView';
import { useTheme } from '@/context/ThemeContext';

const HC = {
    red: '#E8192C',
    purple: '#1E3F94',
    text: '#183472',
    sub: '#6B7897',
    faint: '#9AA5BD',
    card: 'rgba(255,255,255,0.9)',
    cardBorder: 'rgba(255,255,255,0.95)',
};

const softShadow = {
    shadowColor: '#13285F',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.13,
    shadowRadius: 16,
    elevation: 3,
};

const DAY_LABEL = ['일', '월', '화', '수', '목', '금', '토'];
const CHART_W = 300;
const CHART_H = 90;

export default function CrewAnalysisTab2(props: any) {
    const { isDark } = useTheme();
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

    return (
        <View>
            <GlassView style={[styles.card, softShadow]}>
                <Text style={styles.cardTitle}>이번 주 분석 요약</Text>
                <View style={styles.metrics}>
                    <Metric value={`${avgProgress}%`} label="평균 진행률" />
                    <Metric value={`${activeMembers}명`} label="활동 멤버" />
                    <Metric value={`${feeds.length}회`} label="총 체크인" />
                </View>
            </GlassView>

            <GlassView style={[styles.card, softShadow]}>
                <Text style={styles.cardTitle}>활동 추이 (최근 7일)</Text>
                <Svg width="100%" height={CHART_H + 22} viewBox={`0 0 ${CHART_W} ${CHART_H + 22}`}>
                    <Polyline points={trend.points.join(' ')} fill="none" stroke={HC.red} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                    {trend.points.map((p, i) => {
                        const [x, y] = p.split(',').map(Number);
                        return <Circle key={i} cx={x} cy={y} r={3} fill={HC.red} />;
                    })}
                    {trend.days.map((d, i) => (
                        <SvgText key={d.key} x={Math.round(i * (CHART_W / 6))} y={CHART_H + 16} fontSize={10} fill={isDark ? '#9B9182' : '#9AA5BD'} textAnchor="middle">{d.label}</SvgText>
                    ))}
                </Svg>
            </GlassView>

            <GlassView style={[styles.card, softShadow]}>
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
                            <View key={i} style={[styles.rankRow, e.isMe && styles.rankRowMe]}>
                                <Text style={styles.rankNum}>{e.rank ?? i + 4}</Text>
                                <View style={styles.rankAvatar}><Text style={styles.rankInitial}>{(e.name ?? '?').slice(0, 1)}</Text></View>
                                <Text style={styles.rankName} numberOfLines={1}>{e.name}</Text>
                                <Text style={styles.rankScore}>{e.score ?? 0}%</Text>
                            </View>
                        ))}
                    </>
                )}
            </GlassView>
        </View>
    );
}

function Metric({ value, label }: { value: string; label: string }) {
    return (
        <GlassView style={styles.metric}>
            <Text style={styles.metricValue}>{value}</Text>
            <Text style={styles.metricLabel}>{label}</Text>
        </GlassView>
    );
}

function PodiumCol({ entry, place }: { entry: any; place: number }) {
    const colors: Record<number, string> = { 1: '#FFCB52', 2: '#C7D5F1', 3: '#E0A878' };
    const name = entry.name ?? entry.nickname ?? '?';
    return (
        <View style={styles.podCol}>
            <View style={[styles.podMedal, { backgroundColor: colors[place] }]}><Text style={styles.podMedalText}>{place}</Text></View>
            <View style={[styles.podAvatar, place === 1 && styles.podAvatarTop]}>
                <Text style={styles.podInitial}>{name.slice(0, 1)}</Text>
            </View>
            <Text style={styles.podName} numberOfLines={1}>{name}</Text>
            <Text style={styles.podScore}>{entry.score ?? Math.round(entry.progress ?? entry.completionRate ?? 0)}%</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: { backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 22, padding: 18, marginBottom: 14 },
    cardTitle: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginBottom: 14 },

    metrics: { flexDirection: 'row', gap: 8 },
    metric: { flex: 1, backgroundColor: 'rgba(255, 255, 255, 0.24)', borderRadius: 18, paddingVertical: 14, alignItems: 'center' },
    metricValue: { fontSize: 12, fontFamily: 'Mona', color: HC.text },
    metricLabel: { fontSize: 12, color: HC.faint, fontFamily: 'Mona', marginTop: 3 },

    emptyText: { fontSize: 12, color: HC.sub, fontFamily: 'Mona', textAlign: 'center', paddingVertical: 10 },

    podium: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', marginBottom: 8 },
    podCol: { flex: 1, alignItems: 'center', gap: 4 },
    podMedal: { width: 20, height: 20, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    podMedalText: { fontSize: 12, fontFamily: 'Mona', color: '#fff' },
    podAvatar: { width: 46, height: 46, borderRadius: 22, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center' },
    podAvatarTop: { width: 56, height: 56, borderRadius: 26, backgroundColor: '#FFECEF' },
    podInitial: { fontSize: 12, fontFamily: 'Mona', color: HC.purple },
    podName: { fontSize: 12, fontFamily: 'Mona', color: HC.text, marginTop: 2 },
    podScore: { fontSize: 12, color: HC.red, fontFamily: 'Mona' },

    rankRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1.5, borderTopColor: '#EFF3FB' },
    rankRowMe: { backgroundColor: '#F5F7FC', borderRadius: 18, paddingHorizontal: 10, marginHorizontal: -4 },
    rankNum: { width: 22, textAlign: 'center', fontSize: 12, fontFamily: 'Mona', color: HC.faint },
    rankAvatar: { width: 34, height: 34, borderRadius: 20, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center' },
    rankInitial: { fontSize: 12, fontFamily: 'Mona', color: HC.purple },
    rankName: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: HC.text },
    rankScore: { fontSize: 12, fontFamily: 'Mona', color: HC.red },
});
