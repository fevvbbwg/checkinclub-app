import React, { useEffect, useMemo, useState } from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, {
    FadeIn,
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withSequence,
    withTiming,
    withSpring,
    Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';
import type { CheckinCarEmotion } from '@/components/character/characterTypes';
import CrewCalendarModal, { FeedItem, MemberInfo } from './CrewCalendarModal';


type RaceViewMode = 'top5' | 'proximity';

interface MemberProgressItem {
    id: number;
    name: string;
    progress: number;
    isMe: boolean;
}

interface MyActionItem {
    id: number;
    title: string;
    desc: string;
    difficultyLevel?: number;
    recurrenceRule?: string;
    currentStreak?: number;
    completionRate?: number;
    successfulCheckins?: number;
    kind?: 'EXECUTION' | 'MEASUREMENT';
}

interface CrewDashboardTabProps {
    memberProgress: MemberProgressItem[];
    myActions: MyActionItem[];
    feeds: FeedItem[];
    members: MemberInfo[];
    handleGoToCheckIn?: (actionId: number) => void;
    onDesignClick?: () => void;
    isRaceActive?: boolean;
    getFullImageUrl: (url?: string) => string | null;
    onToggleLike?: (checkInId: number, isLiked: boolean) => void;
}

const MEMBER_COLORS = [
    '#E8192C', '#2B4FA8', '#1E3F94', '#F39B28',
    '#1E3F94', '#2B4FA8', '#E8192C', '#1E3F94',
];


function getCrewEmotion(myProgress: number, isRaceActive: boolean): CheckinCarEmotion {
    if (!isRaceActive) return 'instruct';
    if (myProgress >= 90) return 'overjoyed';
    if (myProgress >= 60) return 'happy';
    if (myProgress >= 30) return 'annoyed';
    return 'sad';
}

function CrewCharacterBanner({ myProgress, isRaceActive, C, shadows }: { myProgress: number; isRaceActive: boolean; C: any; shadows: any }) {
    const emotion = getCrewEmotion(myProgress, isRaceActive);
    const floatY = useSharedValue(0);
    const scale = useSharedValue(0.88);

    useEffect(() => {
        scale.value = withSpring(1, { damping: 8, stiffness: 160 }, () => {
            floatY.value = withRepeat(
                withSequence(
                    withTiming(-6, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
                    withTiming(0, { duration: 1000, easing: Easing.inOut(Easing.sin) }),
                ),
                -1, true,
            );
        });
    }, []);

    const animStyle = useAnimatedStyle(() => ({ transform: [{ translateY: floatY.value }, { scale: scale.value }] }));

    const message = !isRaceActive
        ? '레이스가 시작되면 함께 달려요!'
        : myProgress >= 90 ? '거의 다 왔어요! 마지막 스퍼트!'
        : myProgress >= 60 ? `${myProgress}% 달성! 잘 달리고 있어요.`
        : myProgress >= 30 ? `${myProgress}% 완료. 페이스를 올려봐요!`
        : '지금 출발하면 충분히 따라잡을 수 있어요!';

    return (
        <View style={[bannerStyles.container, { backgroundColor: C.bg300, borderColor: C.border100 }, shadows.card]}>
            <Animated.View style={animStyle}>
                <CheckinCarCharacter emotion={emotion} width={88} height={88} />
            </Animated.View>
            <View style={bannerStyles.textBox}>
                <Text style={[bannerStyles.label, { color: C.text400 }]}>AI 감독관</Text>
                <Text style={[bannerStyles.message, { color: C.text200 }]}>{message}</Text>
                {isRaceActive && (
                    <View style={[bannerStyles.progressBar, { backgroundColor: C.bg500 }]}>
                        <View style={[bannerStyles.progressFill, { width: `${myProgress}%` as any, backgroundColor: C.primary }]} />
                    </View>
                )}
            </View>
        </View>
    );
}

const bannerStyles = StyleSheet.create({
    container: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.lg, borderWidth: 1.5, padding: Spacing.lg, marginBottom: Spacing.lg, gap: Spacing.md },
    textBox: { flex: 1, gap: 4 },
    label: { fontSize: 12, fontWeight: '400', letterSpacing: 0.3 },
    message: { fontSize: 12, fontWeight: '400', lineHeight: 18 },
    progressBar: { height: 6, borderRadius: 6, marginTop: 6, overflow: 'hidden' },
    progressFill: { height: '100%', borderRadius: 6 },
});


const MEDALS = ['🥇', '🥈', '🥉'];
function rankLabel(rank: number) { return rank <= 3 ? MEDALS[rank - 1] : `${rank}`; }


function Top5View({ members, C }: { members: MemberProgressItem[]; C: any }) {
    const top5 = useMemo(() => [...members].sort((a, b) => b.progress - a.progress).slice(0, 5), [members]);
    if (top5.length === 0) return <Text style={[styles.placeholder, { color: C.text500 }]}>아직 진행 데이터가 없어요.</Text>;
    const leader = top5[0];

    return (
        <Animated.View entering={FadeIn.duration(220)}>
            {top5.map((member, idx) => {
                const rank = idx + 1;
                const gapFromLeader = leader.progress - member.progress;
                const barColor = member.isMe ? C.primary : idx === 0 ? '#F39B28' : C.text300;
                return (
                    <View key={member.id} style={[styles.rankRow, { borderBottomColor: C.border200 }, member.isMe && { backgroundColor: C.primaryGlow, borderRadius: Radius.sm, paddingHorizontal: Spacing.xs }]}>
                        <Text style={[styles.rankBadge, { color: rank <= 3 ? '#F39B28' : C.text400 }]}>{rankLabel(rank)}</Text>
                        <View style={[styles.rankAvatar, { backgroundColor: member.isMe ? C.primary : C.bg400, borderColor: barColor + '80' }]}>
                            <Text style={styles.rankAvatarText}>{member.name.slice(0, 1)}</Text>
                        </View>
                        <Text style={[styles.rankName, { color: member.isMe ? C.primary : C.text200 }]} numberOfLines={1}>
                            {member.name}{member.isMe ? ' (나)' : ''}
                        </Text>
                        <View style={[styles.rankBarBg, { backgroundColor: C.bg500 }]}>
                            <View style={[styles.rankBarFill, { width: `${member.progress}%` as any, backgroundColor: barColor }]} />
                        </View>
                        <View style={styles.rankRight}>
                            <Text style={[styles.rankPercent, { color: C.text200 }]}>{member.progress}%</Text>
                            {idx > 0 && gapFromLeader > 0 && <Text style={[styles.rankGap, { color: C.text500 }]}>-{gapFromLeader}%</Text>}
                        </View>
                    </View>
                );
            })}
        </Animated.View>
    );
}

function ProximityView({ members, C }: { members: MemberProgressItem[]; C: any }) {
    const sortedAll = useMemo(() => [...members].sort((a, b) => b.progress - a.progress), [members]);
    const meIdx = sortedAll.findIndex((m) => m.isMe);
    if (meIdx === -1 || members.length === 0) return <Text style={[styles.placeholder, { color: C.text500 }]}>내 진행 데이터가 없어요.</Text>;

    const myProgress = sortedAll[meIdx].progress;
    const scopeStart = Math.max(0, meIdx - 2);
    const scopeEnd = Math.min(sortedAll.length, meIdx + 3);
    const scope = sortedAll.slice(scopeStart, scopeEnd);
    const aheadMember = meIdx > 0 ? sortedAll[meIdx - 1] : null;
    const motivText = meIdx === 0
        ? '현재 1위로 달리고 있어요! 이 속도를 유지하세요 🏁'
        : `${aheadMember!.name}님과 ${aheadMember!.progress - myProgress}% 차이로 바짝 쫓고 있습니다!`;

    return (
        <Animated.View entering={FadeIn.duration(220)}>
            <View style={[styles.motivBanner, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}>
                <Ionicons name="flash" size={13} color={C.primary} />
                <Text style={[styles.motivText, { color: C.primary }]}>{motivText}</Text>
            </View>
            {scope.map((member, idx) => {
                const rank = scopeStart + idx + 1;
                const isMe = member.isMe;
                const diff = isMe ? null : member.progress - myProgress;
                const isAhead = diff !== null && diff > 0;
                return (
                    <View key={member.id} style={[styles.scopeRow, { borderBottomColor: C.border200 }, isMe && { backgroundColor: C.primaryGlow, borderRadius: Radius.md, borderWidth: 1.5, borderColor: C.primaryBorder, marginVertical: 4 }]}>
                        <Text style={[styles.scopeRank, { color: rank <= 3 ? '#F39B28' : C.text400 }]}>{rankLabel(rank)}</Text>
                        <View style={[styles.scopeAvatar, { backgroundColor: isMe ? C.primary : C.bg400, borderColor: isMe ? C.primary : C.border200 }]}>
                            <Text style={styles.scopeAvatarText}>{member.name.slice(0, 1)}</Text>
                        </View>
                        <Text style={[styles.scopeName, { color: isMe ? C.primary : C.text200 }]} numberOfLines={1}>
                            {member.name}{isMe ? ' (나)' : ''}
                        </Text>
                        <View style={{ flex: 1 }} />
                        {diff !== null && (
                            <View style={[styles.diffBadge, { backgroundColor: isAhead ? '#E8192C18' : '#1E3F9418', borderColor: isAhead ? '#E8192C40' : '#1E3F9440' }]}>
                                <Text style={[styles.diffText, { color: isAhead ? '#E8192C' : '#1E3F94' }]}>
                                    {diff > 0 ? `+${diff}%` : `${diff}%`}
                                </Text>
                            </View>
                        )}
                        <Text style={[styles.scopeProgress, { color: C.text400 }]}>{member.progress}%</Text>
                    </View>
                );
            })}
            <Text style={[styles.scopeNote, { color: C.text500 }]}>내 순위 ±2명 범위 표시</Text>
        </Animated.View>
    );
}

function RaceMapCard({ memberProgress, C, shadows }: { memberProgress: MemberProgressItem[]; C: any; shadows: any }) {
    const [mode, setMode] = useState<RaceViewMode>('top5');
    return (
        <View style={[styles.contentCard, { backgroundColor: C.bg300, borderColor: C.border100 }, shadows.card]}>
            <View style={styles.cardHeader}>
                <Text style={[styles.sectionTitle, { color: C.text200 }]}>레이스 맵</Text>
                <View style={[styles.toggle, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                    {(['top5', 'proximity'] as const).map((m) => (
                        <TouchableOpacity
                            key={m}
                            style={[styles.toggleBtn, mode === m && { backgroundColor: C.primary }]}
                            onPress={() => setMode(m)}
                            activeOpacity={0.8}
                        >
                            <Ionicons name={m === 'top5' ? 'trophy-outline' : 'locate-outline'} size={11} color={mode === m ? '#fff' : C.text400} />
                            <Text style={[styles.toggleLabel, { color: mode === m ? '#fff' : C.text400 }]}>
                                {m === 'top5' ? ' Top 5' : ' 근접'}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
            {mode === 'top5' ? <Top5View members={memberProgress} C={C} /> : <ProximityView members={memberProgress} C={C} />}
        </View>
    );
}


const KIND_CONFIG = {
    EXECUTION: { label: '실행형', color: '#E8192C', bg: '#2A0A0A' },
    MEASUREMENT: { label: '측정형', color: '#2B4FA8', bg: '#0C1929' },
};

const RECURRENCE_LABEL: Record<string, string> = {
    DAILY: '매일', WEEKLY: '매주', MONTHLY: '매월',
};

function DifficultyDots({ level, color }: { level: number; color: string }) {
    return (
        <View style={{ flexDirection: 'row', gap: 3 }}>
            {Array.from({ length: 5 }).map((_, i) => (
                <View key={i} style={[dotStyles.dot, { backgroundColor: i < level ? color : color + '30' }]} />
            ))}
        </View>
    );
}

const dotStyles = StyleSheet.create({
    dot: { width: 7, height: 7, borderRadius: 6 },
});

function ActionCard({ action, isRaceActive, onCheckIn, C, shadows }: {
    action: MyActionItem;
    isRaceActive: boolean;
    onCheckIn: () => void;
    C: any;
    shadows: any;
}) {
    const kind = action.kind ?? 'EXECUTION';
    const cfg = KIND_CONFIG[kind] ?? KIND_CONFIG.EXECUTION;
    const recLabel = RECURRENCE_LABEL[action.recurrenceRule ?? 'DAILY'] ?? action.recurrenceRule ?? '매일';
    const streak = action.currentStreak ?? 0;
    const checkins = action.successfulCheckins ?? 0;
    const rate = action.completionRate ?? 0;
    const diff = action.difficultyLevel ?? 1;

    return (
        <View style={[actionCardStyles.card, { backgroundColor: C.bg300, borderColor: C.border100 }, shadows.card]}>
            <View style={[actionCardStyles.accentBar, { backgroundColor: cfg.color }]} />

            <View style={actionCardStyles.body}>
                <View style={actionCardStyles.badgeRow}>
                    <View style={[actionCardStyles.badge, { backgroundColor: cfg.bg, borderColor: cfg.color + '50' }]}>
                        <Text style={[actionCardStyles.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
                    </View>
                    <View style={[actionCardStyles.badge, { backgroundColor: C.bg400, borderColor: C.border200 }]}>
                        <Ionicons name="refresh-outline" size={10} color={C.text400} />
                        <Text style={[actionCardStyles.badgeText, { color: C.text400 }]}>{recLabel}</Text>
                    </View>
                    <View style={{ flex: 1 }} />
                    <DifficultyDots level={diff} color={cfg.color} />
                </View>

                <Text style={[actionCardStyles.title, { color: C.text100 }]} numberOfLines={2}>
                    {action.title}
                </Text>

                {!!action.desc && (
                    <Text style={[actionCardStyles.desc, { color: C.text400 }]} numberOfLines={2}>
                        {action.desc}
                    </Text>
                )}

                <View style={actionCardStyles.statsRow}>
                    <View style={actionCardStyles.statItem}>
                        <Text style={actionCardStyles.statEmoji}>🔥</Text>
                        <Text style={[actionCardStyles.statValue, { color: streak > 0 ? '#F39B28' : C.text400 }]}>
                            {streak}일
                        </Text>
                        <Text style={[actionCardStyles.statLabel, { color: C.text500 }]}>연속</Text>
                    </View>
                    <View style={[actionCardStyles.statDivider, { backgroundColor: C.border100 }]} />
                    <View style={actionCardStyles.statItem}>
                        <Ionicons name="checkmark-circle-outline" size={14} color={checkins > 0 ? C.success : C.text500} />
                        <Text style={[actionCardStyles.statValue, { color: checkins > 0 ? C.success : C.text400 }]}>
                            {checkins}회
                        </Text>
                        <Text style={[actionCardStyles.statLabel, { color: C.text500 }]}>완주</Text>
                    </View>
                    {rate > 0 && (
                        <>
                            <View style={[actionCardStyles.statDivider, { backgroundColor: C.border100 }]} />
                            <View style={actionCardStyles.statItem}>
                                <Text style={[actionCardStyles.statValue, { color: cfg.color }]}>{rate}%</Text>
                                <Text style={[actionCardStyles.statLabel, { color: C.text500 }]}>달성</Text>
                            </View>
                        </>
                    )}
                </View>

                {rate > 0 && (
                    <View style={[actionCardStyles.progressTrack, { backgroundColor: C.border100 }]}>
                        <View style={[actionCardStyles.progressFill, { width: `${Math.min(rate, 100)}%` as any, backgroundColor: cfg.color }]} />
                    </View>
                )}

                <TouchableOpacity
                    style={[
                        actionCardStyles.checkInBtn,
                        isRaceActive
                            ? { backgroundColor: cfg.color }
                            : { backgroundColor: C.bg400, borderWidth: 1.5, borderColor: C.border200 },
                    ]}
                    onPress={onCheckIn}
                    disabled={!isRaceActive}
                    activeOpacity={0.8}
                >
                    {isRaceActive
                        ? <Ionicons name="flash" size={14} color="#fff" />
                        : <Ionicons name="lock-closed-outline" size={13} color={C.text500} />}
                    <Text style={[actionCardStyles.checkInBtnText, { color: isRaceActive ? '#fff' : C.text500 }]}>
                        {isRaceActive ? 'Check-In' : '레이스 시작 후 가능'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const actionCardStyles = StyleSheet.create({
    card: { width: 220, borderRadius: Radius.xl, borderWidth: 1.5, overflow: 'hidden' },
    accentBar: { height: 5 },
    body: { padding: Spacing.md, gap: Spacing.sm },
    badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 5, flexWrap: 'wrap' },
    badge: {
        flexDirection: 'row', alignItems: 'center', gap: 3,
        paddingHorizontal: Spacing.sm, paddingVertical: 3,
        borderRadius: Radius.full, borderWidth: 1.5,
    },
    badgeText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    title: { fontFamily: 'Mona', fontSize: 12, lineHeight: 18 },
    desc: { fontSize: 12, lineHeight: 18, fontFamily: 'Mona' },
    statsRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: 2 },
    statItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    statEmoji: { fontSize: 12 },
    statValue: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    statLabel: { fontSize: 12, fontFamily: 'Mona' },
    statDivider: { width: 1, height: 12 },
    progressTrack: { height: 5, borderRadius: 6, overflow: 'hidden' },
    progressFill: { height: '100%', borderRadius: 6 },
    checkInBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: 5, borderRadius: Radius.full, paddingVertical: 10, marginTop: 4,
    },
    checkInBtnText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
});


function CompactCheckInCard({ feed, color, getFullImageUrl, C }: {
    feed: FeedItem; color: string;
    getFullImageUrl: (url?: string) => string | null;
    C: any;
}) {
    const dateStr = feed.checkinDate
        ? feed.checkinDate.slice(5, 10).replace('-', '/')
        : '';

    return (
        <View style={[compactStyles.card, { backgroundColor: C.bg400, borderColor: C.border100, borderLeftColor: color }]}>
            <View style={[compactStyles.avatar, { backgroundColor: color + '25' }]}>
                {feed.profileImageUrl ? (
                    <Image
                        source={{ uri: getFullImageUrl(feed.profileImageUrl) || undefined }}
                        style={{ width: '100%', height: '100%' }}
                    />
                ) : (
                    <Text style={[compactStyles.avatarText, { color }]}>
                        {feed.nickname?.slice(0, 1) ?? '?'}
                    </Text>
                )}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={[compactStyles.nickname, { color: C.text100 }]}>{feed.nickname}</Text>
                    <Text style={[compactStyles.action, { color }]} numberOfLines={1}>{feed.actionTitle}</Text>
                </View>
                {!!feed.note && (
                    <Text style={[compactStyles.note, { color: C.text400 }]} numberOfLines={1}>
                        {feed.note}
                    </Text>
                )}
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Text style={[compactStyles.date, { color: C.text500 }]}>{dateStr}</Text>
                <Ionicons name="checkmark-circle" size={14} color={C.success} />
            </View>
        </View>
    );
}

const compactStyles = StyleSheet.create({
    card: {
        flexDirection: 'row', alignItems: 'center',
        borderRadius: Radius.lg, borderWidth: 1.5, borderLeftWidth: 3,
        padding: Spacing.md, gap: Spacing.sm, marginBottom: Spacing.sm,
    },
    avatar: { width: 34, height: 34, borderRadius: 20, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
    avatarText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    nickname: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    action: { fontSize: 12, fontWeight: '400', flex: 1, fontFamily: 'Mona' },
    note: { fontSize: 12, fontFamily: 'Mona' },
    date: { fontSize: 12, fontFamily: 'Mona' },
});


export default function CrewDashboardTab({
    memberProgress,
    myActions,
    feeds,
    members,
    handleGoToCheckIn,
    onDesignClick,
    isRaceActive = false,
    getFullImageUrl,
    onToggleLike,
}: CrewDashboardTabProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const [feedMemberFilter, setFeedMemberFilter] = useState<string | null>(null);
    const [calendarVisible, setCalendarVisible] = useState(false);

    const myProgress = useMemo(() => memberProgress.find((m) => m.isMe)?.progress ?? 0, [memberProgress]);

    const memberColorMap = useMemo(() => {
        const map: Record<string, string> = {};
        members.forEach((m, idx) => { map[m.name] = MEMBER_COLORS[idx % MEMBER_COLORS.length]; });
        return map;
    }, [members]);

    const filteredFeeds = useMemo(() => {
        const base = feedMemberFilter
            ? feeds.filter((f) => f.nickname === feedMemberFilter)
            : feeds;
        return base.slice(0, 5);
    }, [feeds, feedMemberFilter]);

    return (
        <View>
            <CrewCalendarModal
                visible={calendarVisible}
                feeds={feeds}
                members={members}
                getFullImageUrl={getFullImageUrl}
                onClose={() => setCalendarVisible(false)}
            />

            <CrewCharacterBanner
                myProgress={myProgress}
                isRaceActive={isRaceActive}
                C={C}
                shadows={theme.shadows}
            />

            <RaceMapCard memberProgress={memberProgress} C={C} shadows={theme.shadows} />

            <View style={[styles.contentCard, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
                <View style={styles.cardHeader}>
                    <Text style={[styles.sectionTitle, { color: C.text200 }]}>진행중인 내 Action</Text>
                    {myActions.length > 0 && (
                        <View style={[styles.countPill, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}>
                            <Text style={[styles.countPillText, { color: C.primary }]}>{myActions.length}개</Text>
                        </View>
                    )}
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.md, paddingBottom: 4 }}>
                    {myActions.length === 0 ? (
                        <View style={[S.emptyBox, { flex: 1, paddingVertical: Spacing.huge, minWidth: 280 }]}>
                            <Text style={[styles.placeholder, { color: C.text500, marginBottom: Spacing.lg }]}>
                                아직 설계된 액션이 없어요.
                            </Text>
                            <TouchableOpacity
                                style={[S.btnPrimary, theme.shadows.red, { paddingHorizontal: Spacing.xl }]}
                                onPress={onDesignClick}
                            >
                                <Text style={S.btnPrimaryText}>나만의 레이스 코스 설계하기</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        myActions.map((action) => (
                            <ActionCard
                                key={action.id}
                                action={action}
                                isRaceActive={isRaceActive}
                                onCheckIn={() => handleGoToCheckIn?.(action.id)}
                                C={C}
                                shadows={theme.shadows}
                            />
                        ))
                    )}
                </ScrollView>
            </View>

            <View style={[styles.contentCard, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
                <View style={styles.cardHeader}>
                    <Text style={[styles.sectionTitle, { color: C.text200 }]}>크루 체크인 현황</Text>
                    <TouchableOpacity
                        style={[styles.calBtn, { borderColor: C.primaryBorder, backgroundColor: C.primaryGlow }]}
                        onPress={() => setCalendarVisible(true)}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="calendar-outline" size={13} color={C.primary} />
                        <Text style={[styles.calBtnText, { color: C.primary }]}>캘린더</Text>
                    </TouchableOpacity>
                </View>

                {members.length > 0 && (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.memberFilter}
                    >
                        <TouchableOpacity
                            style={[styles.memberChip, {
                                backgroundColor: feedMemberFilter === null ? C.primary : C.bg400,
                                borderColor: feedMemberFilter === null ? C.primary : C.border100,
                            }]}
                            onPress={() => setFeedMemberFilter(null)}
                        >
                            <Text style={[styles.memberChipText, { color: feedMemberFilter === null ? '#fff' : C.text300 }]}>전체</Text>
                        </TouchableOpacity>
                        {members.map((m) => {
                            const isSelected = feedMemberFilter === m.name;
                            const color = memberColorMap[m.name];
                            return (
                                <TouchableOpacity
                                    key={m.id}
                                    style={[styles.memberChip, {
                                        backgroundColor: isSelected ? color + '20' : C.bg400,
                                        borderColor: isSelected ? color : C.border100,
                                    }]}
                                    onPress={() => setFeedMemberFilter(isSelected ? null : m.name)}
                                >
                                    <View style={[styles.memberDot, { backgroundColor: color }]} />
                                    <Text style={[styles.memberChipText, { color: isSelected ? color : C.text300 }]}>{m.name}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                )}

                {filteredFeeds.length === 0 ? (
                    <View style={[S.emptyBox, { paddingVertical: Spacing.xxl }]}>
                        <Ionicons name="chatbubbles-outline" size={28} color={C.text400} />
                        <Text style={[S.emptyText, { marginTop: Spacing.sm }]}>아직 체크인 기록이 없어요.</Text>
                    </View>
                ) : (
                    <>
                        {filteredFeeds.map((f) => (
                            <CompactCheckInCard
                                key={f.checkInId}
                                feed={f}
                                color={memberColorMap[f.nickname] || C.primary}
                                getFullImageUrl={getFullImageUrl}
                                C={C}
                            />
                        ))}
                        {feeds.length > 5 && (
                            <TouchableOpacity
                                style={styles.moreBtn}
                                onPress={() => setCalendarVisible(true)}
                                activeOpacity={0.7}
                            >
                                <Text style={[styles.moreBtnText, { color: C.text400 }]}>
                                    캘린더에서 전체 보기 ({feeds.length}건)
                                </Text>
                                <Ionicons name="chevron-forward" size={13} color={C.text400} />
                            </TouchableOpacity>
                        )}
                    </>
                )}
            </View>
        </View>
    );
}


const styles = StyleSheet.create({
    contentCard: { borderRadius: Radius.lg, borderWidth: 1.5, padding: Spacing.xl, marginBottom: Spacing.lg },
    cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.lg },
    sectionTitle: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    placeholder: { fontSize: 12, textAlign: 'center', fontFamily: 'Mona' },
    countPill: {
        paddingHorizontal: Spacing.sm, paddingVertical: 3,
        borderRadius: Radius.full, borderWidth: 1.5,
    },
    countPillText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },

    calBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        paddingHorizontal: Spacing.md, paddingVertical: 6,
        borderRadius: Radius.full, borderWidth: 1.5,
    },
    calBtnText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },

    memberFilter: {
        flexDirection: 'row', gap: Spacing.sm,
        marginBottom: Spacing.md,
    },
    memberChip: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        paddingHorizontal: Spacing.md, paddingVertical: 6,
        borderRadius: Radius.full, borderWidth: 1.5,
    },
    memberDot: { width: 7, height: 7, borderRadius: 6 },
    memberChipText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },

    moreBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: 4, paddingTop: Spacing.sm,
    },
    moreBtnText: { fontSize: 12, fontFamily: 'Mona' },

    toggle: { flexDirection: 'row', borderRadius: Radius.full, borderWidth: 1.5, padding: 3 },
    toggleBtn: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.full, paddingHorizontal: Spacing.sm, paddingVertical: 5 },
    toggleLabel: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },

    rankRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, borderBottomWidth: 1.5, gap: Spacing.sm },
    rankBadge: { fontSize: 12, width: 28, textAlign: 'center', fontFamily: 'Mona' },
    rankAvatar: { width: 30, height: 30, borderRadius: 18, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center' },
    rankAvatarText: { color: '#fff', fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    rankName: { fontSize: 12, fontWeight: '400', flex: 1, maxWidth: 72, fontFamily: 'Mona' },
    rankBarBg: { flex: 2, height: 8, borderRadius: 6, overflow: 'hidden' },
    rankBarFill: { height: '100%', borderRadius: 6 },
    rankRight: { alignItems: 'flex-end', width: 42 },
    rankPercent: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    rankGap: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },

    motivBanner: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, borderWidth: 1.5, borderRadius: Radius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, marginBottom: Spacing.md },
    motivText: { fontSize: 12, fontWeight: '400', flex: 1, lineHeight: 18, fontFamily: 'Mona' },
    scopeRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, paddingHorizontal: Spacing.xs, borderBottomWidth: 1.5, gap: Spacing.sm },
    scopeRank: { fontSize: 12, width: 28, textAlign: 'center', fontFamily: 'Mona' },
    scopeAvatar: { width: 28, height: 28, borderRadius: 18, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center' },
    scopeAvatarText: { color: '#fff', fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    scopeName: { fontSize: 12, fontWeight: '400', maxWidth: 80, fontFamily: 'Mona' },
    diffBadge: { borderWidth: 1.5, borderRadius: Radius.xs, paddingHorizontal: 6, paddingVertical: 2 },
    diffText: { fontSize: 12, fontWeight: '400', fontFamily: 'Mona' },
    scopeProgress: { fontSize: 12, fontWeight: '400', width: 36, textAlign: 'right', fontFamily: 'Mona' },
    scopeNote: { fontSize: 12, textAlign: 'center', marginTop: Spacing.sm, fontFamily: 'Mona' },
});
