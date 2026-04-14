import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
import { FeedActivity, ProfileResponse, Crew as ProfileCrew, Stat as ProfileStatItem } from '../../../types/profile';

const profileOptions = [
    'Edit Profile',
    'Race History',
    'Achievements',
    'Garage Collection',
    'My Crews',
    'Check-in History',
    'Settings',
];

const statVisuals = [
    { iconName: 'flame' as const, color: '#E53935' },
    { iconName: 'checkmark-circle' as const, color: '#22C55E' },
    { iconName: 'flag' as const, color: '#3B82F6' },
    { iconName: 'medal' as const, color: '#F59E0B' },
];

interface ProfileFormProps {
    activeTab: 'crew' | 'feed';
    setActiveTab: (tab: 'crew' | 'feed') => void;
    profile: ProfileResponse;
    feedActivities: FeedActivity[];
    loading: boolean;
}

export default function ProfileForm({
                                        activeTab,
                                        setActiveTab,
                                        profile,
                                        feedActivities,
                                        loading,
                                    }: ProfileFormProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const userName = profile.nickname || profile.username || 'Profile';
    const userHandle = profile.userHandle || '@guest';
    const currentLevel = profile.vehicleLevel ?? 1;
    const currentXp = profile.currentXp ?? 0;
    const maxXp = Math.max(profile.maxXp ?? 1000, 1);
    const crews = profile.crews ?? [];
    const mostActiveCrew = profile.mostActiveCrew ?? null;
    const avatarLetter = (userName.trim().charAt(0) || 'P').toUpperCase();

    const displayStats = (profile.stats ?? []).map((stat: ProfileStatItem, index: number) => ({
        ...stat,
        iconName: statVisuals[index]?.iconName ?? 'ellipse',
        color: statVisuals[index]?.color ?? C.primary,
    }));

    const getXpBarWidth = () => `${Math.min((currentXp / maxXp) * 100, 100)}%` as `${number}%`;
    const getProgressBarWidth = (progress: string) => progress as `${number}%`;

    return (
        <SafeAreaView style={S.screen}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* 1. 프로필 상단 영역 */}
                <View style={[S.rowCenter, { marginBottom: Spacing.xxl }]}>
                    <View style={[styles.avatar, {
                        backgroundColor: C.bg300,
                        borderColor: C.primary,
                    }]}>
                        <Text style={[styles.avatarText, { color: C.primary }]}>{avatarLetter}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                        <View style={[S.rowBetween, { marginBottom: Spacing.xs }]}>
                            <Text style={S.h3}>{userName}</Text>
                            <TouchableOpacity style={[styles.editBtn, {
                                backgroundColor: C.bg300,
                                borderColor: C.border100,
                            }]}>
                                <Text style={[S.caption, { color: C.text300 }]}>Edit</Text>
                            </TouchableOpacity>
                        </View>
                        <Text style={[S.caption, { color: C.text400, marginBottom: Spacing.sm }]}>
                            {userHandle}
                        </Text>
                        <View style={[styles.badgePill, { backgroundColor: '#E29E2C' }]}>
                            <Text style={styles.badgePillText}>{profile.vehicleName || 'Starter'}</Text>
                        </View>
                    </View>
                </View>

                {/* 2. 경험치 바 영역 */}
                <View style={{ marginBottom: Spacing.xxl }}>
                    <View style={[S.rowBetween, { marginBottom: Spacing.sm }]}>
                        <Text style={[S.caption, { fontWeight: '700' }]}>{`Level ${currentLevel}`}</Text>
                        <Text style={[S.caption, { color: C.text400 }]}>{`${currentXp} / ${maxXp} EXP`}</Text>
                    </View>
                    <View style={S.gaugeTrackLg}>
                        <View style={[S.gaugeFill, { width: getXpBarWidth() }]} />
                    </View>
                </View>

                {/* 3. 내 통계 그리드 영역 */}
                <View style={styles.statsGrid}>
                    {displayStats.map((stat, index) => (
                        <View key={index} style={[styles.statBox, {
                            backgroundColor: C.bg300,
                            borderColor: C.border100,
                        }]}>
                            <Ionicons name={stat.iconName as any} size={24} color={stat.color} />
                            <Text style={[styles.statValue, { color: C.primary }]}>{stat.value}</Text>
                            <Text style={[S.caption, { color: C.text400 }]}>{stat.label}</Text>
                        </View>
                    ))}
                </View>

                {/* 4. 옵션 메뉴 리스트 */}
                <View style={[styles.menuList, {
                    backgroundColor: C.bg300,
                    borderColor: C.border100,
                }]}>
                    {profileOptions.map((option, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[styles.menuItem, { borderBottomColor: C.border100 }]}
                        >
                            <Text style={[S.body, { color: C.text100 }]}>{option}</Text>
                            <Ionicons name="chevron-forward" size={16} color={C.text400} />
                        </TouchableOpacity>
                    ))}
                </View>

                {/* 5. 탭 버튼 (My Crews / Activity Feed) */}
                <View style={[styles.tabContainer, { backgroundColor: C.bg300 }]}>
                    {(['crew', 'feed'] as const).map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            style={[
                                styles.tabBtn,
                                activeTab === tab && { backgroundColor: C.primary },
                            ]}
                            onPress={() => setActiveTab(tab)}
                        >
                            <Text style={[
                                S.caption,
                                { color: activeTab === tab ? '#fff' : C.text400, fontWeight: '700' },
                            ]}>
                                {tab === 'crew' ? 'My Crews' : 'Activity Feed'}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* 6. 탭 내용 영역 */}
                {activeTab === 'crew' ? (
                    <View>
                        {crews.length === 0 ? (
                            <EmptyState label={loading ? 'Loading crews...' : 'No crews yet.'} />
                        ) : (
                            crews.map((crew: ProfileCrew) => (
                                <View key={crew.crewId} style={[styles.crewItem, {
                                    backgroundColor: C.bg300,
                                    borderColor: C.border100,
                                }]}>
                                    <View style={[styles.crewImage, { backgroundColor: C.bg400 }]} />
                                    <View style={{ flex: 1 }}>
                                        <View style={[S.rowBetween, { marginBottom: Spacing.xs }]}>
                                            <Text style={S.h5}>{crew.crewName}</Text>
                                            <Text style={[S.caption, { color: C.primary, fontWeight: '700' }]}>
                                                {crew.progress}
                                            </Text>
                                        </View>
                                        <Text style={[S.caption, { color: C.text400, marginBottom: Spacing.sm }]}>
                                            {`${crew.currentMembersCount}/${crew.maxMembers} members`}
                                        </Text>
                                        <View style={S.gaugeTrack}>
                                            <View style={[S.gaugeFill, { width: getProgressBarWidth(crew.progress) }]} />
                                        </View>
                                    </View>
                                </View>
                            ))
                        )}
                    </View>
                ) : (
                    <View style={styles.feedGrid}>
                        {feedActivities.length === 0 ? (
                            <EmptyState label={loading ? 'Loading feed...' : 'No activity yet.'} />
                        ) : (
                            feedActivities.map((feed) => (
                                <View key={feed.checkInId} style={[styles.feedCard, {
                                    backgroundColor: C.bg300,
                                    borderColor: C.border100,
                                }]}>
                                    <View style={[styles.feedImage, { backgroundColor: C.bg400 }]}>
                                        <Text style={[S.caption, { color: C.text400 }]}>Feed</Text>
                                    </View>
                                    <View style={{ padding: Spacing.md }}>
                                        <Text style={[S.caption, { fontWeight: '700', marginBottom: Spacing.xs }]}>
                                            {feed.actionTitle || feed.goalTitle}
                                        </Text>
                                        <Text style={[S.caption, { color: C.text400 }]}>
                                            {formatFeedDate(feed.checkinDate)}
                                        </Text>
                                    </View>
                                </View>
                            ))
                        )}
                    </View>
                )}

                <TouchableOpacity style={[styles.viewAllBtn, {
                    backgroundColor: C.bg300,
                    borderColor: C.border100,
                }]}>
                    <Text style={[S.body, { fontWeight: '700' }]}>View All</Text>
                </TouchableOpacity>

                {/* 7. 가장 활동적인 크루(Top Crew) 영역 */}
                <View style={{ marginBottom: Spacing.xl }}>
                    <Text style={S.sectionTitle}>Top Crew</Text>
                    <View style={[S.card, theme.shadows.card]}>
                        <View style={[S.rowCenter, { marginBottom: Spacing.xl }]}>
                            <View style={[styles.crewImage, { backgroundColor: C.bg400, marginRight: Spacing.md }]} />
                            <View style={{ flex: 1 }}>
                                <Text style={[S.h4, { marginBottom: Spacing.xs }]}>
                                    {mostActiveCrew?.crewName || '-'}
                                </Text>
                                <Text style={[S.caption, { color: C.text400 }]}>
                                    {mostActiveCrew?.progress || '진행 정보 없음'}
                                </Text>
                            </View>
                            <Ionicons name="trophy" size={24} color="#F59E0B" />
                        </View>
                        <View style={[S.divider, { marginBottom: Spacing.lg }]} />
                        <View style={S.rowBetween}>
                            {(mostActiveCrew?.stats ?? []).map((stat, index) => (
                                <View key={index} style={{ alignItems: 'center' }}>
                                    <Text style={[S.h4, { color: C.primary }]}>{stat.value}</Text>
                                    <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>
                                        {stat.label}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

function EmptyState({ label }: { label: string }) {
    return (
        <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>{label}</Text>
        </View>
    );
}

function formatFeedDate(value?: string) {
    if (!value) return '';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleDateString();
}

const styles = StyleSheet.create({
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xxl,
        paddingBottom: 180,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.lg,
    },
    avatarText: { fontSize: 28, fontWeight: 'bold' },
    editBtn: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: Radius.sm,
        borderWidth: 1,
    },
    badgePill: {
        alignSelf: 'flex-start',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: Radius.full,
    },
    badgePillText: { color: '#000', fontSize: 12, fontWeight: 'bold' },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: Spacing.xxl,
    },
    statBox: {
        width: '48%',
        borderRadius: Radius.lg,
        borderWidth: 1,
        paddingVertical: Spacing.lg,
        alignItems: 'center',
        marginBottom: Spacing.md,
        gap: Spacing.sm,
    },
    statValue: { fontSize: 20, fontWeight: 'bold' },
    menuList: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.xxl,
    },
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: Spacing.lg,
        borderBottomWidth: 1,
    },
    tabContainer: {
        flexDirection: 'row',
        borderRadius: Radius.xxl,
        padding: Spacing.xs,
        marginBottom: Spacing.lg,
    },
    tabBtn: {
        flex: 1,
        paddingVertical: Spacing.md,
        alignItems: 'center',
        borderRadius: Radius.xl,
    },
    crewItem: {
        flexDirection: 'row',
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.md,
        marginBottom: Spacing.md,
        gap: Spacing.md,
    },
    crewImage: {
        width: 60,
        height: 60,
        borderRadius: Radius.md,
        marginRight: Spacing.md,
    },
    feedGrid: {
        marginBottom: Spacing.lg,
    },
    feedCard: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        overflow: 'hidden',
        marginBottom: Spacing.lg,
    },
    feedImage: {
        width: '100%',
        height: 100,
        alignItems: 'center',
        justifyContent: 'center',
    },
    viewAllBtn: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        paddingVertical: Spacing.lg,
        alignItems: 'center',
        marginBottom: Spacing.xxl,
    },
    emptyState: {
        paddingVertical: Spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyStateText: {
        color: '#9CA3AF',
        fontSize: 13,
    },
});
