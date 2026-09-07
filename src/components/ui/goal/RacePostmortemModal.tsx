import React from 'react';
import {
    ActivityIndicator,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PixelIcon from '@components/pixel/PixelIcon';
import { RaceResultReport } from '@/types/goal';
import GlassView from '@components/common/GlassView';

const GOLD = '#F39B28';
const GREEN = '#27C36A';
const RED = '#FF3048';
const BLUE = '#5B8DEF';

interface Props {
    visible: boolean;
    report: RaceResultReport | null;
    loading: boolean;
    onClose: () => void;
}

function StatusBadge({ status }: { status: RaceResultReport['status'] }) {
    const config = {
        COMPLETED: { label: '완주 성공', color: GREEN, icon: 'trophy' as const },
        PARTIAL:   { label: '부분 달성', color: GOLD,  icon: 'ribbon' as const },
        FAILED:    { label: '미완주',    color: RED,   icon: 'flag' as const },
    }[status];

    return (
        <View style={[styles.badge, { borderColor: config.color, backgroundColor: config.color + '14' }]}>
            <PixelIcon name={config.icon} size={13} tint={config.color} />
            <Text style={[styles.badgeText, { color: config.color }]}>{config.label}</Text>
        </View>
    );
}

function StatRow({ label, value, color = '#2B2520' }: { label: string; value: string; color?: string }) {
    return (
        <View style={styles.statRow}>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={[styles.statValue, { color }]}>{value}</Text>
        </View>
    );
}

export function RacePostmortemModal({ visible, report, loading, onClose }: Props) {
    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <GlassView style={styles.sheet}>
                    <View style={styles.handle} />

                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>RACE RESULT</Text>
                        <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <Text style={styles.headerClose}>닫기</Text>
                        </TouchableOpacity>
                    </View>

                    {loading && (
                        <View style={styles.loadingBox}>
                            <ActivityIndicator size="large" color={GOLD} />
                            <Text style={styles.loadingText}>AI가 레이스를 분석하고 있어요...</Text>
                        </View>
                    )}

                    {!loading && !report && (
                        <View style={styles.loadingBox}>
                            <Ionicons name="alert-circle-outline" size={40} color="#444" />
                            <Text style={styles.loadingText}>결과 보고서를 불러오지 못했어요</Text>
                        </View>
                    )}

                    {!loading && report && (
                        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
                            <View style={styles.crest}>
                                <PixelIcon name="flag" size={46} tint="#FF3048" />
                                <View style={styles.crestRow}>
                                    <PixelIcon name="trophy" size={20} tint="#191511" />
                                    <Text style={styles.crestTitle}>레이스 완주</Text>
                                </View>
                                <Text style={styles.goalTitle} numberOfLines={2}>{report.goalTitle}</Text>
                            </View>
                            <StatusBadge status={report.status} />

                            <GlassView style={styles.rateBox}>
                                <Text style={styles.rateLabel}>최종 달성률</Text>
                                <Text style={[styles.rateValue, { color: '#191511' }]}>
                                    {Math.round(report.finalCompletionRate)}%
                                </Text>
                                <View style={styles.segTrack}>
                                    {Array.from({ length: 30 }).map((_, i) => (
                                        <View
                                            key={i}
                                            style={[
                                                styles.seg,
                                                {
                                                    backgroundColor: i < Math.round((Math.min(report.finalCompletionRate, 100) / 100) * 30)
                                                        ? '#FF3048'
                                                        : 'rgba(112, 96, 82, 0.22)',
                                                },
                                            ]}
                                        />
                                    ))}
                                </View>
                                <View style={[styles.gaugeTrack, { display: 'none' }]}>
                                    <View style={[
                                        styles.gaugeFill,
                                        {
                                            width: `${Math.min(report.finalCompletionRate, 100)}%` as any,
                                            backgroundColor: report.finalCompletionRate >= 80 ? GREEN
                                                           : report.finalCompletionRate >= 50 ? GOLD : RED,
                                        },
                                    ]} />
                                </View>
                            </GlassView>

                            <GlassView style={styles.statsCard}>
                                <Text style={styles.sectionTitle}>LAP 기록</Text>
                                <StatRow label="총 체크인" value={`${report.successfulCheckins} / ${report.totalCheckins}회`} color={BLUE} />
                                <StatRow label="최장 연속" value={`${report.longestStreak}일`} color={GOLD} />
                                <StatRow label="참여일" value={`${report.activeDays} / ${report.totalDays}일`} />
                                <StatRow label="AI 재설계" value={`${report.aiRedesignCount}회`} color="#5B8DEF" />
                            </GlassView>

                            {report.topFailureReasons.length > 0 && (
                                <GlassView style={styles.analysisCard}>
                                    <Text style={styles.sectionTitle}>AI 분석 — 주요 장애물</Text>
                                    {report.topFailureReasons.map((reason, idx) => (
                                        <View key={idx} style={styles.reasonRow}>
                                            <View style={styles.reasonBullet}>
                                                <Text style={styles.reasonBulletText}>{idx + 1}</Text>
                                            </View>
                                            <Text style={styles.reasonText}>{reason}</Text>
                                        </View>
                                    ))}
                                </GlassView>
                            )}

                            <View style={styles.nextCard}>
                                <View style={styles.nextHeader}>
                                    <PixelIcon name="aiBuddy" size={20} />
                                    <Text style={styles.sectionTitle}>다음 레이스 전략</Text>
                                </View>
                                <Text style={styles.nextText}>{report.nextActionRecommendation}</Text>
                            </View>

                            <View style={styles.encourageCard}>
                                <Text style={styles.encourageText}>"{report.encouragementMessage}"</Text>
                            </View>

                            <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.8}>
                                <Text style={styles.closeBtnText}>다음 레이스 준비하기</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    )}
                </GlassView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    headerClose: { fontSize: 12, fontFamily: 'Mona', color: '#645C56', letterSpacing: 0.72 },
    crest: { alignItems: 'center', gap: 12, marginBottom: 16 },
    crestRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
    crestTitle: { fontSize: 24, fontFamily: 'Mona', color: '#191511', letterSpacing: -0.48 },
    segTrack: { flexDirection: 'row', gap: 2, height: 15, padding: 4, borderRadius: 10, backgroundColor: 'rgba(112, 96, 82, 0.15)', alignSelf: 'stretch', marginTop: 10 },
    seg: { flex: 1, borderRadius: 1 },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(43, 37, 32, 0.38)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: 'rgba(255, 254, 250, 0.23)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.82)',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        maxHeight: '92%',
        paddingBottom: 40,
    },
    handle: {
        width: 36,
        height: 4,
        borderRadius: 6,
        backgroundColor: 'rgba(120, 104, 78, 0.28)',
        alignSelf: 'center',
        marginTop: 12,
        marginBottom: 4,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(120, 104, 78, 0.14)',
    },
    headerTitle: {
        fontSize: 12,
        fontFamily: 'Mona',
        color: '#58514B',
        letterSpacing: 0.72,
    },
    loadingBox: {
        alignItems: 'center',
        paddingVertical: 60,
        gap: 14,
    },
    loadingText: {
        fontSize: 12,
        fontFamily: 'Mona',
        color: '#645C56',
    },
    body: {
        padding: 20,
        gap: 16,
    },
    goalTitle: {
        fontSize: 12,
        fontFamily: 'Mona',
        color: '#524C47',
        lineHeight: 18,
        textAlign: 'center',
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'center',
        borderWidth: 1.5,
        borderRadius: 999,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    badgeText: {
        fontSize: 12,
        fontFamily: 'Mona',
        letterSpacing: 0.6,
    },
    rateBox: {
        backgroundColor: 'rgba(255, 254, 250, 0.13)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.78)',
        borderRadius: 22,
        paddingVertical: 15,
        paddingHorizontal: 16,
        gap: 8,
    },
    rateLabel: {
        fontSize: 12,
        color: '#736A5F',
        fontWeight: '400',
        letterSpacing: 1,
    },
    rateValue: {
        fontSize: 36,
        fontWeight: '400',
    },
    gaugeTrack: {
        height: 6,
        backgroundColor: '#2A2A2A',
        borderRadius: 6,
        overflow: 'hidden',
    },
    gaugeFill: {
        height: '100%',
        borderRadius: 6,
    },
    statsCard: {
        backgroundColor: 'rgba(255, 254, 250, 0.17)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.78)',
        borderRadius: 22,
        paddingVertical: 15,
        paddingHorizontal: 16,
        gap: 10,
    },
    sectionTitle: {
        fontSize: 12,
        fontFamily: 'Mona',
        color: '#58514B',
        letterSpacing: 0.96,
        marginBottom: 4,
    },
    statRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statLabel: {
        fontSize: 12,
        fontFamily: 'Mona',
        color: '#63594F',
    },
    statValue: {
        fontSize: 12,
        fontWeight: '400',
    },
    analysisCard: {
        backgroundColor: 'rgba(255, 254, 250, 0.17)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.78)',
        borderRadius: 22,
        paddingVertical: 15,
        paddingHorizontal: 16,
        gap: 12,
    },
    reasonRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
    },
    reasonBullet: {
        width: 20,
        height: 20,
        borderRadius: 8,
        backgroundColor: 'rgba(255, 48, 72, 0.12)',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 1,
    },
    reasonBulletText: {
        fontSize: 12,
        fontFamily: 'Mona',
        color: '#FF3048',
    },
    reasonText: {
        flex: 1,
        fontSize: 12,
        fontFamily: 'Mona',
        color: '#3E3833',
        lineHeight: 18,
    },
    nextCard: {
        backgroundColor: 'rgba(255, 48, 72, 0.07)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 48, 72, 0.20)',
        borderRadius: 22,
        paddingVertical: 15,
        paddingHorizontal: 16,
        gap: 10,
    },
    nextHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    nextText: {
        fontSize: 12,
        fontFamily: 'Mona',
        color: '#3E3833',
        lineHeight: 18,
    },
    encourageCard: {
        paddingHorizontal: 4,
    },
    encourageText: {
        fontSize: 12,
        fontFamily: 'Mona',
        color: '#645C56',
        lineHeight: 18,
        textAlign: 'center',
    },
    closeBtn: {
        backgroundColor: '#FF3048',
        borderRadius: 27,
        height: 54,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 4,
        shadowColor: '#FF3048',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.34,
        shadowRadius: 24,
        elevation: 6,
    },
    closeBtnText: {
        fontSize: 12,
        fontFamily: 'Mona',
        color: '#FCFCFA',
        letterSpacing: 0.72,
    },
});
