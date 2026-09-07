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
import { SegmentMask } from '../progress/SegmentProgress';
import GlassView from '@components/common/GlassView';

const HC = {
    text: '#2B2520',
    sub: '#736A5F',
    faint: '#7E7568',
    primary: '#FF3048',
    purple: '#3D6FD1',
    card: 'rgba(255, 255, 255, 0.24)',
    cardBorder: 'rgba(255,255,255,0.95)',
    field: '#FBF6EA',
    border: '#F5EDDD',
};

const SOFT_SHADOW = {
    shadowColor: '#9A78AF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.13,
    shadowRadius: 16,
    elevation: 3,
};

const profileOptions = [
    { label: '프로필 편집', href: '/profile/profile-edit', icon: 'create-outline' as const, px: 'pencil' },
    { label: '내 레이스 현황', href: '/profile/race-records', icon: 'speedometer-outline' as const, px: 'chart' },
    { label: '체크인 기록', href: '/checkin/CheckInHistoryScreen', icon: 'receipt-outline' as const, px: 'cal' },
    { label: '내 크루 목록', href: '/profile/my-crews', icon: 'people-outline' as const, px: 'people' },
    { label: '설정', href: '/profile/settings', icon: 'settings-outline' as const, px: 'bell' },
];

const STAT_PIX = ['fire', 'check', 'flag', 'trophy'];
const STAT_BG = ['#FFECEF', '#DCF6EA', '#E2ECFF', '#FFF0DA'];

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
        bg: STAT_BG[index] ?? '#F5EDDD',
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

                <View style={styles.metaRow}>
                    <Text style={styles.metaLabel}>PROFILE</Text>
                    <TouchableOpacity onPress={() => router.push('/profile/settings' as any)} activeOpacity={0.7}>
                        <Text style={styles.metaAction}>설정</Text>
                    </TouchableOpacity>
                </View>

                {error && (
                    <GlassView style={[styles.errorCard, SOFT_SHADOW]}>
                        <View style={styles.errorIconBox}><Ionicons name="cloud-offline-outline" size={20} color={HC.primary} /></View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.errorTitle}>프로필을 불러오지 못했어요</Text>
                            <Text style={styles.errorSub}>로그인이 만료됐거나 네트워크 문제일 수 있어요.</Text>
                        </View>
                        <TouchableOpacity style={styles.retryBtn} onPress={() => loadProfile?.()} activeOpacity={0.85}>
                            <Text style={styles.retryBtnText}>다시 시도</Text>
                        </TouchableOpacity>
                    </GlassView>
                )}

                <GlassView style={[styles.headerCard, SOFT_SHADOW]}>
                    <View style={styles.headerTopRow}>
                        <View style={styles.avatar}>
                            {profile.profileImageUrl ? (
                                <Image source={{ uri: resolveImageUrl(profile.profileImageUrl) }} style={styles.avatarImage} />
                            ) : (
                                <View style={styles.avatarFallback}>
                                    <PixelIcon name="car" size={42} tint={HC.primary} />
                                </View>
                            )}
                        </View>
                        <View style={{ flex: 1, marginLeft: 15, gap: 5 }}>
                            <Text style={styles.nickname} numberOfLines={1}>{profile.nickname || '레이서'}</Text>
                            <Text style={styles.handle}>{profile.userHandle || '@guest'}</Text>
                        </View>
                        <Text style={styles.lvPill}>LV {profile.vehicleLevel ?? 1}</Text>
                    </View>

                    <View style={styles.xpRow}>
                        <Text style={styles.xpLabel}>NEXT LEVEL</Text>
                        <Text style={styles.xpValue}>{profile.currentXp ?? 0} / {profile.maxXp ?? 1000} XP</Text>
                    </View>
                    <View style={styles.xpTrack}>
                        <View style={[styles.xpFill, { width: `${xpPct}%` }]} />
                    </View>
                </GlassView>

                <View style={styles.statsGrid}>
                    {displayStats.map((stat, index) => (
                        <GlassView key={index} intensity={15} style={styles.statBox}>
                            <View style={styles.statHead}>
                                <PixelIcon name={stat.pix} size={13} tint="#63594F" />
                                <Text style={styles.statLabel}>{stat.label}</Text>
                            </View>
                            <Text style={styles.statValue}>{stat.value}</Text>
                        </GlassView>
                    ))}
                </View>

                <GlassView style={[styles.menuList, SOFT_SHADOW]}>
                    {profileOptions.map((option, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[styles.menuItem, index < profileOptions.length - 1 && styles.menuItemBorder]}
                            onPress={() => router.push(option.href as any)}
                            activeOpacity={0.7}
                        >
                            <View style={{ marginRight: 12 }}><PixelIcon name={(option as any).px} size={16} tint="#635A50" /></View>
                            <Text style={styles.menuLabel}>{option.label}</Text>
                            <Text style={styles.menuCaret}>{'\u203A'}</Text>
                        </TouchableOpacity>
                    ))}
                </GlassView>

                <TouchableOpacity style={[styles.logoutBtn, SOFT_SHADOW]} onPress={handleLogout} activeOpacity={0.85}>
                    <Ionicons name="exit-outline" size={18} color={HC.primary} />
                    <Text style={styles.logoutText}>로그아웃</Text>
                </TouchableOpacity>

                <GlassView style={styles.tabContainer}>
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
                </GlassView>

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
    scrollContent: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 180 },
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4, marginBottom: 18 },
    metaLabel: { fontSize: 12, fontFamily: 'Mona', color: '#58514B', letterSpacing: 0.72 },
    metaAction: { fontSize: 12, fontFamily: 'Mona', color: '#69625B', letterSpacing: 0.72 },
    lvPill: { fontSize: 12, fontFamily: 'Mona', color: '#FCFCFA', backgroundColor: '#191511', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 9, letterSpacing: 0.6, overflow: 'hidden' },
    statHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    menuCaret: { fontSize: 12, fontFamily: 'Mona', color: '#7A6F66' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 120 },
    coachDisc: { width: 84, height: 84, borderRadius: 22, backgroundColor: '#E2ECFF', alignItems: 'center', justifyContent: 'center' },
    loadingText: { fontSize: 12, color: HC.sub, fontFamily: 'Mona', marginTop: 12 },

    errorCard: { flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: HC.card, borderWidth: 1.5, borderColor: '#FFD3D9', borderRadius: 20, padding: 14, marginBottom: 14 },
    errorIconBox: { width: 40, height: 40, borderRadius: 18, backgroundColor: '#FFECEF', alignItems: 'center', justifyContent: 'center' },
    errorTitle: { fontSize: 12.5, fontFamily: 'Mona', color: HC.text },
    errorSub: { fontSize: 12.5, fontFamily: 'Mona', color: HC.faint, marginTop: 2, lineHeight: 18 },
    retryBtn: { backgroundColor: HC.primary, borderRadius: 18, paddingHorizontal: 13, paddingVertical: 9 },
    retryBtnText: { fontSize: 12.5, fontFamily: 'Mona', color: '#fff' },

    headerCard: { backgroundColor: 'rgba(255, 254, 250, 0.14)', borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.82)', borderRadius: 26, paddingVertical: 20, paddingHorizontal: 18, marginBottom: 11 },
    headerTopRow: { flexDirection: 'row', alignItems: 'center' },
    avatar: { width: 62, height: 62, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255, 48, 72, 0.2)', overflow: 'hidden' },
    avatarImage: { width: '100%', height: '100%' },
    avatarFallback: { flex: 1, backgroundColor: 'rgba(255, 48, 72, 0.10)', alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontSize: 24, fontFamily: 'Mona', color: HC.primary },
    nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    nickname: { fontSize: 24, fontFamily: 'Mona', color: '#191511' },
    editChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F5EDDD', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
    editChipText: { fontSize: 12, fontFamily: 'Mona', color: HC.purple },
    handle: { fontSize: 12, fontFamily: 'Mona', color: '#645C56' },
    vehicleBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: '#FFF0DA', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
    vehicleText: { fontSize: 12.5, fontFamily: 'Mona', color: '#C77E1A', maxWidth: 130 },

    xpRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 16, marginBottom: 7 },
    xpLabel: { fontSize: 12, fontFamily: 'Mona', color: '#5C554E', letterSpacing: 0.72 },
    xpValue: { fontSize: 12, fontFamily: 'Mona', color: '#5C554E' },
    xpTrack: { height: 11, borderRadius: 6, padding: 3, backgroundColor: 'rgba(112, 96, 82, 0.15)', overflow: 'hidden' },
    xpFill: { height: 5, backgroundColor: HC.primary },

    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 2 },
    statBox: { width: '48.5%', backgroundColor: 'rgba(255, 254, 250, 0.17)', borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.78)', borderRadius: 20, paddingVertical: 15, paddingHorizontal: 16, marginBottom: 9, gap: 7 },
    statIconBox: { width: 38, height: 38, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    statValue: { fontSize: 24, fontFamily: 'Mona', color: '#191511' },
    statLabel: { fontSize: 12, fontFamily: 'Mona', color: '#63594F', letterSpacing: 0.6 },

    menuList: { backgroundColor: 'rgba(255, 254, 250, 0.15)', borderWidth: 1.5, borderColor: 'rgba(255, 255, 255, 0.76)', borderRadius: 22, paddingHorizontal: 16, paddingVertical: 3, marginTop: 11, marginBottom: 12 },
    menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13 },
    menuItemBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(120, 104, 78, 0.14)' },
    menuLabel: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: HC.text },

    logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: HC.card, borderWidth: 1.5, borderColor: '#FFD3D9', borderRadius: 20, paddingVertical: 14, marginBottom: 18 },
    logoutText: { fontSize: 12, fontFamily: 'Mona', color: HC.primary },

    tabContainer: { flexDirection: 'row', gap: 5, backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: 18, padding: 5, marginBottom: 13 },
    tabBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 8 },
    tabBtnOn: { backgroundColor: '#fff' },
    tabText: { fontSize: 12.5, fontFamily: 'Mona', color: HC.faint },
    tabTextOn: { color: HC.primary, fontFamily: 'Mona' },

    emptyBox: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40, gap: 12 },
    emptyText: { fontSize: 12, fontFamily: 'Mona', color: HC.faint },

    crewItem: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 20, padding: 14, marginBottom: 11 },
    crewImage: { width: 52, height: 52, borderRadius: 18, backgroundColor: '#F5EDDD', alignItems: 'center', justifyContent: 'center' },
    crewTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
    crewName: { flex: 1, fontSize: 12, fontFamily: 'Mona', color: HC.text },
    crewProgress: { fontSize: 12, fontFamily: 'Mona', color: HC.primary },
    crewMeta: { fontSize: 12.5, fontFamily: 'Mona', color: HC.faint, marginBottom: 7 },
    crewTrack: { height: 6, borderRadius: 999, backgroundColor: '#F5EDDD', overflow: 'hidden' },
    crewFill: { height: '100%', borderRadius: 999, backgroundColor: HC.primary },

    feedCard: { backgroundColor: HC.card, borderWidth: 1.5, borderColor: HC.cardBorder, borderRadius: 20, padding: 14, marginBottom: 10 },
    feedTitle: { fontSize: 12.5, fontFamily: 'Mona', color: HC.text, marginBottom: 4 },
    feedDate: { fontSize: 12.5, fontFamily: 'Mona', color: HC.faint },

    dangerLink: { alignItems: 'center', marginTop: 8 },
    dangerLinkText: { color: HC.faint, fontSize: 12, fontFamily: 'Mona', textDecorationLine: 'underline' },
});
