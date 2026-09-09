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
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';
import PixelIcon from '@components/pixel/PixelIcon';
import { AIDesignHistoryItem, CheckInFeedItem, GoalHeatmapResponse } from '@/types/goal';

const RAIL = '#C7D5F1';
const RAIL_FUTURE = '#D6E0F6';
const PURPLE = '#1E3F94';
const PURPLE_RAIL = '#C7D5F1';
const COMPLETED_ST = ['COMPLETED', 'VERIFIED', 'APPROVED'];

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

const STATUS_COLOR: Record<DayStatus, string> = {
    completed: '#1E3F94', partial: '#F39B28', missed: '#E8192C',
    today: '#E8192C', future: '#9AA5BD', empty: '#E8EEFB',
};
const STATUS_BG: Record<DayStatus, string> = {
    completed: '#E8EEFB', partial: '#E8EEFB', missed: '#FFECEF',
    today: '#FFECEF', future: '#FBF6EA', empty: '#FBF6EA',
};
const STATUS_LABEL: Record<DayStatus, string> = {
    completed: '완주', partial: '부분', missed: '미완주',
    today: '진행중', future: '', empty: '',
};
const STATUS_ICON: Record<DayStatus, any> = {
    completed: 'checkmark', missed: 'close', partial: 'remove',
    today: 'time-outline', future: 'ellipse-outline', empty: 'ellipse-outline',
};

interface Props {
    heatmap: GoalHeatmapResponse | null;
    feedItems: CheckInFeedItem[];
    aiHistory: AIDesignHistoryItem[];
    completionRate: number;
}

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
            <Line x1={18} y1={0} x2={18} y2={12} stroke={RAIL} strokeWidth={3} strokeLinecap="round" />
            <Path d="M18,12 Q8,24 8,34" stroke={RAIL_FUTURE} strokeWidth={2} fill="none" strokeDasharray="3,3" strokeLinecap="round" />
            <Path d="M18,12 Q28,24 28,34" stroke={PURPLE_RAIL} strokeWidth={2.5} fill="none" strokeLinecap="round" />
            <Line x1={28} y1={34} x2={18} y2={44} stroke={PURPLE_RAIL} strokeWidth={2.5} strokeLinecap="round" />
        </Svg>
    );
}

function CheckInDetailCard({ item }: { item: CheckInFeedItem }) {
    const done = COMPLETED_ST.includes(item.status) || (item.distanceEarned ?? 0) > 0;
    const imgUrl = toFullUrl(item.proofImageUrl);
    const statusC = done ? '#1E3F94' : '#E8192C';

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
                <Image source={{ uri: imgUrl }} style={detail.photo} resizeMode="cover" />
            )}

            {!!item.note && (
                <View style={detail.noteRow}>
                    <Ionicons name="chatbubble-ellipses-outline" size={12} color="#9AA5BD" />
                    <Text style={detail.noteText}>{item.note}</Text>
                </View>
            )}

            {!!item.aiFeedback && (
                <View style={detail.feedbackBox}>
                    <View style={detail.feedbackHeader}>
                        <Ionicons name="sparkles" size={11} color={PURPLE} />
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
                        <CheckinCarCharacter emotion="instruct" width={56} height={56} />
                        <View style={{ flex: 1 }}>
                            <View style={modal.aiChip}>
                                <Text style={modal.aiChipText}>AI 코스 재설계 #{node.courseIndex}</Text>
                            </View>
                            <Text style={modal.rateText}>{Math.round(item.completionRateAtTime)}% 구간에서 개입</Text>
                        </View>
                    </View>
                    <ScrollView showsVerticalScrollIndicator={false} style={{ marginTop: 12 }}>
                        {!!item.triggerReason && <Block title="발동 사유" body={item.triggerReason} color={PURPLE} />}
                        {!!item.failureSummary && <Block title="이전 실패 요약" body={item.failureSummary} color="#E8192C" />}
                        {!!item.designReason && <Block title="재설계 이유" body={item.designReason} color="#2B4FA8" />}
                    </ScrollView>
                    <TouchableOpacity style={modal.closeBtn} onPress={onClose} activeOpacity={0.88}>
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

export default function VerticalRaceTrack({ heatmap, feedItems, aiHistory }: Props) {
    const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const [expandedKey, setExpandedKey] = useState<string | null>(null);
    const [aiModal, setAIModal] = useState<AINode | null>(null);

    const toggle = (key: string) => setExpandedKey(prev => prev === key ? null : key);

    const timeline = useMemo<TrackNode[]>(() => {
        const sortedDays = [...(heatmap?.days ?? [])].sort((a, b) => a.date.localeCompare(b.date));
        const sortedAI = [...aiHistory].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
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
            const isToday = day.date === today;
            let status: DayStatus;
            if (isFuture) status = 'future';
            else if (isToday) status = day.completionRate >= 100 ? 'completed' : 'today';
            else if (day.totalTaskCount === 0) status = 'empty';
            else if (day.completionRate >= 100) status = 'completed';
            else if (day.completionRate > 0) status = 'partial';
            else status = 'missed';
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
                        <View style={styles.aiInner}>
                            <PixelIcon name="aiBuddy" size={26} />
                            <View style={{ flex: 1 }}>
                                <View style={styles.aiTopRow}>
                                    <View style={styles.aiChip}>
                                        <Ionicons name="git-branch-outline" size={10} color={PURPLE} />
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
                            <Ionicons name="flag" size={9} color={PURPLE} />
                            <Text style={styles.ncText}>새 코스 시작</Text>
                        </View>
                        <View style={styles.ncLine} />
                    </View>
                </View>
            );
        }

        const day = node as DayNode;
        const color = STATUS_COLOR[day.status];
        const trackC = isBeyond ? RAIL_FUTURE : RAIL;
        const isCarPos = idx === currentIdx;
        const key = `day-${day.date}`;
        const isOpen = expandedKey === key;
        const mmdd = day.date.slice(5).replace('-', '/');
        const canOpen = !day.isFuture && day.checkIns.length > 0;

        return (
            <View key={key}>
                <TouchableOpacity
                    style={styles.dayRow}
                    onPress={() => canOpen && toggle(key)}
                    activeOpacity={canOpen ? 0.75 : 1}
                >
                    <Text style={[
                        styles.dateText,
                        { color: day.isToday ? '#E8192C' : day.isFuture ? '#9AA5BD' : '#9AA5BD' },
                        day.isToday && { fontFamily: 'Mona' },
                    ]}>
                        {mmdd}
                    </Text>

                    <View style={styles.trackCol}>
                        <View style={[styles.seg, { backgroundColor: trackC }]} />
                        {isCarPos ? (
                            <View style={styles.carSlot}>
                                <CheckinCarCharacter emotion="happy" width={38} height={38} />
                            </View>
                        ) : (
                            <View style={[styles.node, {
                                borderColor: day.isFuture ? RAIL_FUTURE : color,
                                backgroundColor: day.isFuture ? '#FBF6EA' : STATUS_BG[day.status],
                            }]}>
                                {!day.isFuture && (
                                    <Ionicons name={STATUS_ICON[day.status]} size={11} color={color} />
                                )}
                            </View>
                        )}
                        <View style={[styles.seg, { backgroundColor: isBeyond ? RAIL_FUTURE : RAIL }]} />
                    </View>

                    <View style={styles.infoCol}>
                        {isCarPos && (
                            <View style={[styles.nowBadge, { borderColor: '#C7D5F1', backgroundColor: '#FFECEF' }]}>
                                <Text style={[styles.nowText, { color: '#E8192C' }]}>NOW · 진행중</Text>
                            </View>
                        )}
                        {!day.isFuture && !isCarPos && !!STATUS_LABEL[day.status] && (
                            <View style={[styles.statusChip, { backgroundColor: STATUS_BG[day.status] }]}>
                                <Text style={[styles.statusText, { color }]}>
                                    {STATUS_LABEL[day.status]}
                                    {day.status === 'partial' ? ` ${Math.round(day.completionRate)}%` : ''}
                                </Text>
                            </View>
                        )}
                        {day.isFuture && <Text style={styles.futureText}>예정</Text>}
                        {canOpen && (
                            <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={12} color="#9AA5BD" style={{ marginTop: 4 }} />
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
                    <View style={[styles.termNode, { borderColor: '#1E3F94', backgroundColor: '#E8EEFB' }]}>
                        <Ionicons name="flag" size={15} color="#1E3F94" />
                    </View>
                    <View style={[styles.seg, { backgroundColor: RAIL }]} />
                </View>
                <Text style={styles.termLabel}>START</Text>
            </View>

            {timeline.map((node, idx) => renderNode(node, idx))}

            <View style={styles.termRow}>
                <Text style={styles.termDate} />
                <View style={styles.trackCol}>
                    <View style={[styles.seg, { backgroundColor: RAIL_FUTURE }]} />
                    <View style={[styles.termNode, { borderColor: PURPLE, backgroundColor: '#EFF3FB' }]}>
                        <Ionicons name="flag-outline" size={15} color={PURPLE} />
                    </View>
                </View>
                <Text style={styles.termLabel}>GOAL</Text>
            </View>

            {aiModal && <AIDetailModal node={aiModal} onClose={() => setAIModal(null)} />}
        </View>
    );
}

const TRACK_W = 3;
const NODE_S = 22;

const styles = StyleSheet.create({
    trackCol: { width: 44, alignItems: 'center' },
    infoCol: { flex: 1, paddingLeft: 8, justifyContent: 'center', paddingVertical: 4 },
    seg: { width: TRACK_W, flex: 1, minHeight: 14, borderRadius: 6 },

    termRow: { flexDirection: 'row', alignItems: 'center', height: 54 },
    termDate: { width: 38, textAlign: 'right', paddingRight: 8, color: '#9AA5BD', fontSize: 12 },
    termNode: { width: 32, height: 32, borderRadius: 20, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
    termLabel: { fontSize: 12, fontFamily: 'Mona', color: '#9AA5BD', letterSpacing: 1.2, marginLeft: 8 },

    dayRow: { flexDirection: 'row', alignItems: 'stretch', minHeight: 50 },
    dateText: { width: 38, textAlign: 'right', paddingRight: 8, fontSize: 12, fontFamily: 'Mona', lineHeight: 44 },

    node: { width: NODE_S, height: NODE_S, borderRadius: NODE_S / 2, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
    carSlot: { alignItems: 'center', justifyContent: 'center', marginVertical: -4 },

    statusChip: { borderRadius: 8, paddingHorizontal: 9, paddingVertical: 3, alignSelf: 'flex-start' },
    statusText: { fontSize: 12, fontFamily: 'Mona' },
    nowBadge: { borderWidth: 1.5, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 3, alignSelf: 'flex-start' },
    nowText: { fontSize: 12, fontFamily: 'Mona' },
    futureText: { fontSize: 12, color: '#9AA5BD', fontFamily: 'Mona' },

    expandPanel: { flexDirection: 'row', paddingLeft: 38 },
    expandTrackLine: { width: TRACK_W, backgroundColor: RAIL, alignSelf: 'stretch', marginLeft: 20, borderRadius: 6 },
    expandContent: { flex: 1, paddingLeft: 8, paddingBottom: 8 },

    aiCard: { marginHorizontal: 2, backgroundColor: 'rgba(255, 255, 255, 0.24)', borderRadius: 18, borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.78)' },
    aiInner: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
    aiTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
    aiChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#EFF3FB', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
    aiChipText: { fontSize: 12, color: PURPLE, fontFamily: 'Mona' },
    aiRate: { fontSize: 12, color: '#9AA5BD', fontFamily: 'Mona' },
    aiReason: { fontSize: 12, color: '#6B7897', lineHeight: 18, marginBottom: 3, fontFamily: 'Mona' },
    aiTap: { fontSize: 12, color: '#2B4FA8', fontFamily: 'Mona' },

    newCourseRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 6, paddingHorizontal: 12 },
    ncLine: { flex: 1, height: 1, backgroundColor: '#D6E0F6' },
    ncBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#EFF3FB', borderRadius: 8, borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.78)', paddingHorizontal: 8, paddingVertical: 3 },
    ncText: { fontSize: 12, color: PURPLE, fontFamily: 'Mona' },
});

const detail = StyleSheet.create({
    card: { backgroundColor: '#fff', borderRadius: 18, padding: 12, marginTop: 8, borderWidth: 1.5, borderColor: '#EFF3FB' },
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 8 },
    title: { flex: 1, color: '#101B36', fontSize: 12, fontFamily: 'Mona' },
    distBadge: { backgroundColor: '#FFECEF', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
    distText: { color: '#E8192C', fontSize: 12, fontFamily: 'Mona' },
    photo: { width: '100%', height: 160, borderRadius: 8, marginBottom: 8 },
    noteRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginBottom: 6 },
    noteText: { flex: 1, color: '#6B7897', fontSize: 12, lineHeight: 18, fontFamily: 'Mona' },
    feedbackBox: { backgroundColor: 'rgba(255, 255, 255, 0.24)', borderRadius: 8, padding: 10, borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.78)' },
    feedbackHeader: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 5 },
    feedbackLabel: { color: PURPLE, fontSize: 12, fontFamily: 'Mona', letterSpacing: 0.5 },
    feedbackText: { color: '#6B7897', fontSize: 12, lineHeight: 18, fontFamily: 'Mona' },
});

const modal = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(43,25,60,0.4)', justifyContent: 'flex-end' },
    sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 44, maxHeight: '75%' },
    handle: { width: 36, height: 4, backgroundColor: '#D6E0F6', borderRadius: 6, alignSelf: 'center', marginBottom: 18 },
    topRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
    aiChip: { backgroundColor: '#EFF3FB', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginBottom: 4 },
    aiChipText: { color: PURPLE, fontSize: 12, fontFamily: 'Mona' },
    rateText: { color: '#9AA5BD', fontSize: 12, fontFamily: 'Mona' },
    block: { marginBottom: 16 },
    blockTitle: { fontSize: 12, fontFamily: 'Mona', letterSpacing: 0.8, marginBottom: 6 },
    blockBody: { color: '#101B36', fontSize: 12, lineHeight: 18, fontFamily: 'Mona' },
    closeBtn: { marginTop: 16, backgroundColor: 'rgba(255, 255, 255, 0.24)', borderRadius: 18, paddingVertical: 14, alignItems: 'center' },
    closeBtnText: { color: '#101B36', fontFamily: 'Mona', fontSize: 12 },
});
