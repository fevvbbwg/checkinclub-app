import React from 'react';
import { View, ScrollView, TouchableOpacity, Text, StyleSheet, SafeAreaView, Dimensions } from 'react-native';
import { TabType } from '@hooks/crew/useMyCrew';

interface MyCrewFormProps {
    crewId: number;
    activeTab: TabType;
    setActiveTab: (tab: TabType) => void;

    crewInfo: any;
    memberProgress: any[];
    myActions: any[];
    members: any[];

    // 🔥 설정 이동 함수 Props 추가
    handleGoToSettings: () => void;
}

const { width } = Dimensions.get('window');

export default function MyCrewForm(props: MyCrewFormProps) {
    // 🔥 구조분해 할당에 handleGoToSettings 추가
    const { activeTab, setActiveTab, crewInfo, memberProgress, myActions, members, handleGoToSettings } = props;

    const tabs: { key: TabType; label: string }[] = [
        { key: 'dashboard', label: '대시보드' },
        { key: 'feed', label: '피드' },
        { key: 'member', label: '멤버' },
        { key: 'analysis', label: '분석' },
        { key: 'profile', label: '프로필' },
    ];

    // --- 탭별 렌더링 함수들 --- //

    // 1. 대시보드 탭
    const renderDashboard = () => (
        <View>
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>경주단 현황</Text>
                {memberProgress.map((member) => (
                    <View key={member.id} style={styles.progressRow}>
                        <View style={styles.avatarSmall} />
                        <View style={styles.progressBarBg}>
                            <View style={[styles.progressBarFill, { width: `${member.progress}%`, backgroundColor: member.isMe ? '#FF4040' : '#333' }]} />
                        </View>
                        <Text style={styles.flagIcon}>🚩</Text>
                    </View>
                ))}
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>진행중인 내 Action</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {myActions.map((action) => (
                        <View key={action.id} style={styles.actionCard}>
                            <Text style={styles.actionTitle}>{action.title}</Text>
                            <Text style={styles.actionDesc}>{action.desc}</Text>
                            <TouchableOpacity style={styles.checkInBtn}>
                                <Text style={styles.checkInBtnText}>Check-In</Text>
                            </TouchableOpacity>
                        </View>
                    ))}
                </ScrollView>
            </View>
        </View>
    );

    // 2. 피드 탭 (하드코딩 더미 데이터)
    const renderFeed = () => {
        const dummyFeeds = [
            { id: 1, name: '멤버 1', action: '하루 물 1L 마시기', time: '1분 전', type: 'complete' },
            { id: 2, name: '홍길동', action: '목표 70%', time: '30분 전', type: 'milestone' },
            { id: 3, name: '멤버 2', action: '하루 물 1L 마시기', time: '50분 전', type: 'proof' },
        ];

        return (
            <View style={styles.card}>
                {dummyFeeds.map(feed => (
                    <View key={feed.id} style={styles.feedItem}>
                        <View style={styles.avatarSmall} />
                        <View style={styles.feedContent}>
                            <Text style={styles.feedTime}>{feed.time}</Text>
                            <Text style={styles.feedText}>
                                <Text style={styles.feedName}>{feed.name}</Text>님이
                                {feed.type === 'milestone' ? ` ${feed.action}에 도달했어요!` : ` '${feed.action}'를 완료했어요!`}
                            </Text>
                        </View>
                    </View>
                ))}
            </View>
        );
    };

    // 3. 멤버 탭
    const renderMember = () => (
        <View style={styles.card}>
            <Text style={styles.sectionTitle}>멤버 ({members.length})</Text>
            <View style={styles.memberGrid}>
                {members.map(member => (
                    <View key={member.id} style={styles.memberItem}>
                        <View style={styles.avatarLarge} />
                        <Text style={styles.memberName}>{member.name}</Text>
                    </View>
                ))}
            </View>
        </View>
    );

    // 4. 분석 탭
    const renderAnalysis = () => (
        <View>
            <View style={[styles.card, { flexDirection: 'row', alignItems: 'center' }]}>
                {/* 캐릭터 플레이스홀더 */}
                <View style={[styles.avatarLarge, { borderRadius: 0, backgroundColor: '#eee' }]} />
                <View style={styles.speechBubble}>
                    <Text style={styles.speechText}>이번 주도 꾸준히 달리고 있네요! 조금만 더 힘내봐요 🏁</Text>
                </View>
            </View>
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>주간 진행 상황</Text>
                <View style={styles.chartPlaceholder}>
                    <Text style={{color: '#999'}}>차트 영역 (D3 또는 Chart-kit 적용 예정)</Text>
                </View>
            </View>
        </View>
    );

    // 5. 프로필 탭
    const renderProfile = () => (
        <View>
            <View style={[styles.card, { flexDirection: 'row', alignItems: 'center' }]}>
                <View style={styles.carPlaceholder}>
                    <Text style={{ fontSize: 30 }}>🏎️</Text>
                </View>
                <View style={{ marginLeft: 20 }}>
                    <Text style={styles.profileName}>{crewInfo.myName}</Text>
                    <Text style={styles.profileLevel}>{crewInfo.myLevel}</Text>
                </View>
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>나의 체크인</Text>
                <View style={styles.checkInGrid}>
                    {Array.from({ length: 6 }).map((_, i) => (
                        <View key={i} style={styles.checkInPhoto} />
                    ))}
                </View>
            </View>
        </View>
    );

    // --- 메인 콘텐츠 스위치 --- //
    const renderTabContent = () => {
        switch (activeTab) {
            case 'dashboard': return renderDashboard();
            case 'feed': return renderFeed();
            case 'member': return renderMember();
            case 'analysis': return renderAnalysis();
            case 'profile': return renderProfile();
            default: return null;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* --- 공통 헤더 영역 --- */}
            <View style={styles.headerArea}>
                <View style={styles.headerLeft}>

                    {/* 🔥 추가된 영역: 타이틀과 설정 버튼을 나란히 배치 */}
                    <View style={styles.titleRow}>
                        <Text style={styles.crewTitle}>{crewInfo.title}</Text>
                        <TouchableOpacity style={styles.settingsBtn} onPress={handleGoToSettings}>
                            <Text style={styles.settingsBtnText}>설정</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.crewSubTitle}>경주단 소개</Text>
                    <Text style={styles.crewDesc}>{crewInfo.description}</Text>
                    <Text style={styles.crewSubTitle}>경주단 규칙</Text>
                    <Text style={styles.crewDesc}>{crewInfo.rule}</Text>
                </View>

                {/* 내 요약 카드 */}
                <View style={styles.mySummaryCard}>
                    <View style={styles.mySummaryTop}>
                        <Text style={styles.myName}>{crewInfo.myName}</Text>
                        <Text style={styles.myLevel}>{crewInfo.myLevel}</Text>
                    </View>
                    <Text style={styles.summaryLabel}>연속 Action 달성 일수</Text>
                    <Text style={styles.summaryDays}>{crewInfo.consecutiveDays}</Text>
                    <TouchableOpacity style={styles.newActionBtn}>
                        <Text style={styles.newActionBtnText}>새로운 Action 설계하기</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* --- 탭 메뉴 영역 --- */}
            <View style={styles.tabContainer}>
                {tabs.map((tab) => (
                    <TouchableOpacity
                        key={tab.key}
                        style={[styles.tabBtn, activeTab === tab.key && styles.activeTabBtn]}
                        onPress={() => setActiveTab(tab.key)}
                    >
                        <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
                            {tab.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* --- 탭 내용 영역 --- */}
            <ScrollView style={styles.contentContainer} showsVerticalScrollIndicator={false}>
                {renderTabContent()}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FA' },

    // Header
    headerArea: { flexDirection: 'row', padding: 20, justifyContent: 'space-between', backgroundColor: '#fff' },
    headerLeft: { flex: 1, paddingRight: 15 },

    // 타이틀 & 설정 버튼 스타일
    titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    crewTitle: { fontSize: 22, fontWeight: 'bold' },
    settingsBtn: { backgroundColor: '#F1F3F5', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 12 },
    settingsBtnText: { fontSize: 12, color: '#333', fontWeight: 'bold' },

    crewSubTitle: { fontSize: 14, fontWeight: 'bold', marginTop: 10, marginBottom: 5 },
    crewDesc: { fontSize: 12, color: '#666', lineHeight: 18 },

    // Summary Card (Header Right)
    mySummaryCard: { width: 140, padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#ddd', alignItems: 'center', backgroundColor: '#fff' },
    mySummaryTop: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 15 },
    myName: { fontSize: 16, fontWeight: 'bold', marginRight: 5 },
    myLevel: { fontSize: 12, color: '#FF4040', fontWeight: 'bold' },
    summaryLabel: { fontSize: 10, color: '#666', marginBottom: 5 },
    summaryDays: { fontSize: 24, fontWeight: 'bold', marginBottom: 15 },
    newActionBtn: { backgroundColor: '#E9ECEF', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6, width: '100%', alignItems: 'center' },
    newActionBtnText: { fontSize: 10, fontWeight: 'bold', color: '#333' },

    // Tabs
    tabContainer: { flexDirection: 'row', paddingHorizontal: 20, paddingBottom: 15, backgroundColor: '#fff' },
    tabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8, backgroundColor: '#E9ECEF', marginHorizontal: 2 },
    activeTabBtn: { backgroundColor: '#C5D0E6' },
    tabText: { fontSize: 12, color: '#666' },
    activeTabText: { color: '#333', fontWeight: 'bold' },

    // Content Common
    contentContainer: { flex: 1, padding: 20 },
    card: { backgroundColor: '#fff', borderRadius: 12, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#ddd' },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 20 },

    // Dashboard Progress
    progressRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
    avatarSmall: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#ccc', marginRight: 10 },
    progressBarBg: { flex: 1, height: 8, backgroundColor: '#E9ECEF', borderRadius: 4, overflow: 'hidden' },
    progressBarFill: { height: '100%', borderRadius: 4 },
    flagIcon: { marginLeft: 10, fontSize: 16 },

    // Dashboard Actions
    actionCard: { width: 150, padding: 15, backgroundColor: '#E9ECEF', borderRadius: 8, marginRight: 15 },
    actionTitle: { fontSize: 14, fontWeight: 'bold', marginBottom: 5 },
    actionDesc: { fontSize: 11, color: '#666', marginBottom: 15 },
    checkInBtn: { backgroundColor: '#adb5bd', padding: 8, borderRadius: 6, alignItems: 'center' },
    checkInBtnText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },

    // Feed Tab
    feedItem: { flexDirection: 'row', marginBottom: 20, alignItems: 'flex-start' },
    feedContent: { flex: 1, backgroundColor: '#F1F3F5', padding: 12, borderRadius: 8 },
    feedTime: { fontSize: 10, color: '#999', marginBottom: 4 },
    feedText: { fontSize: 13, color: '#333', lineHeight: 18 },
    feedName: { fontWeight: 'bold' },

    // Member Tab
    memberGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
    memberItem: { width: '33%', alignItems: 'center', marginBottom: 20 },
    avatarLarge: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#ccc', marginBottom: 8 },
    memberName: { fontSize: 12 },

    // Analysis Tab
    speechBubble: { flex: 1, marginLeft: 15, backgroundColor: '#E9ECEF', padding: 15, borderRadius: 12 },
    speechText: { fontSize: 13, color: '#333', lineHeight: 20 },
    chartPlaceholder: { height: 150, backgroundColor: '#F1F3F5', borderRadius: 8, justifyContent: 'center', alignItems: 'center' },

    // Profile Tab
    carPlaceholder: { width: 80, height: 60, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9FA' },
    profileName: { fontSize: 24, fontWeight: 'bold' },
    profileLevel: { fontSize: 16, color: '#FF4040', fontWeight: 'bold', marginTop: 4 },
    checkInGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    checkInPhoto: { width: '31%', aspectRatio: 1, backgroundColor: '#E9ECEF', borderRadius: 8, marginBottom: 10 },

    placeholder: { textAlign: 'center', marginTop: 50, color: '#999' }
});
