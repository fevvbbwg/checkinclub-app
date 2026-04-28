import React, { useMemo, useState } from 'react';
import {
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Line, Path } from 'react-native-svg';
import AnimatedRaceCar from '@/components/character/AnimatedRaceCar';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';
import { AIDesignHistoryItem, CheckInFeedItem, GoalHeatmapResponse } from '@/types/goal';

const GOLD          = '#D4A017';
const TRACK_GOLD    = '#E8A820';
const TRACK_FUTURE  = '#252525';
const COMPLETED_ST  = ['COMPLETED', 'VERIFIED', 'APPROVED'];

type DayStatus = 'completed' | 'partial' | 'missed' | 'today' | 'future' | 'empty';

interface DayNode {
    type: 'day';
    date: string;
    status: DayStatus;
    completionRate: number;
    checkIns: CheckInFeedItem[];
    isToday: boolean;
    isFuture: boolean;
}

interface AINode {
    type: 'ai';
    item: AIDesignHistoryItem;
    courseIndex: number;
}

type TrackNode = DayNode | AINode;

interface Props {
    heatmap: GoalHeatmapResponse | null;
    feedItems: CheckInFeedItem[];
    aiHistory: AIDesignHistoryItem[];
    completionRate: number;
}

const STATUS_COLOR: Record<DayStatus, string> = {
    completed: '#22C55E', partial: '#F59E0B', missed: '#EF4444',
    today: GOLD, future: '#2E2E2E', empty: '#2A2A2A',
};
const STATUS_LABEL: Record<DayStatus, string> = {
    completed: '완주', partial: '부분', missed: '미완주',
    today: '진행중', future: '', empty: '',
};

const toFullUrl = (url?: string | null) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    const base = process.env.EXPO_PUBLIC_API_URL ?? '';
    const path = url.startsWith('/') ? url : `/images/checkins/${url}`;
    return base + path.replace(/^\/uploads\//, '/images/');
};

function TrackFork() {
    return (
        <Svg width={36} height={44} style={{ alignSelf: 'center' }}>
            <Line x1={18} y1={0}  x2={18} y2={12} stroke={TRACK_GOLD} strokeWidth={3} strokeLinecap="round" />
            <Path d="M18,12 Q8,24 8,34"  stroke="#444"      strokeWidth={2}   fill="none" strokeDasharray="3,3" strokeLinecap="round" />
            <Path d="M18,12 Q28,24 28,34" stroke={TRACK_GOLD} strokeWidth={2.5} fill="none" strokeLinecap="round" />
            <Line x1={28} y1={34} x2={18} y2={44} stroke={TRACK_GOLD} strokeWidth={2.5} strokeLinecap="round" />
            <Line x1={5} y1={30} x2={11} y2={38} stroke="#EF4444" strokeWidth={1.5} strokeLinecap="round" />
            <Line x1={11} y1={30} x2={5}  y2={38} stroke="#EF4444" strokeWidth={1.5} strokeLinecap="round" />
        </Svg>
    );
}

function CheckInDetailCard({ item }: { item: CheckInFeedItem }) {
    const done     = COMPLETED_ST.includes(item.status) || (item.distanceEarned ?? 0) > 0;
    const imgUrl   = toFullUrl(item.proofImageUrl);
    const statusC  = done ? '#22C55E' : '#EF4444';

    return (
        <View style={detail.card}>
            <View style={detail.headerRow}>
                <Ionicons name={done ? 'checkmark-circle' : 'close-circle'} size={15} color={statusC} />
                <Text style={detail.title} numberOfLines={1}>{item.actionTitle}</Text>
                {(item.distanceEarned ?? 0) > 0 && (
                    <View style={detail.distBadge}>
                        <Text style={detail.distText}>+{item.distanceEarned}m</Text>
                    </View>
                )}
            </View>

            {!!imgUrl && (
                <Image
                    source={{ uri: imgUrl }}
                    style={detail.photo}
                    resizeMode="cover"
                />
            )}

            {!!item.note && (
                <View style={detail.noteRow}>
                    <Ionicons name="chatbubble-ellipses-outline" size={12} color="#888" />
                    <Text style={detail.noteText}>{item.note}</Text>
                </View>
            )}

            {!!item.aiFeedback && (
                <View style={detail.feedbackBox}>
                    <View style={detail.feedbackHeader}>
                        <Ionicons name="sparkles" size={11} color={GOLD} />
                        <Text style={detail.feedbackLabel}>감독관 피드백</Text>
                    </View>
                    <Text style={detail.feedbackText}>{item.aiFeedback}</Text>
                </View>
            )}
        </View>
    );
}

function AIDetailModal({ node, onClose }: { node: AINode; onClose: () => void }) {
    const { item } = node;
    return (
        <Modal visible transparent animationType="slide" onRequestClose={onClose}>
            <View style={modal.overlay}>
                <View style={modal.sheet}>
                    <View style={modal.handle} />
                    <View style={modal.topRow}>
                        <CheckinCarCharacter emotion="instruct" width={60} height={60} />
                        <View style={{ flex: 1 }}>
                            <View style={modal.aiChip}>
                                <Text style={modal.aiChipText}>AI 코스 재설계 #{node.courseIndex}</Text>
                            </View>
                            <Text style={modal.rateText}>{Math.round(item.completionRateAtTime)}% 구간에서 개입</Text>
                        </View>
                    </View>
                    <ScrollView showsVerticalScrollIndicator={false} style={{ marginTop: 12 }}>
                        {!!item.triggerReason   && <Block title="발동 사유"      body={item.triggerReason}   color={GOLD}     />}
                        {!!item.failureSummary  && <Block title="이전 실패 요약" body={item.failureSummary}  color="#EF4444"  />}
                        {!!item.designReason    && <Block title="재설계 이유"    body={item.designReason}    color="#A855F7"  />}
                    </ScrollView>
                    <TouchableOpacity style={modal.closeBtn} onPress={onClose}>
                        <Text style={modal.closeBtnText}>닫기</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

function Block({ title, body, color }: { title: string; body: string; color: string }) {
    return (
        <View style={modal.block}>
            <Text style={[modal.blockTitle, { color }]}>{title}</Text>
            <Text style={modal.blockBody}>{body}</Text>
        </View>
    );
}

export default function VerticalRaceTrack({ heatmap, feedItems, aiHistory, completionRate }: Props) {
    const today = new Date().toISOString().slice(0, 10);
    const [expandedKey, setExpandedKey] = useState<string | null>(null);
    const [aiModal, setAIModal]         = useState<AINode | null>(null);

    const toggle = (key: string) => setExpandedKey(prev => prev === key ? null : key);

    const timeline = useMemo<TrackNode[]>(() => {
        const sortedDays = [...(heatmap?.days ?? [])].sort((a, b) => a.date.localeCompare(b.date));
        const sortedAI   = [...aiHistory].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        const nodes: TrackNode[] = [];
        let aiIdx = 0, courseIndex = 0;

        for (const day of sortedDays) {
            while (aiIdx < sortedAI.length && sortedAI[aiIdx].createdAt.slice(0, 10) <= day.date) {
                courseIndex++;
                nodes.push({ type: 'ai', item: sortedAI[aiIdx], courseIndex });
                aiIdx++;
            }
            const checkIns = feedItems.filter(f => f.checkinDate === day.date);
            const isFuture = day.date > today;
            const isToday  = day.date === today;
            let status: DayStatus;
            if      (isFuture)                       status = 'future';
            else if (isToday)                        status = day.completionRate >= 100 ? 'completed' : 'today';
            else if (day.totalTaskCount === 0)       status = 'empty';
            else if (day.completionRate >= 100)      status = 'completed';
            else if (day.completionRate > 0)         status = 'partial';
            else                                     status = 'missed';
            nodes.push({ type: 'day', date: day.date, status, completionRate: day.completionRate, checkIns, isToday, isFuture });
        }
        while (aiIdx < sortedAI.length) {
            courseIndex++;
            nodes.push({ type: 'ai', item: sortedAI[aiIdx], courseIndex });
            aiIdx++;
        }
        return nodes;
    }, [heatmap, feedItems, aiHistory, today]);

    const currentIdx = (() => {
        for (let i = timeline.length - 1; i >= 0; i--) {
            const n = timeline[i];
            if (n.type === 'day' && !(n as DayNode).isFuture) return i;
        }
        return -1;
    })();

    const renderNode = (node: TrackNode, idx: number) => {
        const isBeyond = idx > currentIdx;

        if (node.type === 'ai') {
            return (
                <View key={`ai-${idx}`}>
                    <TrackFork />
                    <TouchableOpacity style={styles.aiCard} onPress={() => setAIModal(node)} activeOpacity={0.85}>
                        <View style={styles.aiSpeechTip} />
                        <View style={styles.aiInner}>
                            <CheckinCarCharacter emotion="instruct" width={48} height={48} />
                            <View style={{ flex: 1 }}>
                                <View style={styles.aiTopRow}>
                                    <View style={styles.aiChip}>
                                        <Ionicons name="git-branch-outline" size={10} color="#A855F7" />
                                        <Text style={styles.aiChipText}>코스 재설계 #{node.courseIndex}</Text>
                                    </View>
                                    <Text style={styles.aiRate}>{Math.round(node.item.completionRateAtTime)}%</Text>
                                </View>
                                <Text style={styles.aiReason} numberOfLines={2}>
                                    {node.item.triggerReason || '새로운 코스로 재설계했어요!'}
                                </Text>
                                <Text style={styles.aiTap}>탭해서 상세보기 →</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                    <View style={styles.newCourseRow}>
                        <View style={styles.ncLine} />
                        <View style={styles.ncBadge}>
                            <Ionicons name="flag" size={9} color="#A855F7" />
                            <Text style={styles.ncText}>새 코스 시작</Text>
                        </View>
                        <View style={styles.ncLine} />
                    </View>
                </View>
            );
        }

        const day      = node as DayNode;
        const color    = STATUS_COLOR[day.status];
        const trackC   = isBeyond ? TRACK_FUTURE : TRACK_GOLD;
        const isCarPos = idx === currentIdx;
        const key      = `day-${day.date}`;
        const isOpen   = expandedKey === key;
        const mmdd     = day.date.slice(5).replace('-', '/');
        const canOpen  = !day.isFuture && day.checkIns.length > 0;

        return (
            <View key={key}>
                <TouchableOpacity
                    style={styles.dayRow}
                    onPress={() => canOpen && toggle(key)}
                    activeOpacity={canOpen ? 0.75 : 1}
                >
                    <Text style={[
                        styles.dateText,
                        { color: day.isToday ? GOLD : day.isFuture ? '#282828' : '#666' },
                        day.isToday && { fontWeight: '700' },
                    ]}>
                        {mmdd}
                    </Text>

                    <View style={styles.trackCol}>
                        <View style={[styles.seg, { backgroundColor: trackC, opacity: isBeyond ? 0.35 : 1 }]} />
                        {isCarPos ? (
                            <View style={styles.carSlot}>
                                <AnimatedRaceCar color="#FF4D6D" width={68} />
                            </View>
                        ) : (
                            <View style={[styles.node, {
                                borderColor: day.isFuture ? '#262626' : color,
                                backgroundColor: day.isFuture ? '#111' : color + '1E',
                            }]}>
                                {!day.isFuture && (
                                    <Ionicons
                                        name={
                                            day.status === 'completed' ? 'checkmark' :
                                            day.status === 'missed'    ? 'close' :
                                            day.status === 'partial'   ? 'remove' :
                                            day.status === 'today'     ? 'time-outline' : 'ellipse-outline'
                                        }
                                        size={11} color={color}
                                    />
                                )}
                            </View>
                        )}
                        <View style={[styles.seg, { backgroundColor: isBeyond ? TRACK_FUTURE : TRACK_GOLD, opacity: isBeyond ? 0.25 : 1 }]} />
                    </View>

                    <View style={styles.infoCol}>
                        {isCarPos && (
                            <View style={[styles.nowBadge, { borderColor: GOLD + '55', backgroundColor: GOLD + '15' }]}>
                                <Text style={[styles.nowText, { color: GOLD }]}>NOW</Text>
                            </View>
                        )}
                        {!day.isFuture && !isCarPos && !!STATUS_LABEL[day.status] && (
                            <View style={[styles.statusChip, { borderColor: color + '55', backgroundColor: color + '12' }]}>
                                <Text style={[styles.statusText, { color }]}>
                                    {STATUS_LABEL[day.status]}
                                    {day.status === 'partial' ? ` ${Math.round(day.completionRate)}%` : ''}
                                </Text>
                            </View>
                        )}
                        {day.isFuture && (
                            <Text style={styles.futureText}>예정</Text>
                        )}
                        {canOpen && (
                            <Ionicons
                                name={isOpen ? 'chevron-up' : 'chevron-down'}
                                size={12} color="#444"
                                style={{ marginTop: 4 }}
                            />
                        )}
                    </View>
                </TouchableOpacity>

                {isOpen && (
                    <View style={styles.expandPanel}>
                        <View style={styles.expandTrackLine} />
                        <View style={styles.expandContent}>
                            {day.checkIns.map(item => (
                                <CheckInDetailCard key={item.checkInId} item={item} />
                            ))}
                        </View>
                    </View>
                )}
            </View>
        );
    };

    return (
        <View>
            <View style={styles.termRow}>
                <Text style={styles.termDate} />
                <View style={styles.trackCol}>
                    <View style={[styles.termNode, { borderColor: '#22C55E' }]}>
                        <Text style={{ fontSize: 14 }}>🚦</Text>
                    </View>
                    <View style={[styles.seg, { backgroundColor: TRACK_GOLD }]} />
                </View>
                <Text style={styles.termLabel}>START</Text>
            </View>

            {timeline.map((node, idx) => renderNode(node, idx))}

            <View style={styles.termRow}>
                <Text style={styles.termDate} />
                <View style={styles.trackCol}>
                    <View style={[styles.seg, { backgroundColor: TRACK_FUTURE, opacity: 0.3 }]} />
                    <View style={[styles.termNode, { borderColor: GOLD }]}>
                        <Text style={{ fontSize: 14 }}>🏁</Text>
                    </View>
                </View>
                <Text style={styles.termLabel}>GOAL</Text>
            </View>

            {aiModal && <AIDetailModal node={aiModal} onClose={() => setAIModal(null)} />}
        </View>
    );
}

const TRACK_W = 4;
const NODE_S  = 22;

const styles = StyleSheet.create({
    trackCol: { width: 44, alignItems: 'center' },
    infoCol:  { flex: 1, paddingLeft: 8, justifyContent: 'center', paddingVertical: 4 },
    seg:      { width: TRACK_W, flex: 1, minHeight: 14, borderRadius: 2 },

    termRow:  { flexDirection: 'row', alignItems: 'center', height: 56 },
    termDate: { width: 38, textAlign: 'right', paddingRight: 8, color: '#555', fontSize: 10 },
    termNode: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: '#111' },
    termLabel:{ fontSize: 10, fontWeight: '700', color: '#666', letterSpacing: 1.2 },

    dayRow:   { flexDirection: 'row', alignItems: 'stretch', minHeight: 52 },
    dateText: { width: 38, textAlign: 'right', paddingRight: 8, fontSize: 11, fontWeight: '500', lineHeight: 52 },

    node:     { width: NODE_S, height: NODE_S, borderRadius: NODE_S / 2, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
    carSlot:  { alignItems: 'center', justifyContent: 'center', marginVertical: -4 },

    statusChip: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2, alignSelf: 'flex-start' },
    statusText: { fontSize: 11, fontWeight: '700' },
    nowBadge:   { borderWidth: 1, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2, alignSelf: 'flex-start' },
    nowText:    { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
    futureText: { fontSize: 10, color: '#2C2C2C' },

    expandPanel: { flexDirection: 'row', paddingLeft: 38 },
    expandTrackLine: { width: TRACK_W, backgroundColor: TRACK_GOLD, alignSelf: 'stretch', marginLeft: 20, borderRadius: 2 },
    expandContent: { flex: 1, paddingLeft: 8, paddingBottom: 8 },

    aiCard: { marginHorizontal: 2, backgroundColor: '#0C0818', borderRadius: 14, borderWidth: 1, borderColor: '#3D2670', overflow: 'hidden' },
    aiSpeechTip: { width: 0, height: 0, borderLeftWidth: 8, borderRightWidth: 8, borderBottomWidth: 10, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: '#3D2670', alignSelf: 'center', marginTop: -1 },
    aiInner:  { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
    aiTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
    aiChip:   { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#2D1B4E', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
    aiChipText:{ fontSize: 9, color: '#A855F7', fontWeight: '700' },
    aiRate:   { fontSize: 10, color: '#555' },
    aiReason: { fontSize: 12, color: '#CCC', lineHeight: 17, marginBottom: 3 },
    aiTap:    { fontSize: 10, color: '#5A3A8A' },

    newCourseRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 6, paddingHorizontal: 12 },
    ncLine:  { flex: 1, height: 1, backgroundColor: '#2D1B4E' },
    ncBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#140A22', borderRadius: 8, borderWidth: 1, borderColor: '#3D2670', paddingHorizontal: 8, paddingVertical: 3 },
    ncText:  { fontSize: 9, color: '#A855F7', fontWeight: '700' },
});

const detail = StyleSheet.create({
    card: { backgroundColor: '#161616', borderRadius: 12, padding: 12, marginTop: 8, borderWidth: 1, borderColor: '#222' },
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 8 },
    title: { flex: 1, color: '#EEE', fontSize: 13, fontWeight: '600' },
    distBadge: { backgroundColor: GOLD + '22', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
    distText: { color: GOLD, fontSize: 11, fontWeight: '700' },
    photo: { width: '100%', height: 160, borderRadius: 8, marginBottom: 8 },
    noteRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginBottom: 6 },
    noteText: { flex: 1, color: '#AAA', fontSize: 12, lineHeight: 18 },
    feedbackBox: { backgroundColor: '#1E1600', borderRadius: 10, padding: 10, borderWidth: 1, borderColor: GOLD + '33' },
    feedbackHeader: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 5 },
    feedbackLabel: { color: GOLD, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
    feedbackText: { color: '#CCA84A', fontSize: 12, lineHeight: 18, fontStyle: 'italic' },
});

const modal = StyleSheet.create({
    overlay:  { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
    sheet:    { backgroundColor: '#161616', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 44, maxHeight: '75%' },
    handle:   { width: 36, height: 4, backgroundColor: '#333', borderRadius: 2, alignSelf: 'center', marginBottom: 18 },
    topRow:   { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
    aiChip:   { backgroundColor: '#2D1B4E', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginBottom: 4 },
    aiChipText:{ color: '#A855F7', fontSize: 11, fontWeight: '700' },
    rateText: { color: '#666', fontSize: 12 },
    block:    { marginBottom: 16 },
    blockTitle:{ fontSize: 10, fontWeight: '700', letterSpacing: 0.8, marginBottom: 6 },
    blockBody: { color: '#CCC', fontSize: 14, lineHeight: 20 },
    closeBtn:  { marginTop: 16, backgroundColor: '#1E1E1E', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
    closeBtnText:{ color: '#FFF', fontWeight: '700', fontSize: 15 },
});
