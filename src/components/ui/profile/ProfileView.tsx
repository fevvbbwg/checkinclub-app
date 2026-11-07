import dashboardService from '@services/dashboardService';
import { VEHICLE_LEVELS } from '@/constants/vehicle';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import authService from '@services/authService';
import { resolveImageUrl } from '@utils/image';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import Progress from '@components/v4/Progress';
import Segment from '@components/v4/Segment';
import MorphText from '@components/v4/MorphText';
import { FeedActivity, ProfileResponse, Crew as ProfileCrew, Stat as ProfileStatItem } from '../../../types/profile';
import { R4, T, V4 } from '@/constants/v4';
import IconButton from '@components/v4/IconButton';
import { clampLevel } from '@components/race/carShapes';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const profileOptions: { label: string; href: string; icon: IconName }[] = [
    { label: '내 감독관', href: '/supervisor', icon: 'sparkles-outline' },
    { label: '퍼스널 리포트', href: '/report', icon: 'document-text-outline' },
    { label: '프로필 편집', href: '/profile/profile-edit', icon: 'create-outline' },
    { label: '내 레이스 현황', href: '/profile/race-records', icon: 'speedometer-outline' },
    { label: '내 차고', href: '/profile/garage', icon: 'car-sport-outline' },
    { label: '체크인 기록', href: '/checkin/CheckInHistoryScreen', icon: 'receipt-outline' },
    { label: '내 크루 목록', href: '/profile/my-crews', icon: 'people-outline' },
    { label: '설정', href: '/profile/settings', icon: 'settings-outline' },
];

const STAT_ICON: IconName[] = ['flame', 'checkmark-circle', 'flag', 'trophy'];

const rise = (i: number) => FadeInDown.delay(60 + i * 60).springify().damping(18).stiffness(170);

/** "45%" 같은 문자열 진행률을 숫자로 */
function pctOf(v: unknown) {
    const n = parseFloat(String(v ?? '0'));
    return isNaN(n) ? 0 : n;
}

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
    const [exp, setExp] = useState<number | null>(null);
    const [photoFailed, setPhotoFailed] = useState(false);
    useEffect(() => {
        dashboardService.getDashboard().then((d) => setExp(d.exp ?? 0)).catch(() => {});
    }, []);

    const router = useRouter();

    const crews = profile.crews ?? [];
    const avatarLetter = (profile.nickname?.trim().charAt(0) || 'P').toUpperCase();
    const carNow = VEHICLE_LEVELS[clampLevel(profile.vehicleLevel) - 1];
    const carNext = VEHICLE_LEVELS[clampLevel(profile.vehicleLevel)];
    const xpPct = carNext && exp !== null
        ? Math.max(0, Math.min(((exp - carNow.requiredExp) / (carNext.requiredExp - carNow.requiredExp)) * 100, 100))
        : 100;
    const stats = (profile.stats ?? []) as ProfileStatItem[];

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

    const handleDeleteAccount = () => router.push('/profile/privacy-settings' as any);

    if (loading) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator color={V4.red} />
                <Text style={styles.loadingText}>프로필을 불러오는 중...</Text>
            </View>
        );
    }

    return (
        <Screen
            aura
            title="프로필"
            subtitle={profile.nickname ? `${profile.nickname}님의 레이스 기록` : '나의 레이스 기록'}
            right={
                <IconButton icon="settings-outline" onPress={() => router.push('/profile/settings' as any)} />
            }
        >
            {error && (
                <Animated.View entering={rise(0)}>
                    <Card tone="red" style={styles.errorCard}>
                        <Ionicons name="cloud-offline-outline" size={20} color={V4.red} />
                        <View style={styles.flex}>
                            <Text style={styles.rowTitle}>프로필을 불러오지 못했어요</Text>
                            <Text style={styles.rowSub}>로그인이 만료됐거나 네트워크 문제일 수 있어요.</Text>
                        </View>
                        <Press style={styles.retry} scale={0.92} onPress={() => loadProfile?.()}>
                            <Text style={styles.retryText}>다시 시도</Text>
                        </Press>
                    </Card>
                </Animated.View>
            )}

            {/* 나 */}
            <Animated.View entering={rise(1)}>
                <Card padding={20}>
                    <View style={styles.meRow}>
                        <Press scale={0.94} onPress={() => router.push('/profile/profile-edit' as any)} style={styles.avatar}>
                            {profile.profileImageUrl && !photoFailed ? (
                                <Image onError={() => setPhotoFailed(true)} source={{ uri: resolveImageUrl(profile.profileImageUrl) }} style={styles.avatarImg} />
                            ) : (
                                <Text style={styles.avatarText}>{avatarLetter}</Text>
                            )}
                        </Press>
                        <View style={styles.flex}>
                            <Text style={styles.nickname} numberOfLines={1}>{profile.nickname || '레이서'}</Text>
                            <Text style={styles.handle}>{profile.userHandle || '@guest'}</Text>
                        </View>
                        <View style={styles.lv}>
                            <Text style={styles.lvText}>LV {clampLevel(profile.vehicleLevel)}</Text>
                        </View>
                    </View>

                    <View style={styles.xpRow}>
                        <Text style={styles.xpLabel}>다음 레벨까지</Text>
                        <Text style={styles.xpValue}>
                            <Text style={styles.xpNow}>{exp ?? 0}</Text>{carNext ? ` / ${carNext.requiredExp} EXP` : ' EXP'}
                        </Text>
                    </View>
                    <Progress percent={xpPct} height={8} delay={200} />
                </Card>
            </Animated.View>

            {/* 숫자 */}
            {stats.length > 0 && (
                <Animated.View entering={rise(2)} style={styles.statGrid}>
                    {stats.map((stat, i) => (
                        <Card key={i} tone="soft" padding={16} style={styles.stat}>
                            <View style={styles.statHead}>
                                <Ionicons name={STAT_ICON[i] ?? 'star'} size={14} color={i === 0 ? V4.red : V4.ink3} />
                                <Text style={styles.statLabel}>{stat.label}</Text>
                            </View>
                            <MorphText value={stat.value} style={[styles.statValue, i === 0 && { color: V4.red }]} />
                        </Card>
                    ))}
                </Animated.View>
            )}

            {/* 메뉴 */}
            <Animated.View entering={rise(3)}>
                <Card padding={0}>
                    {profileOptions.map((option, i) => (
                        <Press
                            key={option.href}
                            scale={0.98}
                            onPress={() => router.push(option.href as any)}
                            style={[styles.menuRow, i > 0 && styles.divider]}
                        >
                            <View style={styles.menuIcon}>
                                <Ionicons name={option.icon} size={18} color={V4.ink} />
                            </View>
                            <Text style={styles.menuLabel}>{option.label}</Text>
                            <Ionicons name="chevron-forward" size={16} color={V4.ink4} />
                        </Press>
                    ))}
                </Card>
            </Animated.View>

            <Animated.View entering={rise(4)}>
                <Segment
                    tabs={['내 크루', '활동 피드']}
                    active={activeTab === 'crew' ? 0 : 1}
                    onChange={(i) => setActiveTab(i === 0 ? 'crew' : 'feed')}
                    style={styles.segment}
                />
            </Animated.View>

            <Animated.View key={activeTab} entering={FadeIn.duration(220)} style={styles.pane}>
                {activeTab === 'crew' ? (
                    crews.length === 0 ? (
                        <Card style={styles.empty}>
                            <Ionicons name="people-outline" size={28} color={V4.ink4} />
                            <Text style={styles.emptyText}>아직 참여 중인 크루가 없어요</Text>
                        </Card>
                    ) : (
                        crews.map((crew: ProfileCrew, i) => (
                            <Animated.View key={crew.crewId} entering={rise(i)}>
                                <Card onPress={() => router.push('/crew' as any)}>
                                    <View style={styles.crewRow}>
                                        <View style={styles.crewTile}>
                                            <Text style={styles.crewTileText}>{String(crew.crewName ?? '?').slice(0, 1)}</Text>
                                        </View>
                                        <View style={styles.flex}>
                                            <Text style={styles.rowTitle} numberOfLines={1}>{crew.crewName}</Text>
                                            <Text style={styles.rowSub}>{crew.currentMembersCount}/{crew.maxMembers}명</Text>
                                        </View>
                                        <Text style={styles.crewPct}>{crew.progress}</Text>
                                    </View>
                                    <Progress percent={pctOf(crew.progress)} height={6} delay={120 + i * 70} style={styles.crewBar} />
                                </Card>
                            </Animated.View>
                        ))
                    )
                ) : feedActivities.length === 0 ? (
                    <Card style={styles.empty}>
                        <Ionicons name="pulse-outline" size={28} color={V4.ink4} />
                        <Text style={styles.emptyText}>표시할 활동 피드가 없어요</Text>
                    </Card>
                ) : (
                    <Card padding={0}>
                        {feedActivities.map((feed, i) => (
                            <Animated.View key={i} entering={rise(i)} style={[styles.feedRow, i > 0 && styles.divider]}>
                                <View style={styles.feedDot}>
                                    <Ionicons name="checkmark" size={13} color={V4.onRed} />
                                </View>
                                <Text style={[styles.rowTitle, styles.flex]} numberOfLines={1}>{feed.actionTitle || '활동'}</Text>
                                <Text style={styles.feedDate}>
                                    {feed.checkinDate ? new Date(feed.checkinDate).toLocaleDateString() : ''}
                                </Text>
                            </Animated.View>
                        ))}
                    </Card>
                )}
            </Animated.View>

            <Press scale={0.98} onPress={handleLogout} style={styles.logout}>
                <Ionicons name="exit-outline" size={18} color={V4.red} />
                <Text style={styles.logoutText}>로그아웃</Text>
            </Press>

            <Press scale={0.96} haptic="none" onPress={handleDeleteAccount} style={styles.danger}>
                <Text style={styles.dangerText}>회원 탈퇴 요청</Text>
            </Press>
        </Screen>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    pane: { gap: 10 },

    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: V4.bg },
    loadingText: { ...T.small, color: V4.ink3 },


    errorCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    retry: { backgroundColor: V4.red, borderRadius: R4.full, paddingHorizontal: 14, paddingVertical: 8 },
    retryText: { ...T.caption, color: V4.onRed },

    meRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    avatar: {
        width: 64, height: 64, borderRadius: 32, overflow: 'hidden',
        backgroundColor: V4.redSoft, alignItems: 'center', justifyContent: 'center',
    },
    avatarImg: { width: '100%', height: '100%' },
    avatarText: { ...T.title, color: V4.red },
    nickname: { ...T.title, fontSize: 22, lineHeight: 28, color: V4.ink },
    handle: { ...T.small, color: V4.ink3, marginTop: 2 },
    lv: { backgroundColor: V4.ink, borderRadius: R4.full, paddingHorizontal: 12, paddingVertical: 6 },
    lvText: { ...T.caption, color: V4.bg },

    xpRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 20, marginBottom: 8 },
    xpLabel: { ...T.caption, color: V4.ink3 },
    xpValue: { ...T.small, color: V4.ink3 },
    xpNow: { fontFamily: 'WantedSans-SemiBold', color: V4.ink },

    statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    stat: { width: '48%', flexGrow: 1, gap: 6 },
    statHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    statLabel: { ...T.caption, color: V4.ink3 },
    statValue: { ...T.num, color: V4.ink },

    menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 14 },
    menuIcon: {
        width: 36, height: 36, borderRadius: 18, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center',
    },
    menuLabel: { flex: 1, ...T.bodyB, color: V4.ink },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },

    segment: { marginTop: 10 },

    rowTitle: { ...T.bodyB, color: V4.ink },
    rowSub: { ...T.small, color: V4.ink3, marginTop: 2 },

    crewRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    crewTile: {
        width: 44, height: 44, borderRadius: 14, backgroundColor: V4.redSoft,
        alignItems: 'center', justifyContent: 'center',
    },
    crewTileText: { ...T.h, color: V4.red },
    crewPct: { ...T.bodyB, color: V4.ink },
    crewBar: { marginTop: 12 },

    feedRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 14 },
    feedDot: {
        width: 24, height: 24, borderRadius: 12, backgroundColor: V4.red,
        alignItems: 'center', justifyContent: 'center',
    },
    feedDate: { ...T.caption, color: V4.ink3 },

    empty: { alignItems: 'center', gap: 10, paddingVertical: 30 },
    emptyText: { ...T.body, color: V4.ink3 },

    logout: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        borderRadius: R4.full, borderWidth: 1, borderColor: V4.line, paddingVertical: 15, marginTop: 10,
    },
    logoutText: { ...T.btn, color: V4.red },
    danger: { alignItems: 'center', paddingVertical: 6 },
    dangerText: { ...T.small, color: V4.ink4, textDecorationLine: 'underline' },
});
