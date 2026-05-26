import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { TabType } from '@/types/crew';
import { useTheme } from '@/context/ThemeContext';
import { Radius, Spacing } from '@/constants/theme';
import type { ProfileResponse } from '@/types/profile';

import CrewHeader from './CrewHeader';
import CrewDashboardTab from './CrewDashboardTab';
import CrewFeedTab from './CrewFeedTab';
import CrewMemberTab from './CrewMemberTab';
import CrewAnalysisTab from './CrewAnalysisTab';
import CrewProfileTab from './CrewProfileTab';
import CrewNoticeTab from './CrewNoticeTab';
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
    const { theme } = useTheme();
    const C = theme.colors;
    const insets = useSafeAreaInsets();

    const handleTabChange = (tab: TabType) => {
        setActiveTab(tab);
    };

    const tabs: { key: TabType; label: string }[] = [
        { key: 'dashboard', label: '대시보드' },
        { key: 'feed',      label: '피드' },
        { key: 'member',    label: '멤버' },
        { key: 'analysis',  label: '분석' },
        { key: 'notice',    label: '공지' },
        { key: 'profile',   label: '프로필' },
    ];

    const getFullImageUrl = (url?: string) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        const baseUrl = process.env.EXPO_PUBLIC_API_URL || '';
        let path = url.startsWith('/') ? url : `/images/checkins/${url}`;
        path = path.replace(/^\/uploads\//, '/images/');
        return `${baseUrl}${path}`;
    };

    const renderStatusBanner = () => {
        if (isRaceActive) return null;

        const bannerConfig: Record<string, { icon: any; color: string; bg: string; message: string }> = {
            RECRUITING: {
                icon: 'megaphone-outline',
                color: '#4FC3F7',
                bg: '#0D2130',
                message: '모집 기간 중입니다. 레이스 코스를 미리 확인해두세요!',
            },
            WAITING_TO_START: {
                icon: 'time-outline',
                color: '#D4A017',
                bg: '#1E1800',
                message: '레이스 시작을 기다리는 중입니다. 준비하고 대기해주세요!',
            },
            COMPLETED: {
                icon: 'trophy-outline',
                color: '#9E9E9E',
                bg: '#1A1A1A',
                message: '레이스가 종료되었습니다.',
            },
        };

        const cfg = bannerConfig[crewStatus] ?? bannerConfig['RECRUITING'];

        return (
            <View style={[styles.statusBanner, { backgroundColor: cfg.bg, borderColor: cfg.color + '50' }]}>
                <Ionicons name={cfg.icon} size={16} color={cfg.color} />
                <Text style={[styles.statusBannerText, { color: cfg.color }]}>
                    {cfg.message}
                </Text>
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
                        // 🛠️ [타입 에러 완전 해결] CrewDashboardTab의 기존 interface 규격을
                        // 깨지 않으면서 안전하게 DB 연동 함수를 주입하기 위해 as any 처리를 해줍니다!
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
                return <CrewMemberTab members={members} crewId={props.crewId} feeds={feeds} getFullImageUrl={getFullImageUrl} />;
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
                        getFullImageUrl={getFullImageUrl}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: C.bg200 }]} edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
                <CrewHeader
                    crewId={props.crewId}
                    crewInfo={crewInfo}
                    memberCount={members.length}
                    actionCount={myActions.length}
                    handleGoToAiRedesign={handleGoToAiRedesign}
                    getFullImageUrl={getFullImageUrl}
                />

                <View style={styles.bodyArea}>
                    {renderStatusBanner()}

                    <View style={[styles.tabBar, { borderBottomColor: C.border100 }]}>
                        {tabs.map((tab) => {
                            const isActive = activeTab === tab.key;
                            return (
                                <TouchableOpacity
                                    key={tab.key}
                                    style={styles.tabItem}
                                    onPress={() => handleTabChange(tab.key)}
                                    activeOpacity={0.75}
                                >
                                    <Text style={[styles.tabItemText, { color: isActive ? C.text100 : C.text400 }, isActive && { fontWeight: '700' }]}>
                                        {tab.label}
                                    </Text>
                                    {isActive && (
                                        <View style={[styles.tabDot, { backgroundColor: C.primary }]} />
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    <Animated.View
                        key={activeTab}
                        entering={FadeInDown.duration(220).springify()}
                        exiting={FadeOutUp.duration(160)}
                        style={{ marginTop: Spacing.lg }}
                    >
                        {renderTabContent()}
                    </Animated.View>
                </View>
            </ScrollView>

            <View style={[styles.stickyBar, { backgroundColor: C.bg100, borderColor: C.border100, paddingBottom: insets.bottom || Spacing.lg }]}>
                <Text style={[styles.stickyBarLabel, { color: C.text400 }]}>연속</Text>
                <Text style={[styles.stickyBarValue, { color: C.primary }]}>{crewInfo.consecutiveDays}일</Text>
                <Text style={[styles.stickyBarLabel, { color: C.text400, marginLeft: Spacing.md }]}>멤버</Text>
                <Text style={[styles.stickyBarValue, { color: C.text200 }]}>{members.length}명</Text>
            </View>

            <CourseDesignModal
                visible={designModalVisible}
                crewId={props.crewId}
                goalTitle={crewInfo.title}
                onClose={() => setDesignModalVisible(false)}
                onSuccess={() => { setDesignModalVisible(false); onDesignSuccess(); }}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    bodyArea: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.lg,
    },
    statusBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        borderWidth: 1,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        marginBottom: Spacing.lg,
    },
    statusBannerText: {
        fontSize: 13,
        fontWeight: '600',
        flex: 1,
        lineHeight: 18,
        fontFamily: '이서윤체',
    },
    tabBar: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        marginBottom: Spacing.sm,
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: Spacing.md,
        position: 'relative',
    },
    tabItemText: {
        fontSize: 13,
        fontWeight: '500',
        fontFamily: '이서윤체',
    },
    tabDot: {
        position: 'absolute',
        bottom: 0,
        left: '20%',
        right: '20%',
        height: 2,
        borderRadius: 1,
    },
    stickyBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.lg,
        borderTopWidth: 1,
    },
    stickyBarLabel: {
        fontSize: 12,
        fontWeight: '500',
        marginRight: 4,
        fontFamily: '이서윤체',
    },
    stickyBarValue: {
        fontSize: 16,
        fontWeight: '700',
        fontFamily: 'SB어그로M',
    },
});
