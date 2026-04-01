import React from 'react';
import {
    View, Text, StyleSheet, Dimensions, TouchableOpacity,
    ScrollView, SafeAreaView, Platform, Image
} from 'react-native';

// 👇 공통 부품 불러오기!
import MainButtonNav from '@components/common/MainButtonNav';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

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
    "프로필 편집", "내 레이스 현황", "업적 & 뱃지", "자동차 컬렉션", "내 경주단", "체크인 히스토리", "설정"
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
        { value: "92 %", label: "진행률" },
        { value: "15", label: "멤버" },
        { value: "3위", label: "순위" },
    ]
};

export default function ProfileForm(props: any) {
    const getXpBarWidth = () => `${(currentXp / maxXp) * 100}%` as any;
    const getProgressBarWidth = (progress: string) => progress as any;

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                <View style={styles.profileHeader}>
                    <View style={styles.avatarContainer}>
                        <Text style={styles.avatarText}>P</Text>
                    </View>
                    <View style={styles.profileInfo}>
                        <View style={styles.nameRow}>
                            <Text style={styles.userName}>{userName}</Text>
                            <TouchableOpacity style={styles.editButton}>
                                <Text style={styles.editButtonText}>편집</Text>
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.userHandle}>{userHandle}</Text>
                        <View style={styles.badgePill}>
                            <Text style={styles.badgePillText}></Text>
                        </View>
                    </View>
                </View>

                <View style={styles.xpSection}>
                    <View style={styles.xpTextRow}>
                        <Text style={styles.levelText}>레벨 {currentLevel}</Text>
                        <Text style={styles.xpText}>{currentXp} / {maxXp} EXP</Text>
                    </View>
                    <View style={styles.gaugeBarBase}>
                        <View style={[styles.gaugeBarFill, { width: getXpBarWidth() }]} />
                    </View>
                </View>

                <View style={styles.statsGrid}>
                    {xpStats.map((stat, index) => (
                        <View key={index} style={styles.statBox}>
                            <View style={{ marginBottom: 8 }}>
                                <Ionicons name={stat.iconName} size={24} color={stat.color} />
                            </View>
                            <Text style={styles.statValue}>{stat.value}</Text>
                            <Text style={styles.statTitle}>{stat.title}</Text>
                        </View>
                    ))}
                </View>

                <View style={styles.menuList}>
                    {profileOptions.map((option, index) => (
                        <TouchableOpacity key={index} style={styles.menuItem}>
                            <Text style={styles.menuText}>{option}</Text>
                            <Text style={styles.menuArrow}>→</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.tabContainer}>
                    <TouchableOpacity
                        style={[styles.tabButton, props.activeTab === 'crew' && styles.activeTabButton]}
                        onPress={() => props.setActiveTab('crew')}
                    >
                        <Text style={[styles.tabText, props.activeTab === 'crew' && styles.activeTabText]}>내 경주단</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tabButton, props.activeTab === 'feed' && styles.activeTabButton]}
                        onPress={() => props.setActiveTab('feed')}
                    >
                        <Text style={[styles.tabText, props.activeTab === 'feed' && styles.activeTabText]}>증거물 피드</Text>
                    </TouchableOpacity>
                </View>

                {props.activeTab === 'crew' ? (
                    <View style={styles.crewList}>
                        {myCrews.map((crew, index) => (
                            <View key={index} style={styles.crewListItem}>
                                <View style={styles.crewListImage} />
                                <View style={styles.crewListInfo}>
                                    <View style={styles.crewListHeader}>
                                        <Text style={styles.crewListTitle}>{crew.title}</Text>
                                        <Text style={styles.crewListProgressText}>{crew.progress}</Text>
                                    </View>
                                    <Text style={styles.crewListMembers}>{crew.members}</Text>
                                    <View style={styles.smallGaugeBase}>
                                        <View style={[styles.smallGaugeFill, { width: getProgressBarWidth(crew.progress) }]} />
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>
                ) : (
                    <View style={styles.feedGrid}>
                        {feedActivities.map((feed, index) => (
                            <View key={index} style={styles.feedCard}>
                                <View style={styles.feedImagePlaceholder}>
                                    <Text style={styles.feedImageText}>크루 이미지</Text>
                                </View>
                                <View style={styles.feedInfo}>
                                    <Text style={styles.feedTitle}>{feed.title}</Text>
                                    <Text style={styles.feedTime}>{feed.time}</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                <TouchableOpacity style={styles.viewAllButton}>
                    <Text style={styles.viewAllButtonText}>모든 경주단 보기</Text>
                </TouchableOpacity>

                <View style={styles.activeCrewSection}>
                    <Text style={styles.sectionTitle}>가장 활발한 경주단</Text>
                    <View style={styles.activeCrewCard}>
                        <View style={styles.activeCrewHeader}>
                            <View style={styles.activeCrewImage}>
                                <Text style={styles.feedImageText}>이미지</Text>
                            </View>
                            <View style={styles.activeCrewTitleBox}>
                                <Text style={styles.activeCrewTitle}>{mostActiveCrew.title}</Text>
                                <Text style={styles.activeCrewSub}>{mostActiveCrew.checkins}</Text>
                            </View>
                            <Ionicons name="trophy" size={24} color="#F59E0B" />
                        </View>
                        <View style={styles.activeCrewStatsRow}>
                            {mostActiveCrew.stats.map((stat, index) => (
                                <View key={index} style={styles.activeCrewStatBox}>
                                    <Text style={styles.activeCrewStatValue}>{stat.value}</Text>
                                    <Text style={styles.activeCrewStatLabel}>{stat.label}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                </View>

            </ScrollView>

            <MainButtonNav currentTab="profile" />

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#11151C' },
    // 하단 탭 공간 확보
    scrollContent: { flexGrow: 1, paddingHorizontal: 16, paddingTop: 40, paddingBottom: 100 },
    profileHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
    avatarContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#1A212D', borderColor: '#E53935', borderWidth: 2, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
    avatarText: { color: '#E53935', fontSize: 24, fontWeight: 'bold' },
    profileInfo: { flex: 1 },
    nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
    userName: { color: '#FFFFFF', fontSize: 22, fontWeight: 'bold' },
    editButton: { backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 4 },
    editButtonText: { color: '#A0AAB5', fontSize: 12, fontWeight: 'bold' },
    userHandle: { color: '#A0AAB5', fontSize: 14, marginBottom: 8 },
    badgePill: { alignSelf: 'flex-start', backgroundColor: '#E29E2C', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
    badgePillText: { color: '#000000', fontSize: 12, fontWeight: 'bold' },
    xpSection: { marginBottom: 24 },
    xpTextRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    levelText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
    xpText: { color: '#A0AAB5', fontSize: 12 },
    gaugeBarBase: { width: '100%', height: 8, backgroundColor: '#2A3441', borderRadius: 4, overflow: 'hidden' },
    gaugeBarFill: { height: '100%', backgroundColor: '#E53935', ...Platform.select({ ios: { shadowColor: '#E53935', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }, android: { elevation: 5 } }) },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 24 },
    statBox: { width: '48%', backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginBottom: 12 },
    statIcon: { fontSize: 20, marginBottom: 8 },
    statValue: { color: '#E53935', fontSize: 18, fontWeight: 'bold', marginBottom: 4, textShadowColor: '#E53935', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 8 },
    statTitle: { color: '#A0AAB5', fontSize: 12 },
    menuList: { backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, marginBottom: 24 },
    menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#2A3441' },
    menuText: { color: '#FFFFFF', fontSize: 14, fontWeight: '500' },
    menuArrow: { color: '#A0AAB5', fontSize: 16 },
    tabContainer: { flexDirection: 'row', marginBottom: 16, backgroundColor: '#1A212D', borderRadius: 20, padding: 4 },
    tabButton: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 16 },
    activeTabButton: { backgroundColor: '#E53935' },
    tabText: { color: '#A0AAB5', fontSize: 14, fontWeight: 'bold' },
    activeTabText: { color: '#FFFFFF' },
    crewList: { marginBottom: 16 },
    crewListItem: { flexDirection: 'row', backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12 },
    crewListImage: { width: 60, height: 60, backgroundColor: '#2A3441', borderRadius: 8, marginRight: 12 },
    crewListInfo: { flex: 1, justifyContent: 'center' },
    crewListHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
    crewListTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
    crewListProgressText: { color: '#E53935', fontSize: 12, fontWeight: 'bold' },
    crewListMembers: { color: '#A0AAB5', fontSize: 10, marginBottom: 8 },
    smallGaugeBase: { width: '100%', height: 6, backgroundColor: '#2A3441', borderRadius: 3, overflow: 'hidden' },
    smallGaugeFill: { height: '100%', backgroundColor: '#E53935' },
    feedGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 16 },
    feedCard: { width: '48%', backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 12, overflow: 'hidden', marginBottom: 16 },
    feedImagePlaceholder: { width: '100%', height: 100, backgroundColor: '#2A3441', justifyContent: 'center', alignItems: 'center' },
    feedImageText: { color: '#7A879E', fontSize: 14, fontWeight: 'bold' },
    feedInfo: { padding: 12 },
    feedTitle: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold', marginBottom: 4 },
    feedTime: { color: '#A0AAB5', fontSize: 10 },
    viewAllButton: { backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginBottom: 30 },
    viewAllButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
    activeCrewSection: { marginBottom: 20 },
    sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
    activeCrewCard: { backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 12, padding: 16 },
    activeCrewHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    activeCrewImage: { width: 50, height: 50, backgroundColor: '#2A3441', borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    activeCrewTitleBox: { flex: 1 },
    activeCrewTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
    activeCrewSub: { color: '#A0AAB5', fontSize: 12 },
    trophyIcon: { fontSize: 24 },
    activeCrewStatsRow: { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 1, borderTopColor: '#2A3441', paddingTop: 16 },
    activeCrewStatBox: { alignItems: 'center' },
    activeCrewStatValue: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
    activeCrewStatLabel: { color: '#A0AAB5', fontSize: 12 },
    // 하단 탭 관련 스타일은 싹 제거되었습니다!
});
