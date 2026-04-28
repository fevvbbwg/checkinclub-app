import React, { useState } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { G, Circle, Text as SvgText } from 'react-native-svg';
import { AIDesignHistoryItem, CheckInFeedItem } from '@/types/goal';

const GOLD = '#D4A017';

const COMPLETED_STATUSES = ['COMPLETED', 'VERIFIED', 'APPROVED'];
const COLOR_DONE = '#22C55E';
const COLOR_MISS = '#EF4444';
const COLOR_PARTIAL = '#F59E0B';
const COLOR_AI = '#A855F7';

export type DayMarkerStatus = 'completed' | 'partial' | 'missed';

export interface DayMarkerData {
    type: 'day';
    date: string;
    trackPosition: number;
    status: DayMarkerStatus;
    items: CheckInFeedItem[];
}

export interface AIMarkerData {
    type: 'ai';
    trackPosition: number;
    item: AIDesignHistoryItem;
}

export type TrackMarkerData = DayMarkerData | AIMarkerData;

interface DayPinProps {
    marker: DayMarkerData;
    cx: number;
    cy: number;
}

export function DayMarkerPin({ marker, cx, cy }: DayPinProps) {
    const [visible, setVisible] = useState(false);
    const color =
        marker.status === 'completed' ? COLOR_DONE :
        marker.status === 'missed' ? COLOR_MISS : COLOR_PARTIAL;

    return (
        <>
            <G onPress={() => setVisible(true)}>
                <Circle cx={cx} cy={cy} r={5} fill={color} opacity={0.85} />
            </G>
            <DayMarkerModal
                marker={marker}
                visible={visible}
                onClose={() => setVisible(false)}
            />
        </>
    );
}

interface AIpinProps {
    marker: AIMarkerData;
    cx: number;
    cy: number;
}

export function AIMarkerPin({ marker, cx, cy }: AIpinProps) {
    const [visible, setVisible] = useState(false);

    return (
        <>
            <G onPress={() => setVisible(true)}>
                <Circle cx={cx} cy={cy} r={10} fill={COLOR_AI} opacity={0.9} />
                <SvgText
                    x={cx}
                    y={cy + 4}
                    fontSize={9}
                    textAnchor="middle"
                    fill="white"
                    fontWeight="700"
                >
                    AI
                </SvgText>
            </G>
            <AIMarkerModal
                marker={marker}
                visible={visible}
                onClose={() => setVisible(false)}
            />
        </>
    );
}

interface DayModalProps {
    marker: DayMarkerData;
    visible: boolean;
    onClose: () => void;
}

function DayMarkerModal({ marker, visible, onClose }: DayModalProps) {
    const statusLabel =
        marker.status === 'completed' ? '✓  완주 성공' :
        marker.status === 'missed' ? '✕  미완주' : '◑  부분 완료';
    const statusColor =
        marker.status === 'completed' ? COLOR_DONE :
        marker.status === 'missed' ? COLOR_MISS : COLOR_PARTIAL;

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    <View style={styles.handle} />

                    <View style={styles.row}>
                        <Text style={styles.dateText}>{marker.date}</Text>
                        <Text style={[styles.statusBadge, { color: statusColor }]}>
                            {statusLabel}
                        </Text>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
                        {marker.items.map((item) => (
                            <CheckInItemCard key={item.checkInId} item={item} />
                        ))}
                    </ScrollView>

                    <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.8}>
                        <Text style={styles.closeBtnText}>닫기</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

function CheckInItemCard({ item }: { item: CheckInFeedItem }) {
    const isCompleted = COMPLETED_STATUSES.includes(item.status) || (item.distanceEarned ?? 0) > 0;
    const statusColor = isCompleted ? COLOR_DONE : COLOR_MISS;
    const statusIcon = isCompleted ? '✓' : '✕';

    return (
        <View style={styles.checkinCard}>
            <View style={styles.checkinHeader}>
                <Text style={[styles.checkinStatus, { color: statusColor }]}>
                    {statusIcon}
                </Text>
                <Text style={styles.checkinTitle} numberOfLines={1}>
                    {item.actionTitle}
                </Text>
                {item.distanceEarned > 0 && (
                    <Text style={styles.distanceBadge}>+{item.distanceEarned.toFixed(0)}m</Text>
                )}
            </View>
            {item.note ? (
                <Text style={styles.noteText}>📝 {item.note}</Text>
            ) : null}
            {item.aiFeedback ? (
                <Text style={styles.feedbackText}>🤖 {item.aiFeedback}</Text>
            ) : null}
        </View>
    );
}

interface AIModalProps {
    marker: AIMarkerData;
    visible: boolean;
    onClose: () => void;
}

function AIMarkerModal({ marker, visible, onClose }: AIModalProps) {
    const { item } = marker;

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    <View style={styles.handle} />

                    <Text style={styles.aiBadge}>AI 재설계</Text>
                    <Text style={styles.rateText}>
                        개입 시점: {Math.round(item.completionRateAtTime)}% 달성 구간
                    </Text>

                    <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
                        {item.triggerReason ? (
                            <Section title="발동 사유" body={item.triggerReason} />
                        ) : null}
                        {item.failureSummary ? (
                            <Section title="이전 실패 요약" body={item.failureSummary} />
                        ) : null}
                        {item.designReason ? (
                            <Section title="AI 재설계 이유" body={item.designReason} />
                        ) : null}
                    </ScrollView>

                    <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.8}>
                        <Text style={styles.closeBtnText}>닫기</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

function Section({ title, body }: { title: string; body: string }) {
    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            <Text style={styles.sectionBody}>{body}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: '#161616',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: 40,
        maxHeight: '75%',
    },
    handle: {
        width: 36,
        height: 4,
        backgroundColor: '#333',
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 20,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    dateText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    statusBadge: {
        fontSize: 13,
        fontWeight: '700',
    },
    scroll: {
        flexGrow: 0,
    },
    checkinCard: {
        backgroundColor: '#1E1E1E',
        borderRadius: 10,
        padding: 12,
        marginBottom: 8,
    },
    checkinHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 4,
    },
    checkinStatus: {
        fontSize: 13,
        fontWeight: '700',
        width: 16,
    },
    checkinTitle: {
        flex: 1,
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '600',
    },
    distanceBadge: {
        color: GOLD,
        fontSize: 11,
        fontWeight: '700',
    },
    noteText: {
        color: '#AAAAAA',
        fontSize: 12,
        lineHeight: 18,
        marginTop: 4,
    },
    feedbackText: {
        color: '#888888',
        fontSize: 12,
        lineHeight: 18,
        marginTop: 4,
        fontStyle: 'italic',
    },
    aiBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#2D1B4E',
        color: COLOR_AI,
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 1,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
        marginBottom: 10,
    },
    rateText: {
        color: '#888',
        fontSize: 12,
        marginBottom: 16,
    },
    section: {
        marginBottom: 16,
    },
    sectionTitle: {
        color: GOLD,
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.8,
        marginBottom: 6,
    },
    sectionBody: {
        color: '#CCCCCC',
        fontSize: 14,
        lineHeight: 20,
    },
    closeBtn: {
        marginTop: 20,
        backgroundColor: '#222',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
    },
    closeBtnText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 15,
    },
});
