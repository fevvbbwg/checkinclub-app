import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
import { FeedActivity, ProfileResponse, Stat as ProfileStatItem } from '../../../types/profile';

// [수정] 사진과 일치하도록 영어 메뉴명으로 변경 (비교 로직을 위해)
const profileOptions = [
    'Edit Profile',
    'Race History',
    'Achievements',
    'Garage Collection',
    'My Crews',
    'Check-in History',
    'Settings'
];

const statVisuals = [
    { iconName: 'flame' as const, color: '#E53935' },
    { iconName: 'checkmark-circle' as const, color: '#22C55E' },
    { iconName: 'flag' as const, color: '#3B82F6' },
    { iconName: 'medal' as const, color: '#F59E0B' }
];

interface ProfileFormProps {
    activeTab: 'crew' | 'feed';
    setActiveTab: (tab: 'crew' | 'feed') => void;
    profile: ProfileResponse;
    feedActivities: FeedActivity[];
    loading: boolean;
}

export default function ProfileForm({
                                        activeTab: _activeTab,
                                        setActiveTab: _setActiveTab,
                                        profile,
                                        feedActivities: _feedActivities,
                                        loading: _loading
                                    }: ProfileFormProps) {
    const { theme } = useTheme();
    const router = useRouter();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const userName = profile.nickname || profile.username || 'Racer';
    const userHandle = profile.userHandle || '@guest';
    const currentLevel = profile.vehicleLevel ?? 1;
    const currentXp = profile.currentXp ?? 0;
    const maxXp = Math.max(profile.maxXp ?? 1000, 1);
    const avatarLetter = (userName.trim().charAt(0) || 'P').toUpperCase();

    const displayStats = (profile.stats ?? []).map((stat: ProfileStatItem, index: number) => ({
        ...stat,
        iconName: statVisuals[index]?.iconName ?? 'ellipse',
        color: statVisuals[index]?.color ?? C.primary,
    }));

    // 페이지 이동 로직
    const handleEditPress = () => router.push('/profile/profile-edit' as any);
    const handleRaceRecordsPress = () => router.push('/profile/race-records' as any);
    const handleSettingsPress = () => router.push('/profile/settings' as any);
    const handleCrewTabPress = () => router.push('/crew' as any);

    return (
        <SafeAreaView style={S.screen}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* 상단 프로필 요약 */}
                <View style={[S.rowCenter, { marginBottom: Spacing.xxl }]}>
                    <View style={[styles.avatar, { backgroundColor: C.bg300, borderColor: C.primary }]}>
                        <Text style={[styles.avatarText, { color: C.primary }]}>{avatarLetter}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                        <View style={[S.rowBetween, { marginBottom: Spacing.xs }]}>
                            <Text style={S.h3}>{userName}</Text>
                            <TouchableOpacity
                                style={[styles.editBtn, { backgroundColor: C.bg300, borderColor: C.border100 }]}
                                onPress={handleEditPress}
                            >
                                <Text style={[S.caption, { color: C.text300 }]}>Edit</Text>
                            </TouchableOpacity>
                        </View>
                        <Text style={[S.caption, { color: C.text400, marginBottom: Spacing.sm }]}>{userHandle}</Text>
                        <View style={[styles.badgePill, { backgroundColor: '#E29E2C' }]}>
                            <Text style={styles.badgePillText}>{profile.vehicleName || 'Stock Car'}</Text>
                        </View>
                    </View>
                </View>

                {/* 경험치 게이지 바 */}
                <View style={{ marginBottom: Spacing.xxl }}>
                    <View style={[S.rowBetween, { marginBottom: Spacing.sm }]}>
                        <Text style={[S.caption, { fontWeight: '700' }]}>{`LV ${currentLevel}`}</Text>
                        <Text style={[S.caption, { color: C.text400 }]}>{`${currentXp} / ${maxXp} EXP`}</Text>
                    </View>
                    <View style={S.gaugeTrackLg}>
                        <View style={[S.gaugeFill, { width: `${Math.min((currentXp / maxXp) * 100, 100)}%` }]} />
                    </View>
                </View>

                {/* 통계 박스 그리드 */}
                <View style={styles.statsGrid}>
                    {displayStats.map((stat, index) => (
                        <View key={index} style={[styles.statBox, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                            <Ionicons name={stat.iconName as any} size={24} color={stat.color} />
                            <Text style={[styles.statValue, { color: C.primary }]}>{stat.value}</Text>
                            <Text style={[S.caption, { color: C.text400 }]}>{stat.label}</Text>
                        </View>
                    ))}
                </View>

                {/* 메뉴 리스트 - 사진 속 영어 텍스트와 조건문 일치시킴 */}
                <View style={[styles.menuList, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                    {profileOptions.map((option, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[styles.menuItem, { borderBottomColor: C.border100 }]}
                            onPress={() => {
                                if (option === 'Edit Profile') handleEditPress();
                                else if (option === 'Race History') handleRaceRecordsPress();
                                else if (option === 'My Crews') handleCrewTabPress();
                                else if (option === 'Settings') handleSettingsPress();
                            }}
                        >
                            <Text style={[S.body, { color: C.text100 }]}>{option}</Text>
                            <Ionicons name="chevron-forward" size={16} color={C.text400} />
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    scrollContent: { flexGrow: 1, paddingHorizontal: Spacing.xl, paddingTop: Spacing.xxl, paddingBottom: 180 },
    avatar: { width: 80, height: 80, borderRadius: 40, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.lg },
    avatarText: { fontSize: 28, fontWeight: 'bold' },
    editBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: Radius.sm, borderWidth: 1 },
    badgePill: { alignSelf: 'flex-start', paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: Radius.full },
    badgePillText: { color: '#000', fontSize: 12, fontWeight: 'bold' },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: Spacing.xxl },
    statBox: { width: '48%', borderRadius: Radius.lg, borderWidth: 1, paddingVertical: Spacing.lg, alignItems: 'center', marginBottom: Spacing.md, gap: Spacing.sm },
    statValue: { fontSize: 20, fontWeight: 'bold' },
    menuList: { borderRadius: Radius.lg, borderWidth: 1, paddingHorizontal: Spacing.lg, marginBottom: Spacing.xxl },
    menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.lg, borderBottomWidth: 1 },
});