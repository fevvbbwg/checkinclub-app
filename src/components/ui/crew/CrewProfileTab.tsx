import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { Radius, Spacing } from '@/constants/theme';
import type { ProfileResponse } from '@/types/profile';

interface MyCrewProfileTabProps {
    crewInfo: { myName: string; myLevel: string };
    myCheckIns: { id: number; imageUrl?: string }[];
    myFeeds: any[];
    myProfile: ProfileResponse | null;
    myActions: any[];
    crewId?: number;
    myGoalId?: number | null;
    getFullImageUrl: (url?: string) => string | null;
}

function formatDate(dateString?: string) {
    if (!dateString) return '';
    const d = new Date(dateString);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

export default function CrewProfileTab({
    crewInfo,
    myFeeds,
    myProfile,
    myActions,
    crewId,
    myGoalId,
    getFullImageUrl,
}: MyCrewProfileTabProps) {
    const { theme } = useTheme();
    const C = theme.colors;

    const profileImageUrl = myProfile?.profileImageUrl
        ? getFullImageUrl(myProfile.profileImageUrl)
        : null;

    const goToRaceScreen = () => {
        if (!myGoalId || !crewId) return;
        router.push({
            pathname: '/goal/[goalId]/GoalRaceScreen',
            params: { goalId: String(myGoalId) },
        });
    };

    return (
        <View>
            <View style={[styles.card, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
                <View style={styles.profileRow}>
                    {profileImageUrl ? (
                        <Image source={{ uri: profileImageUrl }} style={styles.avatar} />
                    ) : (
                        <View style={[styles.avatarPlaceholder, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                            <Text style={{ fontSize: 28 }}>🏎️</Text>
                        </View>
                    )}
                    <View style={{ marginLeft: 16, flex: 1 }}>
                        <Text style={[styles.profileName, { color: C.text100 }]}>
                            {myProfile?.nickname || crewInfo.myName}
                        </Text>
                        <Text style={[styles.profileHandle, { color: C.text400 }]}>
                            @{myProfile?.userHandle || '—'}
                        </Text>
                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, { color: C.primary }]}>
                                    {myProfile?.currentStreak ?? 0}
                                </Text>
                                <Text style={[styles.statLabel, { color: C.text400 }]}>연속</Text>
                            </View>
                            <View style={[styles.statDivider, { backgroundColor: C.border100 }]} />
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, { color: C.text200 }]}>
                                    {myFeeds.length}
                                </Text>
                                <Text style={[styles.statLabel, { color: C.text400 }]}>체크인</Text>
                            </View>
                            <View style={[styles.statDivider, { backgroundColor: C.border100 }]} />
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, { color: C.text200 }]}>
                                    {crewInfo.myLevel}
                                </Text>
                                <Text style={[styles.statLabel, { color: C.text400 }]}>레벨</Text>
                            </View>
                        </View>
                    </View>
                </View>
                {myProfile?.bio ? (
                    <Text style={[styles.bio, { color: C.text300 }]}>{myProfile.bio}</Text>
                ) : null}
            </View>

            <View style={[styles.card, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
                <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: C.text100 }]}>내 레이스 코스</Text>
                    {myGoalId && crewId && (
                        <TouchableOpacity
                            style={[styles.raceBtn, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}
                            onPress={goToRaceScreen}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="map-outline" size={13} color={C.primary} />
                            <Text style={[styles.raceBtnText, { color: C.primary }]}>레이스 보기</Text>
                            <Ionicons name="chevron-forward" size={12} color={C.primary} />
                        </TouchableOpacity>
                    )}
                </View>

                {myActions.length === 0 ? (
                    <View style={styles.emptyBox}>
                        <Ionicons name="flag-outline" size={30} color={C.text500} />
                        <Text style={[styles.emptyText, { color: C.text500 }]}>아직 코스가 없어요.</Text>
                        <Text style={[styles.emptySubText, { color: C.text500 }]}>AI 재설계로 나만의 코스를 만들어보세요.</Text>
                    </View>
                ) : (
                    myActions.map((action, idx) => {
                        const isLast = idx === myActions.length - 1;
                        const rate = action.completionRate ?? 0;
                        const isDone = rate >= 100;
                        return (
                            <View key={action.id ?? idx}>
                                <View style={styles.actionRow}>
                                    <View style={[
                                        styles.orderBadge,
                                        {
                                            backgroundColor: isDone ? C.primaryGlow : C.bg400,
                                            borderColor: isDone ? C.primaryBorder : C.border200,
                                        },
                                    ]}>
                                        <Text style={[styles.orderText, { color: isDone ? C.primary : C.text400 }]}>
                                            {idx + 1}
                                        </Text>
                                    </View>

                                    <View style={{ flex: 1 }}>
                                        <Text style={[styles.actionTitle, { color: C.text100 }]} numberOfLines={1}>
                                            {action.title}
                                        </Text>
                                        <View style={styles.actionMeta}>
                                            <View style={[styles.rateBar, { backgroundColor: C.border100 }]}>
                                                <View style={[
                                                    styles.rateBarFill,
                                                    {
                                                        width: `${Math.min(rate, 100)}%` as any,
                                                        backgroundColor: isDone ? C.success : C.primary,
                                                    },
                                                ]} />
                                            </View>
                                            <Text style={[styles.rateText, { color: isDone ? C.success : C.text400 }]}>
                                                {rate}%
                                            </Text>
                                        </View>
                                    </View>

                                    <Ionicons
                                        name={isDone ? 'checkmark-circle' : 'ellipse-outline'}
                                        size={20}
                                        color={isDone ? C.success : C.border200}
                                        style={{ marginLeft: Spacing.sm }}
                                    />
                                </View>
                                {!isLast && (
                                    <View style={[styles.divider, { backgroundColor: C.border100 }]} />
                                )}
                            </View>
                        );
                    })
                )}

                {myActions.length > 0 && myGoalId && crewId && (
                    <TouchableOpacity
                        style={[styles.goRaceBtn, { backgroundColor: C.bg400, borderColor: C.border100 }]}
                        onPress={goToRaceScreen}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="flag-outline" size={15} color={C.primary} />
                        <Text style={[styles.goRaceBtnText, { color: C.primary }]}>레이스 코스 전체 보기</Text>
                        <Ionicons name="chevron-forward" size={14} color={C.primary} />
                    </TouchableOpacity>
                )}
            </View>

            <View style={[styles.card, { backgroundColor: C.bg300, borderColor: C.border100 }, theme.shadows.card]}>
                <Text style={[styles.sectionTitle, { color: C.text100, marginBottom: Spacing.lg }]}>나의 체크인</Text>

                {myFeeds.length === 0 ? (
                    <View style={styles.emptyBox}>
                        <Ionicons name="images-outline" size={30} color={C.text500} />
                        <Text style={[styles.emptyText, { color: C.text500 }]}>아직 체크인 기록이 없어요.</Text>
                    </View>
                ) : (
                    myFeeds.map((feed) => {
                        const imgUrl = feed.proofImageUrl ? getFullImageUrl(feed.proofImageUrl) : null;
                        return (
                            <View key={feed.checkInId ?? feed.id} style={[styles.feedItem, { borderColor: C.border100 }]}>
                                <View style={styles.feedLeft}>
                                    {imgUrl ? (
                                        <Image source={{ uri: imgUrl }} style={styles.feedThumb} />
                                    ) : (
                                        <View style={[styles.feedThumbPlaceholder, { backgroundColor: C.bg400 }]}>
                                            <Ionicons name="checkmark-circle" size={20} color={C.primary} />
                                        </View>
                                    )}
                                    <View style={{ flex: 1, marginLeft: 10 }}>
                                        <Text style={[styles.feedAction, { color: C.text200 }]} numberOfLines={1}>
                                            {feed.actionTitle || '체크인'}
                                        </Text>
                                        {feed.note ? (
                                            <Text style={[styles.feedNote, { color: C.text400 }]} numberOfLines={2}>
                                                {feed.note}
                                            </Text>
                                        ) : null}
                                        <Text style={[styles.feedDate, { color: C.text500 }]}>
                                            {formatDate(feed.createdAt)}
                                        </Text>
                                    </View>
                                </View>
                                {feed.likeCount != null && (
                                    <View style={styles.likeRow}>
                                        <Ionicons name="heart" size={13} color="#FF3048" />
                                        <Text style={[styles.likeCount, { color: C.text400 }]}>{feed.likeCount}</Text>
                                    </View>
                                )}
                            </View>
                        );
                    })
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.xl,
        marginBottom: Spacing.lg,
    },
    profileRow: { flexDirection: 'row', alignItems: 'center' },
    avatar: { width: 72, height: 72, borderRadius: 36 },
    avatarPlaceholder: {
        width: 72, height: 72, borderRadius: 36,
        borderWidth: 1, alignItems: 'center', justifyContent: 'center',
    },
    profileName: { fontSize: 18, fontWeight: '700', fontFamily: 'SUIT-Bold' },
    profileHandle: { fontSize: 13, marginTop: 2, fontFamily: 'SUIT' },
    statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.md, gap: Spacing.md },
    statItem: { alignItems: 'center' },
    statValue: { fontSize: 16, fontWeight: '700', fontFamily: 'SUIT-Bold' },
    statLabel: { fontSize: 11, fontFamily: 'SUIT' },
    statDivider: { width: 1, height: 24 },
    bio: { fontSize: 13, marginTop: Spacing.md, lineHeight: 18, fontFamily: 'SUIT' },

    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Spacing.lg,
    },
    sectionTitle: { fontSize: 16, fontWeight: '700', fontFamily: 'SUIT-Bold' },
    raceBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        borderWidth: 1,
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.md,
        paddingVertical: 5,
    },
    raceBtnText: { fontSize: 12, fontWeight: '700', fontFamily: 'SUIT' },

    emptyBox: { alignItems: 'center', paddingVertical: Spacing.xl, gap: Spacing.sm },
    emptyText: { fontSize: 14, fontFamily: 'SUIT' },
    emptySubText: { fontSize: 12, fontFamily: 'SUIT' },

    actionRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.md },
    orderBadge: {
        width: 26, height: 26, borderRadius: 13,
        borderWidth: 1, alignItems: 'center', justifyContent: 'center',
    },
    orderText: { fontSize: 12, fontWeight: '800' },
    actionTitle: { fontSize: 14, fontWeight: '600', fontFamily: 'SUIT', marginBottom: 4 },
    actionMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    rateBar: { flex: 1, height: 5, borderRadius: 3, overflow: 'hidden' },
    rateBarFill: { height: '100%', borderRadius: 3 },
    rateText: { fontSize: 11, fontWeight: '700', minWidth: 32, textAlign: 'right' },
    divider: { height: StyleSheet.hairlineWidth, marginLeft: 42 },

    goRaceBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        borderWidth: 1,
        borderRadius: Radius.lg,
        paddingVertical: Spacing.md,
        marginTop: Spacing.lg,
    },
    goRaceBtnText: { fontSize: 14, fontWeight: '700', fontFamily: 'SUIT' },

    feedItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, borderBottomWidth: 1 },
    feedLeft: { flex: 1, flexDirection: 'row', alignItems: 'center' },
    feedThumb: { width: 52, height: 52, borderRadius: Radius.md },
    feedThumbPlaceholder: { width: 52, height: 52, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
    feedAction: { fontSize: 14, fontWeight: '600', fontFamily: 'SUIT' },
    feedNote: { fontSize: 12, marginTop: 2, fontFamily: 'SUIT' },
    feedDate: { fontSize: 11, marginTop: 4, fontFamily: 'SUIT' },
    likeRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginLeft: Spacing.sm },
    likeCount: { fontSize: 12, fontFamily: 'SUIT' },
});
