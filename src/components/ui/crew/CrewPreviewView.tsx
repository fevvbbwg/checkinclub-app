import React from 'react';
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { Radius, Spacing } from '@/constants/theme';

const HERO_H = 300;

interface CrewPreviewViewProps {
    loading: boolean;
    crewDetail: any;
    actions: {
        handleGoBack: () => void;
        handleJoinCrew: () => void;
    };
}

const STATUS_MAP: Record<string, { label: string; color: string }> = {
    RECRUITING:       { label: '모집 중',   color: '#4FC3F7' },
    WAITING_TO_START: { label: '시작 대기', color: '#D4A017' },
    IN_PROGRESS:      { label: '레이스 중', color: '#FF7043' },
    COMPLETED:        { label: '완료',      color: '#9E9E9E' },
};

const THEME_COLORS: Record<string, string> = {
    '운동': '#FF6B6B', '독서': '#4ECDC4', '명상': '#A78BFA',
    '건강': '#34D399', '외국어': '#5B8DEF', '공부': '#FBBF24',
};

function formatDate(raw?: string) {
    if (!raw) return '—';
    const d = new Date(raw);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

function formatDateShort(raw?: string) {
    if (!raw) return '—';
    const d = new Date(raw);
    return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

function getDday(raw?: string) {
    if (!raw) return null;
    const diff = Math.ceil((new Date(raw).getTime() - Date.now()) / 86400000);
    if (diff < 0) return '마감';
    if (diff === 0) return 'D-day';
    return `D-${diff}`;
}

function raceDays(start?: string, end?: string) {
    if (!start || !end) return null;
    return Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / 86400000);
}

export default function CrewPreviewView({ loading, crewDetail, actions }: CrewPreviewViewProps) {
    const { theme } = useTheme();
    const C = theme.colors;
    const insets = useSafeAreaInsets();

    const crewName   = crewDetail?.name ?? crewDetail?.crewName ?? '크루 이름';
    const desc       = crewDetail?.description ?? '';
    const rule       = crewDetail?.rule ?? '';
    const goal       = crewDetail?.crewGoal ?? '';
    const trackTheme = crewDetail?.trackTheme ?? crewDetail?.crewType ?? '';
    const status     = crewDetail?.status ?? 'RECRUITING';
    const current    = crewDetail?.currentMembersCount ?? 0;
    const max        = crewDetail?.maxMembers ?? 0;
    const isPublic   = crewDetail?.isPublic !== false;
    const recruitEnd = crewDetail?.recruitEndDate;
    const startDate  = crewDetail?.startDate;
    const endDate    = crewDetail?.endDate;
    const fillPct    = max > 0 ? Math.min(current / max, 1) : 0;
    const spotsLeft  = Math.max(max - current, 0);
    const statusInfo = STATUS_MAP[status] ?? STATUS_MAP['RECRUITING'];
    const themeColor = THEME_COLORS[trackTheme] ?? C.primary;
    const dday       = getDday(recruitEnd);
    const isFull     = spotsLeft === 0;
    const days       = raceDays(startDate, endDate);

    const getImageUrl = (url?: string) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        const base = process.env.EXPO_PUBLIC_API_URL || '';
        let path = url.startsWith('/') ? url : `/images/checkins/${url}`;
        path = path.replace(/^\/uploads\//, '/images/');
        return `${base}${path}`;
    };

    if (loading) {
        return (
            <View style={[styles.root, { backgroundColor: C.bg200, alignItems: 'center', justifyContent: 'center' }]}>
                <ActivityIndicator color={C.primary} size="large" />
            </View>
        );
    }

    const imageUrl = getImageUrl(crewDetail?.coverImageUrl);

    const schedule = [
        { label: '모집 마감',  date: recruitEnd, color: statusInfo.color },
        { label: '레이스 시작', date: startDate,  color: C.primary },
        { label: '레이스 종료', date: endDate,    color: '#66BB6A' },
    ];

    return (
        <View style={[styles.root, { backgroundColor: C.bg200 }]}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 + insets.bottom }]}
            >
                <View style={styles.hero}>
                    {imageUrl ? (
                        <Image
                            source={{ uri: imageUrl }}
                            style={styles.heroImg}
                            resizeMode="cover"
                        />
                    ) : (
                        <View style={[styles.heroImg, { backgroundColor: themeColor }]} />
                    )}

                    <TouchableOpacity
                        style={[styles.backBtn, { top: insets.top + 12 }]}
                        onPress={actions.handleGoBack}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="chevron-back" size={20} color="#fff" />
                    </TouchableOpacity>

                    <View style={[styles.statusPill, { top: insets.top + 14, backgroundColor: statusInfo.color }]}>
                        <View style={styles.statusDot} />
                        <Text style={styles.statusPillText}>{statusInfo.label}</Text>
                    </View>

                    <View style={[styles.publicPill, { top: insets.top + 14 }]}>
                        <Ionicons
                            name={isPublic ? 'globe-outline' : 'lock-closed-outline'}
                            size={11}
                            color="rgba(255,255,255,0.85)"
                        />
                        <Text style={styles.publicPillText}>{isPublic ? '공개' : '비공개'}</Text>
                    </View>

                    <View style={[styles.heroBottom, { paddingBottom: Spacing.xl + 4 }]}>
                        {trackTheme ? (
                            <View style={styles.themeTag}>
                                <Text style={styles.themeTagText}>{trackTheme.toUpperCase()}</Text>
                            </View>
                        ) : null}
                        <Text style={styles.heroTitle} numberOfLines={2}>{crewName}</Text>
                        <Text style={styles.heroSub}>
                            {[
                                startDate ? `${formatDateShort(startDate)} 시작` : null,
                                endDate   ? `${formatDateShort(endDate)} 종료`   : null,
                            ].filter(Boolean).join('  ·  ') || '일정 미정'}
                        </Text>
                    </View>
                </View>

                <View style={[styles.card, styles.statsStrip, { backgroundColor: C.bg100 }]}>
                    <View style={styles.statCell}>
                        <Text style={[styles.statValue, { color: isFull ? '#FF7043' : C.text100 }]}>
                            {current}
                            <Text style={[styles.statValueSub, { color: C.text400 }]}>/{max}</Text>
                        </Text>
                        <Text style={[styles.statLabel, { color: C.text500 }]}>멤버</Text>
                    </View>
                    <View style={[styles.statSep, { backgroundColor: C.border100 }]} />
                    <View style={styles.statCell}>
                        <Text style={[styles.statValue, { color: dday === '마감' ? C.text400 : C.primary }]}>
                            {dday ?? '—'}
                        </Text>
                        <Text style={[styles.statLabel, { color: C.text500 }]}>모집 마감</Text>
                    </View>
                    <View style={[styles.statSep, { backgroundColor: C.border100 }]} />
                    <View style={styles.statCell}>
                        <Text style={[styles.statValue, { color: C.text100 }]}>
                            {days != null ? `${days}일` : '—'}
                        </Text>
                        <Text style={[styles.statLabel, { color: C.text500 }]}>레이스 기간</Text>
                    </View>
                </View>

                <View style={[styles.card, { backgroundColor: C.bg100 }]}>
                    <View style={styles.rowBetween}>
                        <Text style={[styles.cardLabel, { color: C.text300 }]}>멤버 현황</Text>
                        <Text style={[styles.cardLabelRight, { color: isFull ? '#FF7043' : C.text400 }]}>
                            {isFull ? '정원 마감' : `${spotsLeft}자리 남음`}
                        </Text>
                    </View>
                    <View style={[styles.progressBg, { backgroundColor: C.bg300 }]}>
                        <View style={[
                            styles.progressFill,
                            {
                                width: `${Math.max(Math.round(fillPct * 100), fillPct > 0 ? 2 : 0)}%`,
                                backgroundColor: fillPct >= 0.9 ? '#FF7043' : C.primary,
                            }
                        ]} />
                    </View>
                    <View style={styles.rowBetween}>
                        <Text style={[styles.caption, { color: C.text500 }]}>
                            {current}명 참여 중
                        </Text>
                        <Text style={[styles.caption, { color: C.text500 }]}>
                            {Math.round(fillPct * 100)}%
                        </Text>
                    </View>
                </View>

                {(desc || goal) ? (
                    <View style={[styles.card, { backgroundColor: C.bg100 }]}>
                        <Text style={[styles.cardLabel, { color: C.text300 }]}>크루 소개</Text>
                        {desc ? (
                            <Text style={[styles.bodyText, { color: C.text200, marginTop: Spacing.sm }]}>
                                {desc}
                            </Text>
                        ) : null}
                        {goal ? (
                            <View style={[styles.goalCard, { backgroundColor: themeColor + '12', borderLeftColor: themeColor }]}>
                                <Text style={[styles.goalCaption, { color: themeColor }]}>크루 목표</Text>
                                <Text style={[styles.goalText, { color: C.text100 }]}>{goal}</Text>
                            </View>
                        ) : null}
                    </View>
                ) : null}

                <View style={[styles.card, { backgroundColor: C.bg100 }]}>
                    <Text style={[styles.cardLabel, { color: C.text300 }]}>레이스 일정</Text>
                    <View style={{ marginTop: Spacing.lg }}>
                        {schedule.map((item, i) => (
                            <View key={i} style={styles.tlRow}>
                                <View style={styles.tlTrack}>
                                    <View style={[styles.tlDot, { backgroundColor: item.color }]} />
                                    {i < schedule.length - 1 && (
                                        <View style={[styles.tlLine, { backgroundColor: C.border100 }]} />
                                    )}
                                </View>
                                <View style={[styles.tlBody, i < schedule.length - 1 && { paddingBottom: Spacing.lg }]}>
                                    <Text style={[styles.tlLabel, { color: C.text400 }]}>{item.label}</Text>
                                    <Text style={[styles.tlDate, { color: C.text100 }]}>{formatDate(item.date)}</Text>
                                </View>
                                {i === 0 && dday ? (
                                    <View style={[styles.ddayTag, { borderColor: C.primary + '44', backgroundColor: C.primary + '12' }]}>
                                        <Text style={[styles.ddayText, { color: C.primary }]}>{dday}</Text>
                                    </View>
                                ) : null}
                            </View>
                        ))}
                    </View>
                </View>

                {rule ? (
                    <View style={[styles.card, { backgroundColor: C.bg100 }]}>
                        <Text style={[styles.cardLabel, { color: C.text300 }]}>크루 규칙</Text>
                        <Text style={[styles.bodyText, { color: C.text200, marginTop: Spacing.sm }]}>{rule}</Text>
                    </View>
                ) : null}
            </ScrollView>

            <View style={[
                styles.ctaBar,
                { backgroundColor: C.bg100, borderTopColor: C.border100, paddingBottom: insets.bottom + 8 }
            ]}>
                <View style={styles.ctaInfo}>
                    <Text style={[styles.ctaName, { color: C.text100 }]} numberOfLines={1}>
                        {crewName}
                    </Text>
                    <Text style={[styles.ctaMeta, { color: C.text400 }]}>
                        {current}/{max}명  ·  {statusInfo.label}
                    </Text>
                </View>
                <TouchableOpacity
                    style={[styles.ctaBtn, { backgroundColor: isFull ? C.bg300 : C.primary }]}
                    onPress={actions.handleJoinCrew}
                    disabled={isFull}
                    activeOpacity={0.85}
                >
                    <Text style={[styles.ctaBtnText, { color: isFull ? C.text400 : '#fff' }]}>
                        {isFull ? '정원 마감' : '가입하기'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1 },
    scrollContent: { gap: 8 },

    hero: { height: HERO_H, overflow: 'hidden' },
    heroImg: {
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    },
    backBtn: {
        position: 'absolute', left: Spacing.lg,
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: 'rgba(0,0,0,0.35)',
        alignItems: 'center', justifyContent: 'center',
    },
    statusPill: {
        position: 'absolute', left: Spacing.lg + 46,
        flexDirection: 'row', alignItems: 'center', gap: 5,
        paddingHorizontal: 12, paddingVertical: 7,
        borderRadius: Radius.full,
    },
    statusDot: {
        width: 6, height: 6, borderRadius: 3,
        backgroundColor: 'rgba(255,255,255,0.9)',
    },
    statusPillText: { color: '#fff', fontSize: 12, fontWeight: '700', fontFamily: 'Maru' },
    publicPill: {
        position: 'absolute', right: Spacing.lg,
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: 'rgba(0,0,0,0.35)',
        paddingHorizontal: 10, paddingVertical: 7,
        borderRadius: Radius.full,
    },
    publicPillText: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontFamily: 'Maru' },
    heroBottom: {
        position: 'absolute', left: Spacing.xl, right: Spacing.xl, bottom: 0,
    },
    themeTag: {
        alignSelf: 'flex-start',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)',
        paddingHorizontal: 9, paddingVertical: 3,
        borderRadius: Radius.full,
        marginBottom: 8,
    },
    themeTagText: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 10, fontWeight: '700', letterSpacing: 0.8, fontFamily: 'Maru',
    },
    heroTitle: {
        fontSize: 26, fontWeight: '800', color: '#fff', lineHeight: 34, fontFamily: 'Pretendard-Bold',
    },
    heroSub: { color: 'rgba(255,255,255,0.65)', fontSize: 13, marginTop: 5, fontFamily: 'Maru' },

    card: {
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.xl,
    },

    statsStrip: {
        flexDirection: 'row', alignItems: 'center',
    },
    statCell: { flex: 1, alignItems: 'center' },
    statValue: { fontSize: 22, fontWeight: '800', fontFamily: 'Pretendard-SemiBold' },
    statValueSub: { fontSize: 15, fontWeight: '500', fontFamily: 'Maru' },
    statLabel: { fontSize: 11, marginTop: 4, fontWeight: '500', fontFamily: 'Maru' },
    statSep: { width: 1, height: 36 },

    rowBetween: {
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Spacing.md,
    },
    cardLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 0.3, fontFamily: 'Maru' },
    cardLabelRight: { fontSize: 12, fontWeight: '600', fontFamily: 'Maru' },
    caption: { fontSize: 11, fontFamily: 'Maru' },

    progressBg: {
        height: 6, borderRadius: 3, overflow: 'hidden',
        marginBottom: Spacing.sm,
    },
    progressFill: { height: '100%', borderRadius: 3 },

    bodyText: { fontSize: 14, lineHeight: 23, fontFamily: 'Maru' },
    goalCard: {
        marginTop: Spacing.lg,
        borderLeftWidth: 3, borderRadius: Radius.sm,
        padding: Spacing.md,
    },
    goalCaption: { fontSize: 11, fontWeight: '700', marginBottom: 5, letterSpacing: 0.3, fontFamily: 'Maru' },
    goalText: { fontSize: 14, fontWeight: '600', lineHeight: 22, fontFamily: 'Pretendard-SemiBold' },

    tlRow: { flexDirection: 'row', alignItems: 'flex-start' },
    tlTrack: {
        width: 20, alignItems: 'center',
        marginRight: Spacing.md, paddingTop: 3,
    },
    tlDot: { width: 10, height: 10, borderRadius: 5 },
    tlLine: { width: 1.5, flex: 1, minHeight: 24, marginTop: 4 },
    tlBody: { flex: 1 },
    tlLabel: { fontSize: 11, fontWeight: '600', marginBottom: 3, fontFamily: 'Maru' },
    tlDate: { fontSize: 15, fontWeight: '700', fontFamily: 'Maru' },
    ddayTag: {
        borderWidth: 1, borderRadius: Radius.full,
        paddingHorizontal: 10, paddingVertical: 3,
        alignSelf: 'center',
    },
    ddayText: { fontSize: 12, fontWeight: '800', fontFamily: 'Maru' },

    ctaBar: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg,
        borderTopWidth: StyleSheet.hairlineWidth,
    },
    ctaInfo: { flex: 1, marginRight: Spacing.md },
    ctaName: { fontSize: 14, fontWeight: '700', marginBottom: 2, fontFamily: 'Maru' },
    ctaMeta: { fontSize: 12, fontFamily: 'Maru' },
    ctaBtn: {
        paddingHorizontal: 26, paddingVertical: 14,
        borderRadius: Radius.full,
    },
    ctaBtnText: { fontSize: 15, fontWeight: '700', fontFamily: 'Maru' },
});
