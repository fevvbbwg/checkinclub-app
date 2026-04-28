import React from 'react';
import {
    Image,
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
import { useRouter } from 'expo-router';
import { FeedActivity, ProfileResponse, Crew as ProfileCrew, Stat as ProfileStatItem } from '../../../types/profile';

const profileOptions = [
    { label: '프로필 편집', href: '/profile/profile-edit' },
    { label: '내 레이스 현황', href: '/profile/race-records' },
    { label: '업적 & 뱃지', href: '/' },
    { label: '자동차 컬렉션', href: '/' },
    { label: '내 크루', href: '/crew' },
    { label: '체크인 히스토리', href: '/' },
    { label: '설정', href: '/profile/settings' },
];

const statVisuals = [
    { iconName: 'flame' as const, color: '#E53935' },
    { iconName: 'checkmark-circle' as const, color: '#22C55E' },
    { iconName: 'flag' as const, color: '#3B82F6' },
    { iconName: 'medal' as const, color: '#F59E0B' }
];

interface ProfileViewProps {
    activeTab: 'crew' | 'feed';
    setActiveTab: (tab: 'crew' | 'feed') => void;
    profile: ProfileResponse;
    feedActivities: FeedActivity[];
    loading: boolean;
}

export default function ProfileView({
                                        activeTab,
                                        setActiveTab,
                                        profile,
                                        feedActivities,
                                        loading,
                                    }: ProfileViewProps) {
    const { theme } = useTheme();
    const router = useRouter();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const crews = profile.crews ?? [];
    const avatarLetter = (profile.nickname?.trim().charAt(0) || 'P').toUpperCase();

    const displayStats = (profile.stats ?? []).map((stat: ProfileStatItem, index: number) => ({
        ...stat,
        iconName: statVisuals[index]?.iconName ?? 'ellipse',
        color: statVisuals[index]?.color ?? C.primary,
    }));

    const getXpBarWidth = () => `${Math.min(((profile.currentXp ?? 0) / (profile.maxXp ?? 1000)) * 100, 100)}%` as any;

    return (
        <SafeAreaView style={[S.screen, { backgroundColor: C.bg200 }]}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={[S.rowCenter, { marginBottom: Spacing.xxl }]}>
                    <View style={[styles.avatar, { borderColor: C.primary }]}>
                        {profile.profileImageUrl ? (
                            <Image source={{ uri: profile.profileImageUrl }} style={styles.avatarImage} />
                        ) : (
                            <View style={[styles.avatarFallback, { backgroundColor: C.bg300 }]}>
                                <Text style={[styles.avatarText, { color: C.primary }]}>{avatarLetter}</Text>
                            </View>
                        )}
                    </View>
                    <View style={{ flex: 1 }}>
                        <View style={[S.rowBetween, { marginBottom: Spacing.xs }]}>
                            <Text style={S.h3}>{profile.nickname || '레이서'}</Text>
                            <TouchableOpacity
                                style={[styles.editBtn, { backgroundColor: C.bg300, borderColor: C.border100 }]}
                                onPress={() => router.push('/profile/profile-edit' as any)}
                            >
                                <Text style={[S.caption, { color: C.text300 }]}>수정</Text>
                            </TouchableOpacity>
                        </View>
                        <Text style={[S.caption, { color: C.text400, marginBottom: Spacing.sm }]}>{profile.userHandle || '@guest'}</Text>
                        <View style={[styles.badgePill, { backgroundColor: '#E29E2C' }]}>
                            <Text style={styles.badgePillText}>{profile.vehicleName || '기본 차량'}</Text>
                        </View>
                    </View>
                </View>

                <View style={{ marginBottom: Spacing.xxl }}>
                    <View style={[S.rowBetween, { marginBottom: Spacing.sm }]}>
                        <Text style={[S.caption, { fontWeight: '700' }]}>{`레벨 ${profile.vehicleLevel ?? 1}`}</Text>
                        <Text style={[S.caption, { color: C.text400 }]}>{`${profile.currentXp ?? 0} EXP`}</Text>
                    </View>
                    <View style={S.gaugeTrackLg}>
                        <View style={[S.gaugeFill, { width: getXpBarWidth() }]} />
                    </View>
                </View>

                <View style={styles.statsGrid}>
                    {displayStats.map((stat, index) => (
                        <View key={index} style={[styles.statBox, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                            <Ionicons name={stat.iconName as any} size={24} color={stat.color} />
                            <Text style={[styles.statValue, { color: C.primary }]}>{stat.value}</Text>
                            <Text style={[S.caption, { color: C.text400 }]}>{stat.label}</Text>
                        </View>
                    ))}
                </View>

                <View style={[styles.menuList, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                    {profileOptions.map((option, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[styles.menuItem, { borderBottomColor: C.border100 }]}
                            onPress={() => router.push(option.href as any)}
                        >
                            <Text style={[S.body, { color: C.text100, fontWeight: '600' }]}>{option.label}</Text>
                            <Ionicons name="arrow-forward" size={18} color={C.text100} />
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={[styles.tabContainer, { backgroundColor: C.bg300 }]}>
                    {(['crew', 'feed'] as const).map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            style={[styles.tabBtn, activeTab === tab && { backgroundColor: C.primary }]}
                            onPress={() => setActiveTab(tab)}
                        >
                            <Text style={[S.caption, { color: activeTab === tab ? '#fff' : C.text400, fontWeight: '700' }]}>
                                {tab === 'crew' ? '내 크루' : '활동 피드'}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {activeTab === 'crew' ? (
                    <View>
                        {crews.map((crew: ProfileCrew) => (
                            <TouchableOpacity
                                key={crew.crewId}
                                style={[styles.crewItem, { backgroundColor: C.bg300, borderColor: C.border100 }]}
                                onPress={() => router.push('/crew' as any)}
                            >
                                <View style={[styles.crewImage, { backgroundColor: C.bg400 }]} />
                                <View style={{ flex: 1 }}>
                                    <View style={[S.rowBetween, { marginBottom: Spacing.xs }]}>
                                        <Text style={S.h5}>{crew.crewName}</Text>
                                        <Text style={[S.caption, { color: C.primary, fontWeight: '700' }]}>{crew.progress}</Text>
                                    </View>
                                    <Text style={[S.caption, { color: C.text400, marginBottom: Spacing.sm }]}>{`${crew.currentMembersCount}/${crew.maxMembers} 명`}</Text>
                                    <View style={S.gaugeTrack}>
                                        <View style={[S.gaugeFill, { width: crew.progress as any }]} />
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                ) : (
                    <View style={styles.feedGrid}>
                        {feedActivities.map((feed, idx) => (
                            <View key={idx} style={[styles.feedCard, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                                <View style={{ padding: Spacing.md }}>
                                    <Text style={[S.caption, { fontWeight: '700', marginBottom: Spacing.xs }]}>{feed.actionTitle || '활동'}</Text>
                                    <Text style={[S.caption, { color: C.text400 }]}>{new Date(feed.checkinDate || '').toLocaleDateString()}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    scrollContent: { flexGrow: 1, paddingHorizontal: Spacing.xl, paddingTop: Spacing.xxl, paddingBottom: 180 },
    avatar: { width: 80, height: 80, borderRadius: 40, borderWidth: 2, overflow: 'hidden', marginRight: Spacing.lg },
    avatarImage: { width: 80, height: 80 },
    avatarFallback: { width: 80, height: 80, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontSize: 28, fontWeight: 'bold' },
    editBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: Radius.sm, borderWidth: 1 },
    badgePill: { alignSelf: 'flex-start', paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: Radius.full },
    badgePillText: { color: '#000', fontSize: 12, fontWeight: 'bold' },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: Spacing.xxl },
    statBox: { width: '48%', borderRadius: Radius.lg, borderWidth: 1, paddingVertical: Spacing.lg, alignItems: 'center', marginBottom: Spacing.md, gap: Spacing.sm },
    statValue: { fontSize: 20, fontWeight: 'bold' },
    menuList: { borderRadius: Radius.lg, borderWidth: 1, paddingHorizontal: Spacing.lg, marginBottom: Spacing.xxl },
    menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.lg, borderBottomWidth: 1 },
    tabContainer: { flexDirection: 'row', borderRadius: Radius.xxl, padding: Spacing.xs, marginBottom: Spacing.lg },
    tabBtn: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center', borderRadius: Radius.xl },
    crewItem: { flexDirection: 'row', borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, marginBottom: Spacing.md, gap: Spacing.md },
    crewImage: { width: 60, height: 60, borderRadius: Radius.md, marginRight: Spacing.md },
    feedGrid: { marginBottom: Spacing.lg },
    feedCard: { borderRadius: Radius.lg, borderWidth: 1, overflow: 'hidden', marginBottom: Spacing.lg },
});