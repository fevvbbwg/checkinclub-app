import React from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import PixelIcon from '@components/pixel/PixelIcon';
import authService from '@services/authService';
import { resolveImageUrl } from '@utils/image';
import { FeedActivity, ProfileResponse, Crew as ProfileCrew, Stat as ProfileStatItem } from '../../../types/profile';

const HC = {
    text: '#151A2D',
    sub: '#6F7588',
    faint: '#9A8BB5',
    primary: '#FF3048',
    purple: '#7E54C9',
    card: 'rgba(255,255,255,0.86)',
    cardBorder: 'rgba(255,255,255,0.95)',
    field: '#FBF4FA',
    border: '#F0E7F5',
};

const SOFT_SHADOW = {
    shadowColor: '#9A78AF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.13,
    shadowRadius: 16,
    elevation: 3,
};

const profileOptions = [
    { label: '프로필 편집', href: '/profile/profile-edit', icon: 'create-outline' as const },
    { label: '내 레이스 현황', href: '/profile/race-records', icon: 'speedometer-outline' as const },
    { label: '내 크루 목록', href: '/profile/my-crews', icon: 'people-outline' as const },
    { label: '설정', href: '/profile/settings', icon: 'settings-outline' as const },
];

const STAT_PIX = ['fire', 'check', 'flag', 'trophy'];
const STAT_BG = ['#FFE3EC', '#DCF6EA', '#E2ECFF', '#FFF0DA'];

interface ProfileViewProps {
    activeTab: 'crew' | 'feed';
    setActiveTab: (tab: 'crew' | 'feed') => void;
    profile: ProfileResponse;
    feedActivities: FeedActivity[];
    loading: boolean;
    error?: boolean;
    loadProfile?: () => void;
}

export default function ProfileView({
    activeTab,
    setActiveTab,
    profile,
    feedActivities,
    loading,
    error,
    loadProfile,
}: ProfileViewProps) {
    const router = useRouter();

    const crews = profile.crews ?? [];
    const avatarLetter = (profile.nickname?.trim().charAt(0) || 'P').toUpperCase();
    const xpPct = Math.min(((profile.currentXp ?? 0) / (profile.maxXp ?? 1000)) * 100, 100);

    const displayStats = (profile.stats ?? []).map((stat: ProfileStatItem, index: number) => ({
        ...stat,
        pix: STAT_PIX[index] ?? 'star',
        bg: STAT_BG[index] ?? '#F1EBFF',
    }));

    const handleLogout = () => {
        Alert.alert('로그아웃', '정말 로그아웃 하시겠습니까?', [
            { text: '취소', style: 'cancel' },
            {
                text: '확인',
                onPress: async () => {
                    try {
                        await authService.logout();
                    } catch {}
                    router.replace('/login/LoginScreen' as any);
                },
            },
        ]);
    };

    const handleDeleteAccount = () => {
        Alert.alert('회원 탈퇴', '탈퇴 시 모든 데이터가 삭제되며 복구할 수 없습니다. 정말 탈퇴하시겠습니까?', [
            { text: '취소', style: 'cancel' },
            { text: '탈퇴하기', style: 'destructive', onPress: () => console.log('회원 탈퇴 API 호출 필요') },
        ]);
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.screen}>
                <View style={styles.center}>
                    <View style={styles.coachDisc}><PixelIcon name="profile" size={40} /></View>
                    <ActivityIndicator color={HC.primary} style={{ marginTop: 16 }} />
                    <Text style={styles.loadingText}>프로필을 불러오는 중...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.screen} edges={['top']}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {error && (
                    <View style={[styles.errorCard, SOFT_SHADOW]}>
                        <View style={styles.errorIconBox}><Ionicons name="cloud-offline-outline" size={20} color={HC.primary} /></View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.errorTitle}>프로필을 불러오지 못했어요</Text>
                            <Text style={styles.errorSub}>로그인이 만료됐거나 네트워크 문제일 수 있어요.</Text>
                        </View>
                        <TouchableOpacity style={styles.retryBtn} onPress={() => loadProfile?.()} activeOpacity={0.85}>
                            <Text style={styles.retryBtnText}>다시 시도</Text>
                        </TouchableOpacity>
                    </View>
                )}

                <View style={[styles.headerCard, SOFT_SHADOW]}>
                    <View style={styles.headerTopRow}>
                        <View style={styles.avatar}>
                            {profile.profileImageUrl ? (
                                <Image source={{ uri: resolveImageUrl(profile.profileImageUrl) }} style={styles.avatarImage} />
                            ) : (
                                <View style={styles.avatarFallback}>
                                    <Text style={styles.avatarText}>{avatarLetter}</Text>
                                </View>
                            )}
                        </View>
                        <View style={{ flex: 1, marginLeft: 14 }}>
                            <View style={styles.nameRow}>
                                <Text style={styles.nickname} numberOfLines={1}>{profile.nickname || '레이서'}</Text>
                                <TouchableOpacity style={styles.editChip} onPress={() => router.push('/profile/profile-edit' as any)} activeOpacity={0.85}>
                                    <Ionicons name="pencil" size={11} color={HC.purple} />
                                    <Text style={styles.editChipText}>수정</Text>
                                </TouchableOpacity>
                            </View>
                            <Text style={styles.handle}>{profile.userHandle || '@guest'}</Text>
                            <View style={styles.vehicleBadge}>
                                <PixelIcon name="car" size={14} />
                                <Text style={styles.vehicleText} numberOfLines={1}>{profile.vehicleName || '기본 차량'}</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.xpRow}>
                        <Text style={styles.xpLabel}>레벨 {profile.vehicleLevel ?? 1}</Text>
                        <Text style={styles.xpValue}>{profile.currentXp ?? 0} / {profile.maxXp ?? 1000} XP</Text>
                    </View>
                    <View style={styles.xpTrack}>
                        <View style={[styles.xpFill, { width: `${xpPct}%` }]} />
                    </View>
                </View>

                <View style={styles.statsGrid}>
                    {displayStats.map((stat, index) => (
                        <View key={index} style={[styles.statBox, SOFT_SHADOW]}>
                            <View style={[styles.statIconBox, { backgroundColor: stat.bg }]}>
                                <PixelIcon name={stat.pix} size={18} />
                            </View>
                            <Text style={styles.statValue}>{stat.value}</Text>
                            <Text style={styles.statLabel}>{stat.label}</Text>
                        </View>
                    ))}
                </View>

                <View style={[styles.menuList, SOFT_SHADOW]}>
                    {profileOptions.map((option, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[styles.menuItem, index < profileOptions.length - 1 && styles.menuItemBorder]}
                            onPress={() => router.push(option.href as any)}
                            activeOpacity={0.7}
                        >
                            <Ionicons name={option.icon} size={18} color={HC.purple} style={{ marginRight: 12 }} />
                            <Text style={styles.menuLabel}>{option.label}</Text>
                            <Ionicons name="chevron-forward" size={17} color={HC.faint} />
                        </TouchableOpacity>
                    ))}
                </View>

                <TouchableOpacity style={[styles.logoutBtn, SOFT_SHADOW]} onPress={handleLogout} activeOpacity={0.85}>
                    <Ionicons name="exit-outline" size={18} color={HC.primary} />
                    <Text style={styles.logoutText}>로그아웃</Text>
                </TouchableOpacity>

                <View style={styles.tabContainer}>
                    {(['crew', 'feed'] as const).map((tab) => {
                        const on = activeTab === tab;
                        return (
                            <TouchableOpacity
                                key={tab}
                                style={[styles.tabBtn, on && styles.tabBtnOn]}
                                onPress={() => setActiveTab(tab)}
                                activeOpacity={0.85}
                            >
                                <Text style={[styles.tabText, on && styles.tabTextOn]}>
                                    {tab === 'crew' ? '내 크루' : '활동 피드'}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {activeTab === 'crew' ? (
                    crews.length === 0 ? (
                        <View style={styles.emptyBox}>
                            <PixelIcon name="people" size={34} />
                            <Text style={styles.emptyText}>아직 참여 중인 크루가 없어요</Text>
                        </View>
                    ) : (
                        crews.map((crew: ProfileCrew) => (
                            <TouchableOpacity
                                key={crew.crewId}
                                style={[styles.crewItem, SOFT_SHADOW]}
                                onPress={() => router.push('/crew' as any)}
                                activeOpacity={0.85}
                            >
                                <View style={styles.crewImage}><PixelIcon name="people" size={26} /></View>
                                <View style={{ flex: 1 }}>
                                    <View style={styles.crewTopRow}>
                                        <Text style={styles.crewName} numberOfLines={1}>{crew.crewName}</Text>
                                        <Text style={styles.crewProgress}>{crew.progress}</Text>
                                    </View>
                                    <Text style={styles.crewMeta}>{crew.currentMembersCount}/{crew.maxMembers}명</Text>
                                    <View style={styles.crewTrack}>
                                        <View style={[styles.crewFill, { width: (crew.progress as any) || '0%' }]} />
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))
                    )
                ) : (
                    feedActivities.length === 0 ? (
                        <View style={styles.emptyBox}>
                            <PixelIcon name="chart" size={34} />
                            <Text style={styles.emptyText}>표시할 활동 피드가 없어요</Text>
                        </View>
                    ) : (
                        <View>
                            {feedActivities.map((feed, idx) => (
                                <View key={idx} style={[styles.feedCard, SOFT_SHADOW]}>
                                    <Text style={styles.feedTitle}>{feed.actionTitle || '활동'}</Text>
                                    <Text style={styles.feedDate}>{feed.checkinDate ? new Date(feed.checkinDate).toLocaleDateString() : ''}</Text>
                                </View>
                            ))}
                        </View>
                    )
                )}

                <TouchableOpacity style={styles.dangerLink} onPress={handleDeleteAccount} activeOpacity={0.7}>
                    <Text style={styles.dangerLinkText}>회원 탈퇴를 원하시나요?</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: 'transparent' },
    scrollContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 180 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 120 },
    coachDisc: { width: 84, height: 84, borderRadius: 24, backgroundColor: '#E2ECFF', alignItems: 'center', justifyContent: 'center' },
    loadingText: { fontSize: 13, color: HC.sub, fontFamily: 'Maru', marginTop: 12 },

    errorCard: { flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: HC.card, borderWidth: 1, borderColor: '#FFC0D0', borderRadius: 18, padding: 14, marginBottom: 14 },
    errorIconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFE3EC', alignItems: 'center', justifyContent: 'center' },
    errorTitle: { fontSize: 13.5, fontFamily: 'Maru', color: HC.text },
    errorSub: { fontSize: 11.5, fontFamily: 'Maru', color: HC.faint, marginTop: 2, lineHeight: 16 },
    retryBtn: { backgroundColor: HC.primary, borderRadius: 11, paddingHorizontal: 13, paddingVertical: 9 },
    retryBtnText: { fontSize: 12.5, fontFamily: 'Maru', color: '#fff' },

    headerCard: { backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 22, padding: 18, marginBottom: 14 },
    headerTopRow: { flexDirection: 'row', alignItems: 'center' },
    avatar: { width: 72, height: 72, borderRadius: 36, borderWidth: 2.5, borderColor: '#FFC0D0', overflow: 'hidden' },
    avatarImage: { width: '100%', height: '100%' },
    avatarFallback: { flex: 1, backgroundColor: '#FFE3EC', alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontSize: 28, fontFamily: 'Pretendard-Bold', color: HC.primary },
    nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    nickname: { flex: 1, fontSize: 19, fontFamily: 'Maru', color: HC.text },
    editChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F1EBFF', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
    editChipText: { fontSize: 11, fontFamily: 'Maru', color: HC.purple },
    handle: { fontSize: 12.5, fontFamily: 'Maru', color: HC.faint, marginTop: 3, marginBottom: 8 },
    vehicleBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: '#FFF0DA', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
    vehicleText: { fontSize: 11.5, fontFamily: 'Maru', color: '#C77E1A', maxWidth: 130 },

    xpRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 16, marginBottom: 7 },
    xpLabel: { fontSize: 12, fontFamily: 'Maru', color: HC.text },
    xpValue: { fontSize: 11, fontFamily: 'Maru', color: HC.faint },
    xpTrack: { height: 9, borderRadius: 999, backgroundColor: '#F1E4EC', overflow: 'hidden' },
    xpFill: { height: '100%', borderRadius: 999, backgroundColor: HC.primary },

    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 2 },
    statBox: { width: '48%', backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 18, paddingVertical: 16, alignItems: 'center', marginBottom: 12, gap: 7 },
    statIconBox: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    statValue: { fontSize: 20, fontFamily: 'Pretendard-SemiBold', color: HC.text },
    statLabel: { fontSize: 11, fontFamily: 'Maru', color: HC.faint },

    menuList: { backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 18, paddingHorizontal: 16, marginBottom: 12 },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15 },
    menuItemBorder: { borderBottomWidth: 1, borderBottomColor: '#F2EAF6' },
    menuLabel: { flex: 1, fontSize: 14, fontFamily: 'Maru', color: HC.text },

    logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: HC.card, borderWidth: 1, borderColor: '#FFC0D0', borderRadius: 16, paddingVertical: 14, marginBottom: 18 },
    logoutText: { fontSize: 14, fontFamily: 'Maru', color: HC.primary },

    tabContainer: { flexDirection: 'row', gap: 5, backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: 14, padding: 5, marginBottom: 13 },
    tabBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 10 },
    tabBtnOn: { backgroundColor: '#fff' },
    tabText: { fontSize: 12.5, fontFamily: 'Maru', color: HC.faint },
    tabTextOn: { color: HC.primary, fontFamily: 'Maru' },

    emptyBox: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40, gap: 12 },
    emptyText: { fontSize: 13, fontFamily: 'Maru', color: HC.faint },

    crewItem: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 18, padding: 14, marginBottom: 11 },
    crewImage: { width: 52, height: 52, borderRadius: 14, backgroundColor: '#F1EBFF', alignItems: 'center', justifyContent: 'center' },
    crewTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
    crewName: { flex: 1, fontSize: 15, fontFamily: 'Maru', color: HC.text },
    crewProgress: { fontSize: 12, fontFamily: 'Maru', color: HC.primary },
    crewMeta: { fontSize: 11.5, fontFamily: 'Maru', color: HC.faint, marginBottom: 7 },
    crewTrack: { height: 6, borderRadius: 999, backgroundColor: '#F1E4EC', overflow: 'hidden' },
    crewFill: { height: '100%', borderRadius: 999, backgroundColor: HC.primary },

    feedCard: { backgroundColor: HC.card, borderWidth: 1, borderColor: HC.cardBorder, borderRadius: 16, padding: 14, marginBottom: 10 },
    feedTitle: { fontSize: 13.5, fontFamily: 'Maru', color: HC.text, marginBottom: 4 },
    feedDate: { fontSize: 11.5, fontFamily: 'Maru', color: HC.faint },

    dangerLink: { alignItems: 'center', marginTop: 8 },
    dangerLinkText: { color: HC.faint, fontSize: 12, fontFamily: 'Maru', textDecorationLine: 'underline' },
});
