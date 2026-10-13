import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { TabType } from '@/types/crew';
import type { ProfileResponse } from '@/types/profile';
import { resolveImageUrl } from '@utils/image';
import Screen from '@components/v4/Screen';
import Press from '@components/v4/Press';
import { R4, T, V4 } from '@/constants/v4';

import CrewHeader from './CrewHeader2';
import CrewDashboardTab from './CrewDashboardTab2';
import CrewFeedTab from './CrewFeedTab2';
import CrewMemberTab from './CrewMemberTab2';
import CrewAnalysisTab from './CrewAnalysisTab2';
import CrewProfileTab from './CrewMyCourseTab';
import CrewNoticeTab from './CrewNoticeTab2';
import CourseDesignModal from './CourseDesignModal';

interface CrewViewProps {
    crewId: number;
    activeTab: TabType;
    setActiveTab: (tab: TabType) => void;

    crewInfo: any;
    crewStatus?: string;
    memberProgress: any[];
    myActions: any[];
    members: any[];
    feeds: any[];
    myCheckIns: any[];
    myFeeds: any[];
    myProfile: ProfileResponse | null;
    leaderboard: any[];

    isLeader: boolean;
    myGoalId?: number | null;
    todayAllDone?: boolean;
    todayCompletedCount?: number;
    todayTotalCount?: number;

    handleGoToSettings: () => void;
    handleGoToAiRedesign?: () => void;
    handleGoToCheckIn?: (actionId: number) => void;
    handleToggleLike: (checkInId: number, isLiked: boolean) => void;
    handleToggleReaction: (checkInId: number, emoji: string) => void;
    handleOpenComments: (checkInId: number) => void;

    designModalVisible: boolean;
    setDesignModalVisible: (visible: boolean) => void;
    onDesignSuccess: () => void;
}

export default function DetailCrewView(props: CrewViewProps) {
    const {
        activeTab,
        setActiveTab,
        crewInfo,
        crewStatus = 'RECRUITING',
        memberProgress,
        myActions,
        members,
        feeds,
        myCheckIns,
        myFeeds,
        myProfile,
        leaderboard,
        isLeader,
        handleGoToAiRedesign,
        handleGoToCheckIn,
        handleToggleLike,
        handleToggleReaction,
        handleOpenComments,
        designModalVisible,
        setDesignModalVisible,
        onDesignSuccess,
    } = props;

    const isRaceActive = crewStatus === 'IN_PROGRESS';

    const handleTabChange = (tab: TabType) => {
        setActiveTab(tab);
    };

    const tabs: { key: TabType; label: string }[] = [
        { key: 'dashboard', label: '대시보드' },
        { key: 'feed',      label: '피드' },
        { key: 'member',    label: '멤버' },
        { key: 'analysis',  label: '분석' },
        { key: 'notice',    label: '공지' },
        { key: 'profile',   label: '내 코스' },
    ];

    const getFullImageUrl = (url?: string) => {
        if (!url) return null;
        // 절대 주소엔 업로드 당시의 랜 IP 가 박혀 있어서 지금 호스트로 갈아끼운다
        if (url.startsWith('http')) return resolveImageUrl(url);
        const baseUrl = process.env.EXPO_PUBLIC_API_URL || '';
        let path = url.startsWith('/') ? url : `/images/checkins/${url}`;
        path = path.replace(/^\/uploads\//, '/images/');
        return `${baseUrl}${path}`;
    };

    const renderStatusBanner = () => {
        if (isRaceActive) return null;

        const bannerConfig: Record<string, { icon: any; message: string }> = {
            RECRUITING: { icon: 'megaphone-outline', message: '모집 기간이에요. 레이스 코스를 미리 확인해두세요.' },
            WAITING_TO_START: { icon: 'time-outline', message: '레이스 시작을 기다리는 중이에요. 준비하고 대기해주세요.' },
            COMPLETED: { icon: 'trophy-outline', message: '레이스가 끝났어요.' },
        };

        const cfg = bannerConfig[crewStatus] ?? bannerConfig['RECRUITING'];

        return (
            <View style={styles.statusBanner}>
                <Ionicons name={cfg.icon} size={16} color={V4.ink2} />
                <Text style={styles.statusBannerText}>{cfg.message}</Text>
            </View>
        );
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return (
                    <CrewDashboardTab
                        memberProgress={memberProgress}
                        myActions={myActions}
                        feeds={feeds}
                        members={members}
                        handleGoToCheckIn={handleGoToCheckIn}
                        onDesignClick={() => setDesignModalVisible(true)}
                        isRaceActive={isRaceActive}
                        getFullImageUrl={getFullImageUrl}
                        onToggleLike={handleToggleLike}
                        {...({
                            onToggleReaction: handleToggleReaction,
                            onOpenComments: handleOpenComments
                        } as any)}
                    />
                );
            case 'feed':
                return (
                    <CrewFeedTab
                        feeds={feeds}
                        getFullImageUrl={getFullImageUrl}
                        onToggleLike={handleToggleLike}
                        onToggleReaction={handleToggleReaction}
                        onOpenComments={handleOpenComments}
                    />
                );
            case 'member':
                return <CrewMemberTab members={members} crewId={props.crewId} feeds={feeds} leaderboard={leaderboard} getFullImageUrl={getFullImageUrl} />;
            case 'analysis':
                return <CrewAnalysisTab memberProgress={memberProgress} leaderboard={leaderboard} feeds={feeds} />;
            case 'notice':
                return <CrewNoticeTab crewId={props.crewId} isLeader={isLeader} />;
            case 'profile':
                return (
                    <CrewProfileTab
                        crewInfo={crewInfo}
                        myCheckIns={myCheckIns}
                        myFeeds={myFeeds}
                        myProfile={myProfile}
                        myActions={myActions}
                        crewId={props.crewId}
                        myGoalId={props.myGoalId}
                        todayAllDone={props.todayAllDone}
                        todayCompletedCount={props.todayCompletedCount}
                        todayTotalCount={props.todayTotalCount}
                        getFullImageUrl={getFullImageUrl}
                        onDesignClick={() => setDesignModalVisible(true)}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <>
            <Screen
                showBack
                showBell
                title={crewInfo.title}
                subtitle={crewInfo.description || undefined}
                aura
                right={
                    props.handleGoToSettings ? (
                        <Press onPress={props.handleGoToSettings} scale={0.88} style={styles.iconBtn} hitSlop={8}>
                            <Ionicons name="settings-outline" size={20} color={V4.ink} />
                        </Press>
                    ) : null
                }
            >
                <CrewHeader
                    crewId={props.crewId}
                    crewInfo={crewInfo}
                    memberCount={members.length}
                    actionCount={myActions.length}
                    handleGoToAiRedesign={() => setDesignModalVisible(true)}
                    handleGoToSettings={props.handleGoToSettings}
                    getFullImageUrl={getFullImageUrl}
                />

                {renderStatusBanner()}

                {/* 탭이 여섯 개라 한 줄 세그먼트에 넣으면 글자가 눌린다 — 가로로 흐르는 알약으로 */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.tabScroll}
                    contentContainerStyle={styles.tabRow}
                >
                    {tabs.map((tab) => {
                        const isActive = activeTab === tab.key;
                        return (
                            <Press
                                key={tab.key}
                                scale={0.92}
                                haptic="select"
                                onPress={() => handleTabChange(tab.key)}
                                style={[styles.tab, isActive && styles.tabOn]}
                            >
                                <Text style={[styles.tabText, isActive && styles.tabTextOn]}>{tab.label}</Text>
                            </Press>
                        );
                    })}
                </ScrollView>

                <Animated.View key={activeTab} entering={FadeIn.duration(220)}>
                    {renderTabContent()}
                </Animated.View>
            </Screen>

            <CourseDesignModal
                visible={designModalVisible}
                crewId={props.crewId}
                goalTitle={crewInfo.crewGoal || crewInfo.title}
                onClose={() => setDesignModalVisible(false)}
                onSuccess={() => { setDesignModalVisible(false); onDesignSuccess(); }}
            />
        </>
    );
}

const styles = StyleSheet.create({
    iconBtn: {
        width: 40, height: 40, borderRadius: R4.full,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderWidth: StyleSheet.hairlineWidth, borderColor: V4.line,
    },
    statusBanner: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: V4.surface, borderRadius: R4.md,
        paddingHorizontal: 16, paddingVertical: 12,
    },
    statusBannerText: { flex: 1, ...T.small, color: V4.ink2 },

    tabScroll: { marginHorizontal: -20, marginTop: 6 },
    tabRow: { paddingHorizontal: 20, gap: 8 },
    tab: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: R4.full, backgroundColor: V4.surface },
    tabOn: { backgroundColor: V4.ink },
    tabText: { ...T.small, color: V4.ink2 },
    tabTextOn: { fontFamily: 'Pretendard-SemiBold', color: V4.bg },
});
