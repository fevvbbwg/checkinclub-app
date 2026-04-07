import React from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity,
    ScrollView, SafeAreaView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';

const userName = "레이서 단추";
const userHandle = "@speadracer";
const currentLevel = 30;
const currentXp = 3750;
const maxXp = 5000;

const xpStats = [
    { iconName: "flame" as any, color: "#E53935", value: "23", title: "연속 출석" },
    { iconName: "checkmark-circle" as any, color: "#22C55E", value: "32", title: "완료한 레이스" },
    { iconName: "flag" as any, color: "#3B82F6", value: "15", title: "진행 중" },
    { iconName: "medal" as any, color: "#F59E0B", value: "18", title: "획득 메달" },
];

const profileOptions = [
    "프로필 편집", "내 레이스 현황", "업적 & 뱃지",
    "자동차 컬렉션", "내 경주단", "체크인 히스토리", "설정"
];

const myCrews = [
    { title: "새벽 뜀걸음", progress: "85%", members: "12명 참여중" },
    { title: "건강한 습관", progress: "67%", members: "8명 참여중" },
    { title: "챌린지 마스터", progress: "92%", members: "4명 참여중" },
];

const feedActivities = [
    { title: "오늘도 5KM 완주!", time: "06:30" },
    { title: "아침 조깅 성공", time: "06:15" },
    { title: "운동 완료!", time: "07:00" },
    { title: "헬스장 데이", time: "18:30" },
];

const mostActiveCrew = {
    title: "챌린지 마스터",
    checkins: "이번 달 12회 체크인",
    stats: [
        { value: "92%", label: "진행률" },
        { value: "15", label: "멤버" },
        { value: "3위", label: "순위" },
    ]
};

export default function ProfileForm(props: any) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const getXpBarWidth = () => `${(currentXp / maxXp) * 100}%` as any;
    const getProgressBarWidth = (progress: string) => progress as any;

    return (
        <SafeAreaView style={S.screen}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={[S.rowCenter, { marginBottom: Spacing.xxl }]}>
                    <View style={[styles.avatar, {
                        backgroundColor: C.bg300,
                        borderColor: C.primary,
                    }]}>
                        <Text style={[styles.avatarText, { color: C.primary }]}>P</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                        <View style={[S.rowBetween, { marginBottom: Spacing.xs }]}>
                            <Text style={S.h3}>{userName}</Text>
                            <TouchableOpacity style={[styles.editBtn, {
                                backgroundColor: C.bg300,
                                borderColor: C.border100,
                            }]}>
                                <Text style={[S.caption, { color: C.text300 }]}>편집</Text>
                            </TouchableOpacity>
                        </View>
                        <Text style={[S.caption, { color: C.text400, marginBottom: Spacing.sm }]}>
                            {userHandle}
                        </Text>
                        <View style={[styles.badgePill, { backgroundColor: '#E29E2C' }]}>
                            <Text style={styles.badgePillText}>🏆 레이서</Text>
                        </View>
                    </View>
                </View>

                <View style={{ marginBottom: Spacing.xxl }}>
                    <View style={[S.rowBetween, { marginBottom: Spacing.sm }]}>
                        <Text style={[S.caption, { fontWeight: '700' }]}>레벨 {currentLevel}</Text>
                        <Text style={[S.caption, { color: C.text400 }]}>{currentXp} / {maxXp} EXP</Text>
                    </View>
                    <View style={S.gaugeTrackLg}>
                        <View style={[S.gaugeFill, { width: getXpBarWidth() }]} />
                    </View>
                </View>

                <View style={styles.statsGrid}>
                    {xpStats.map((stat, index) => (
                        <View key={index} style={[styles.statBox, {
                            backgroundColor: C.bg300,
                            borderColor: C.border100,
                        }]}>
                            <Ionicons name={stat.iconName} size={24} color={stat.color} />
                            <Text style={[styles.statValue, { color: C.primary }]}>{stat.value}</Text>
                            <Text style={[S.caption, { color: C.text400 }]}>{stat.title}</Text>
                        </View>
                    ))}
                </View>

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

                <View style={[styles.tabContainer, { backgroundColor: C.bg300 }]}>
                    {(['crew', 'feed'] as const).map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            style={[
                                styles.tabBtn,
                                props.activeTab === tab && { backgroundColor: C.primary },
                            ]}
                            onPress={() => props.setActiveTab(tab)}
                        >
                            <Text style={[
                                S.caption,
                                { color: props.activeTab === tab ? '#fff' : C.text400, fontWeight: '700' },
                            ]}>
                                {tab === 'crew' ? '내 경주단' : '증거물 피드'}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {props.activeTab === 'crew' ? (
                    <View>
                        {myCrews.map((crew, index) => (
                            <View key={index} style={[styles.crewItem, {
                                backgroundColor: C.bg300,
                                borderColor: C.border100,
                            }]}>
                                <View style={[styles.crewImage, { backgroundColor: C.bg400 }]} />
                                <View style={{ flex: 1 }}>
                                    <View style={[S.rowBetween, { marginBottom: Spacing.xs }]}>
                                        <Text style={S.h5}>{crew.title}</Text>
                                        <Text style={[S.caption, { color: C.primary, fontWeight: '700' }]}>
                                            {crew.progress}
                                        </Text>
                                    </View>
                                    <Text style={[S.caption, { color: C.text400, marginBottom: Spacing.sm }]}>
                                        {crew.members}
                                    </Text>
                                    <View style={S.gaugeTrack}>
                                        <View style={[S.gaugeFill, { width: getProgressBarWidth(crew.progress) }]} />
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>
                ) : (
                    <View style={styles.feedGrid}>
                        {feedActivities.map((feed, index) => (
                            <View key={index} style={[styles.feedCard, {
                                backgroundColor: C.bg300,
                                borderColor: C.border100,
                            }]}>
                                <View style={[styles.feedImage, { backgroundColor: C.bg400 }]}>
                                    <Text style={[S.caption, { color: C.text400 }]}>이미지</Text>
                                </View>
                                <View style={{ padding: Spacing.md }}>
                                    <Text style={[S.caption, { fontWeight: '700', marginBottom: Spacing.xs }]}>
                                        {feed.title}
                                    </Text>
                                    <Text style={[S.caption, { color: C.text400 }]}>{feed.time}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                <TouchableOpacity style={[styles.viewAllBtn, {
                    backgroundColor: C.bg300,
                    borderColor: C.border100,
                }]}>
                    <Text style={[S.body, { fontWeight: '700' }]}>모든 경주단 보기</Text>
                </TouchableOpacity>

                <View style={{ marginBottom: Spacing.xl }}>
                    <Text style={[S.sectionTitle]}>가장 활발한 경주단</Text>
                    <View style={[S.card, theme.shadows.card]}>
                        <View style={[S.rowCenter, { marginBottom: Spacing.xl }]}>
                            <View style={[styles.crewImage, { backgroundColor: C.bg400, marginRight: Spacing.md }]} />
                            <View style={{ flex: 1 }}>
                                <Text style={[S.h4, { marginBottom: Spacing.xs }]}>{mostActiveCrew.title}</Text>
                                <Text style={[S.caption, { color: C.text400 }]}>{mostActiveCrew.checkins}</Text>
                            </View>
                            <Ionicons name="trophy" size={24} color="#F59E0B" />
                        </View>
                        <View style={[S.divider, { marginBottom: Spacing.lg }]} />
                        <View style={[S.rowBetween]}>
                            {mostActiveCrew.stats.map((stat, index) => (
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

const styles = StyleSheet.create({
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xxl,
        paddingBottom: 180,
    },
    avatar: {
        width: 80, height: 80,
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
        width: 60, height: 60,
        borderRadius: Radius.md,
        marginRight: Spacing.md,
    },
    feedGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: Spacing.lg,
    },
    feedCard: {
        width: '48%',
        borderRadius: Radius.lg,
        borderWidth: 1,
        overflow: 'hidden',
        marginBottom: Spacing.lg,
    },
    feedImage: {
        width: '100%', height: 100,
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
});