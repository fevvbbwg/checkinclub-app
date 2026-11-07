import React from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { RaceResultReport } from '@/types/goal';
import Aura from '@components/v4/Aura';
import Button from '@components/v4/Button';
import Card from '@components/v4/Card';
import MorphText from '@components/v4/MorphText';
import Press from '@components/v4/Press';
import Progress from '@components/v4/Progress';
import StreamText from '@components/v4/StreamText';
import { L4, R4, S4, T, V4 } from '@/constants/v4';
import IconButton from '@components/v4/IconButton';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

interface Props {
    visible: boolean;
    report: RaceResultReport | null;
    loading: boolean;
    onClose: () => void;
    /** 있으면 아래에 '퍼스널 리포트' 버튼이 붙는다 — 내 레이스일 때만 */
    onOpenReport?: () => void;
    openingReport?: boolean;
}

const rise = (i: number) => FadeInDown.delay(80 + i * 70).springify().damping(18).stiffness(170);

/** 결과는 색 하나로 말한다 — 완주만 빨강을 꽉 채우고, 나머지는 연하게 */
function StatusBadge({ status }: { status: RaceResultReport['status'] }) {
    const config = {
        COMPLETED: { label: '완주 성공', icon: 'trophy' as IconName, solid: true },
        PARTIAL: { label: '부분 달성', icon: 'ribbon' as IconName, solid: false },
        FAILED: { label: '미완주', icon: 'flag' as IconName, solid: false },
    }[status];

    return (
        <View style={[styles.badge, config.solid && styles.badgeSolid]}>
            <Ionicons name={config.icon} size={13} color={config.solid ? V4.onRed : V4.red} />
            <Text style={[styles.badgeText, config.solid && styles.badgeTextSolid]}>{config.label}</Text>
        </View>
    );
}

function Tile({ label, value, unit, hot }: { label: string; value: string | number; unit?: string; hot?: boolean }) {
    return (
        <View style={styles.tile}>
            <Text style={styles.tileLabel}>{label}</Text>
            <View style={styles.tileRow}>
                <MorphText value={value} style={[styles.tileValue, hot && { color: V4.red }]} />
                {!!unit && <Text style={styles.tileUnit}>{unit}</Text>}
            </View>
        </View>
    );
}

/** 레이스가 끝난 뒤의 회고. 숫자가 먼저 굴러 들어오고, AI 의 정리는 그 뒤에 흘러나온다 */
export function RacePostmortemModal({ visible, report, loading, onClose, onOpenReport, openingReport }: Props) {
    const insets = useSafeAreaInsets();
    const rate = report ? Math.round(report.finalCompletionRate) : 0;

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="fullScreen">
            <View style={styles.root}>
                <Aura height={insets.top + 300} glow={report?.status === 'COMPLETED'} />

                <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
                    <IconButton icon="close" onPress={onClose} />
                    <Text style={styles.barTitle}>레이스 결과</Text>
                    <View style={styles.iconSlot} />
                </View>

                {loading && (
                    <Animated.View entering={FadeIn.duration(220)} style={styles.center}>
                        <ActivityIndicator color={V4.red} />
                        <Text style={styles.centerText}>AI가 레이스를 분석하고 있어요...</Text>
                    </Animated.View>
                )}

                {!loading && !report && (
                    <Animated.View entering={FadeIn.duration(220)} style={styles.center}>
                        <Ionicons name="alert-circle-outline" size={36} color={V4.ink4} />
                        <Text style={styles.centerText}>결과 보고서를 불러오지 못했어요</Text>
                    </Animated.View>
                )}

                {!loading && report && (
                    <>
                        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                            <View style={styles.hero}>
                                <Animated.View
                                    entering={ZoomIn.springify().damping(12).stiffness(240)}
                                    style={[styles.crest, S4.red]}
                                >
                                    <Ionicons name="flag" size={34} color={V4.onRed} />
                                </Animated.View>
                                <Animated.Text entering={rise(0)} style={styles.heroTitle}>레이스 완주</Animated.Text>
                                <Animated.Text entering={rise(1)} style={styles.goalTitle} numberOfLines={2}>
                                    {report.goalTitle}
                                </Animated.Text>
                                <Animated.View entering={rise(2)}>
                                    <StatusBadge status={report.status} />
                                </Animated.View>
                            </View>

                            <Animated.View entering={rise(3)}>
                                <Card padding={20}>
                                    <Text style={styles.label}>최종 달성률</Text>
                                    <View style={styles.rateRow}>
                                        <MorphText value={rate} style={styles.rateValue} />
                                        <Text style={styles.rateUnit}>%</Text>
                                    </View>
                                    <Progress percent={Math.min(report.finalCompletionRate, 100)} height={10} delay={300} />
                                </Card>
                            </Animated.View>

                            <Animated.View entering={rise(4)}>
                                <Text style={styles.section}>LAP 기록</Text>
                                <View style={styles.tiles}>
                                    <Tile label="총 체크인" value={`${report.successfulCheckins}/${report.totalCheckins}`} unit="회" />
                                    <Tile label="최장 연속" value={report.longestStreak} unit="일" hot />
                                    <Tile label="참여일" value={`${report.activeDays}/${report.totalDays}`} unit="일" />
                                    <Tile label="AI 재설계" value={report.aiRedesignCount} unit="회" />
                                </View>
                            </Animated.View>

                            {report.topFailureReasons.length > 0 && (
                                <Animated.View entering={rise(5)}>
                                    <Card padding={0}>
                                        <Text style={styles.cardHead}>AI 분석 — 주요 장애물</Text>
                                        {report.topFailureReasons.map((reason, idx) => (
                                            <View key={idx} style={[styles.reasonRow, idx > 0 && styles.divider]}>
                                                <View style={[styles.num, idx === 0 && styles.numOn]}>
                                                    <Text style={[styles.numText, idx === 0 && styles.numTextOn]}>{idx + 1}</Text>
                                                </View>
                                                <Text style={styles.reasonText}>{reason}</Text>
                                            </View>
                                        ))}
                                    </Card>
                                </Animated.View>
                            )}

                            <Animated.View entering={rise(6)}>
                                <Card tone="red" padding={20} style={styles.aiCard}>
                                    <Aura height={180} strength={0.7} fade={null} />
                                    <View style={styles.aiHead}>
                                        <Ionicons name="sparkles" size={14} color={V4.red} />
                                        <Text style={styles.aiLabel}>AI 감독관 · 다음 레이스 전략</Text>
                                    </View>
                                    <StreamText
                                        text={report.nextActionRecommendation}
                                        style={styles.aiText}
                                        delay={600}
                                        maxDuration={1400}
                                    />
                                </Card>
                            </Animated.View>

                            {!!report.encouragementMessage && (
                                <Animated.Text entering={rise(7)} style={styles.encourage}>
                                    “{report.encouragementMessage}”
                                </Animated.Text>
                            )}
                        </ScrollView>

                        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                            {onOpenReport && (
                                <Button
                                    label={openingReport ? 'AI가 리포트를 쓰는 중...' : '퍼스널 완주 리포트 보기'}
                                    icon={openingReport ? undefined : 'document-text-outline'}
                                    loading={openingReport}
                                    onPress={onOpenReport}
                                    style={styles.reportBtn}
                                />
                            )}
                            <Button
                                label="다음 레이스 준비하기"
                                icon="arrow-forward"
                                variant={onOpenReport ? 'secondary' : 'primary'}
                                onPress={onClose}
                            />
                        </View>
                    </>
                )}
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: V4.page },

    bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 6 },
    iconSlot: { width: 40 },
    barTitle: { flex: 1, textAlign: 'center', ...T.bodyB, color: V4.ink },

    center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingBottom: 60 },
    centerText: { ...T.small, color: V4.ink3 },

    scroll: { paddingHorizontal: L4.pad, paddingTop: 8, paddingBottom: 24, gap: 16 },

    hero: { alignItems: 'center', paddingTop: 6, paddingBottom: 4 },
    crest: {
        width: 76, height: 76, borderRadius: 38, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    heroTitle: { ...T.title, color: V4.ink, marginTop: 16 },
    goalTitle: { ...T.body, color: V4.ink2, textAlign: 'center', marginTop: 6 },

    badge: {
        flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 12,
        backgroundColor: V4.redSoft, borderRadius: R4.full, paddingHorizontal: 12, paddingVertical: 6,
    },
    badgeSolid: { backgroundColor: V4.red },
    badgeText: { ...T.caption, color: V4.red },
    badgeTextSolid: { color: V4.onRed },

    label: { ...T.small, color: V4.ink3 },
    rateRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 4, marginBottom: 14 },
    rateValue: { ...T.numLg, color: V4.ink },
    rateUnit: { ...T.h, color: V4.ink3, marginBottom: 6, marginLeft: 2 },

    section: { ...T.h, color: V4.ink, marginBottom: 10 },
    tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    tile: { width: '48%', flexGrow: 1, backgroundColor: V4.surface, borderRadius: R4.md, padding: 16, gap: 4 },
    tileLabel: { ...T.caption, color: V4.ink3 },
    tileRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
    tileValue: { ...T.num, fontSize: 24, lineHeight: 28, color: V4.ink },
    tileUnit: { ...T.small, color: V4.ink3 },

    cardHead: { ...T.bodyB, color: V4.ink, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 8 },
    reasonRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 18, paddingVertical: 13 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    num: {
        width: 24, height: 24, borderRadius: 12, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    numOn: { backgroundColor: V4.red },
    numText: { ...T.caption, color: V4.ink2 },
    numTextOn: { color: V4.onRed },
    reasonText: { flex: 1, ...T.body, color: V4.ink2 },

    aiCard: { overflow: 'hidden' },
    aiHead: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 10 },
    aiLabel: { ...T.caption, color: V4.red },
    aiText: { ...T.body, color: V4.ink },

    encourage: { ...T.body, color: V4.ink3, textAlign: 'center', paddingHorizontal: 8 },

    reportBtn: { marginBottom: 10 },

    footer: {
        paddingHorizontal: L4.pad, paddingTop: 12,
        backgroundColor: V4.bg,
        borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line,
    },
});
