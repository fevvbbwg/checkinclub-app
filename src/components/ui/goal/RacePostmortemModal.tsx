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
import { RaceResultReport } from '@/types/goal';

const GOLD = '#D4A017';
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
        <View style={[styles.badge, { borderColor: config.color }]}>
            <Ionicons name={config.icon} size={16} color={config.color} />
            <Text style={[styles.badgeText, { color: config.color }]}>{config.label}</Text>
        </View>
    );
}

function StatRow({ label, value, color = '#151A2D' }: { label: string; value: string; color?: string }) {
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
                <View style={styles.sheet}>
                    <View style={styles.handle} />

                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>RACE RESULT</Text>
                        <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <Ionicons name="close" size={22} color="#555" />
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
                            <Text style={styles.goalTitle} numberOfLines={2}>{report.goalTitle}</Text>
                            <StatusBadge status={report.status} />

                            <View style={styles.rateBox}>
                                <Text style={styles.rateLabel}>최종 달성률</Text>
                                <Text style={[styles.rateValue, {
                                    color: report.finalCompletionRate >= 80 ? GREEN
                                         : report.finalCompletionRate >= 50 ? GOLD : RED,
                                }]}>
                                    {Math.round(report.finalCompletionRate)}%
                                </Text>
                                <View style={styles.gaugeTrack}>
                                    <View style={[
                                        styles.gaugeFill,
                                        {
                                            width: `${Math.min(report.finalCompletionRate, 100)}%` as any,
                                            backgroundColor: report.finalCompletionRate >= 80 ? GREEN
                                                           : report.finalCompletionRate >= 50 ? GOLD : RED,
                                        },
                                    ]} />
                                </View>
                            </View>

                            <View style={styles.statsCard}>
                                <Text style={styles.sectionTitle}>LAP 기록</Text>
                                <StatRow label="총 체크인" value={`${report.successfulCheckins} / ${report.totalCheckins}회`} color={BLUE} />
                                <StatRow label="최장 연속" value={`${report.longestStreak}일`} color={GOLD} />
                                <StatRow label="참여일" value={`${report.activeDays} / ${report.totalDays}일`} />
                                <StatRow label="AI 재설계" value={`${report.aiRedesignCount}회`} color="#A855F7" />
                            </View>

                            {report.topFailureReasons.length > 0 && (
                                <View style={styles.analysisCard}>
                                    <Text style={styles.sectionTitle}>AI 분석 — 주요 장애물</Text>
                                    {report.topFailureReasons.map((reason, idx) => (
                                        <View key={idx} style={styles.reasonRow}>
                                            <View style={styles.reasonBullet}>
                                                <Text style={styles.reasonBulletText}>{idx + 1}</Text>
                                            </View>
                                            <Text style={styles.reasonText}>{reason}</Text>
                                        </View>
                                    ))}
                                </View>
                            )}

                            <View style={styles.nextCard}>
                                <View style={styles.nextHeader}>
                                    <Ionicons name="sparkles" size={14} color={GOLD} />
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
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.75)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: '#111111',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '90%',
        paddingBottom: 40,
    },
    handle: {
        width: 36,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#333',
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
        borderBottomColor: 'rgba(255,255,255,0.88)',
    },
    headerTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: '#6F7588',
        letterSpacing: 2,
    },
    loadingBox: {
        alignItems: 'center',
        paddingVertical: 60,
        gap: 14,
    },
    loadingText: {
        fontSize: 13,
        color: '#6F7588',
    },
    body: {
        padding: 20,
        gap: 16,
    },
    goalTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#151A2D',
        lineHeight: 26,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 5,
    },
    badgeText: {
        fontSize: 13,
        fontWeight: '700',
    },
    rateBox: {
        backgroundColor: 'rgba(255,255,255,0.88)',
        borderRadius: 14,
        padding: 16,
        gap: 8,
    },
    rateLabel: {
        fontSize: 10,
        color: '#6F7588',
        fontWeight: '600',
        letterSpacing: 1,
    },
    rateValue: {
        fontSize: 36,
        fontWeight: '900',
    },
    gaugeTrack: {
        height: 6,
        backgroundColor: '#2A2A2A',
        borderRadius: 3,
        overflow: 'hidden',
    },
    gaugeFill: {
        height: '100%',
        borderRadius: 3,
    },
    statsCard: {
        backgroundColor: 'rgba(255,255,255,0.88)',
        borderRadius: 14,
        padding: 16,
        gap: 10,
    },
    sectionTitle: {
        fontSize: 10,
        color: '#6F7588',
        fontWeight: '700',
        letterSpacing: 1.2,
        marginBottom: 4,
    },
    statRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statLabel: {
        fontSize: 13,
        color: '#9A8BB5',
    },
    statValue: {
        fontSize: 14,
        fontWeight: '700',
    },
    analysisCard: {
        backgroundColor: 'rgba(255,255,255,0.88)',
        borderRadius: 14,
        padding: 16,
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
        borderRadius: 10,
        backgroundColor: '#2A2A2A',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 1,
    },
    reasonBulletText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#9A8BB5',
    },
    reasonText: {
        flex: 1,
        fontSize: 13,
        color: '#9A8BB5',
        lineHeight: 19,
    },
    nextCard: {
        backgroundColor: '#1A1500',
        borderWidth: 1,
        borderColor: '#3A2E00',
        borderRadius: 14,
        padding: 16,
        gap: 10,
    },
    nextHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    nextText: {
        fontSize: 13,
        color: '#9A8BB5',
        lineHeight: 20,
    },
    encourageCard: {
        paddingHorizontal: 4,
    },
    encourageText: {
        fontSize: 14,
        color: '#666',
        fontStyle: 'italic',
        lineHeight: 22,
        textAlign: 'center',
    },
    closeBtn: {
        backgroundColor: GOLD,
        borderRadius: 14,
        paddingVertical: 15,
        alignItems: 'center',
        marginTop: 4,
    },
    closeBtnText: {
        fontSize: 15,
        fontWeight: '800',
        color: '#0D0D0D',
    },
});
