import React from 'react';
import {
    ScrollView,
    StyleSheet,
    SafeAreaView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { TabType } from '@/types/crew';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing } from '@/constants/theme';

import CrewHeader from './CrewHeader';
import CrewDashboardTab from './CrewDashboardTab';
import CrewFeedTab from './CrewFeedTab';
import CrewMemberTab from './CrewMemberTab';
import CrewAnalysisTab from './CrewAnalysisTab';
import CrewProfileTab from './CrewProfileTab';

interface MyCrewViewProps {
    crewId: number;
    activeTab: TabType;
    setActiveTab: (tab: TabType) => void;

    crewInfo: any;
    memberProgress: any[];
    myActions: any[];
    members: any[];
    feeds: any[];
    myCheckIns: any[];

    handleGoToSettings: () => void;
    handleGoToCheckIn?: (actionId: number) => void;
    handleGoToNewAction?: () => void;
}

export default function MyCrewView(props: MyCrewViewProps) {
    const {
        activeTab,
        setActiveTab,
        crewInfo,
        memberProgress,
        myActions,
        members,
        feeds,
        myCheckIns,
        handleGoToSettings,
        handleGoToCheckIn,
        handleGoToNewAction,
    } = props;

    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const tabs: { key: TabType; label: string }[] = [
        { key: 'dashboard', label: '대시보드' },
        { key: 'feed', label: '피드' },
        { key: 'member', label: '멤버' },
        { key: 'analysis', label: '분석' },
        { key: 'profile', label: '프로필' },
    ];

    const getFullImageUrl = (url?: string) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        const baseUrl = process.env.EXPO_PUBLIC_API_URL || '';
        let path = url.startsWith('/') ? url : `/images/checkins/${url}`;
        path = path.replace(/^\/uploads\//, '/images/');
        return `${baseUrl}${path}`;
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'dashboard':
                return (
                    <CrewDashboardTab
                        memberProgress={memberProgress}
                        myActions={myActions}
                        handleGoToCheckIn={handleGoToCheckIn}
                    />
                );
            case 'feed':
                return <CrewFeedTab feeds={feeds} />;
            case 'member':
                return <CrewMemberTab members={members} getFullImageUrl={getFullImageUrl} />;
            case 'analysis':
                return <CrewAnalysisTab />;
            case 'profile':
                return <CrewProfileTab crewInfo={crewInfo} myCheckIns={myCheckIns} />;
            default:
                return null;
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: C.bg200 }]}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
                <CrewHeader
                    crewInfo={crewInfo}
                    memberCount={members.length}
                    actionCount={myActions.length}
                    handleGoToSettings={handleGoToSettings}
                    handleGoToNewAction={handleGoToNewAction}
                    getFullImageUrl={getFullImageUrl}
                />

                <View style={styles.bodyArea}>
                    <View style={[styles.tabBar, { backgroundColor: C.bg300, borderColor: C.border100 }]}>
                        {tabs.map((tab) => {
                            const isActive = activeTab === tab.key;

                            return (
                                <TouchableOpacity
                                    key={tab.key}
                                    style={[
                                        styles.tabPill,
                                        {
                                            backgroundColor: isActive ? C.primary : 'transparent',
                                        },
                                    ]}
                                    onPress={() => setActiveTab(tab.key)}
                                >
                                    <Text
                                        style={[
                                            styles.tabPillText,
                                            { color: isActive ? '#fff' : C.text400 },
                                        ]}
                                    >
                                        {tab.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    <View style={{ marginTop: Spacing.lg }}>
                        {renderTabContent()}
                    </View>
                </View>
            </ScrollView>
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
    tabBar: {
        flexDirection: 'row',
        borderRadius: 999,
        borderWidth: 1,
        padding: 4,
    },
    tabPill: {
        flex: 1,
        borderRadius: 999,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabPillText: {
        fontSize: 12,
        fontWeight: '700',
    },
});