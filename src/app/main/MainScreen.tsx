import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
    Platform
} from 'react-native';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

const userName = "단추";
const motivationMessage = {
    title: "오늘의 동기부여 메시지",
    message: "오늘 하루도 화이팅!!\n작은 행동이 모여 큰 변화를 만들어 낼 수 있습니다. 시작해보세요!",
    icon: "P"
};
const goalsInProgress = [
    { raceTeam: "경주단 이름", title: "운동 30일 달성", progress: 75, dDay: -7, continuousCheckIn: 6 },
    { raceTeam: "경주단 이름", title: "진행 목표", progress: 75, dDay: -15 },
    { raceTeam: "경주단 이름", title: "자격증 달성", progress: 75, dDay: -20 },
];
const toActions = [
    { status: "미완료", title: "헬스장 가기", progress: 60, targetDetail: "목표: 주 6일 운동", remainingDays: 7 },
];
const recentActivities = [
    { type: "내 체크인", activity: "\"필라테스 30분\" 행동이 체크인 되었습니다.", time: "1분 전" },
    { type: "경주단 멤버 활동", activity: "\"ooo\" 경주단 멤버 00님이 방금 \"~하기\" 체크인 했어요.", time: "1분 전" },
];
const aiCoachMessage = "오늘은 날씨가 좋네요, 야외 운동을 추천합니다. 야외 운동에 관한 목표를 세워보는 건 어떤가요? 좋은 취미 생활이 될거에요! 더불어 몸도 건강해질 거구요!";

export default function MainScreen() {
    const [currentDate, setCurrentDate] = useState('');

    useEffect(() => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        setCurrentDate(`${year}.${month}.${day}.`);
    }, []);

    const getGaugeWidth = (percentage: number) => {
        return `${percentage}%` as any;
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>

                <View style={styles.headerContainer}>
                    <Text style={styles.appNameText}>CheckInClub</Text>
                    <View style={styles.headerRight}>
                        <View style={styles.profileCircle}><Text style={styles.profileText}>P</Text></View>
                        <Text style={styles.dateText}>{currentDate}</Text>
                    </View>
                </View>

                <View style={styles.welcomeSection}>
                    <Text style={styles.greetingTitle}>반가워요!</Text>
                    <Text style={styles.greetingName}>{userName}님!</Text>
                    <Text style={styles.motivationTitle}>오늘 하루도 열심히 달려봐요~</Text>

                    <View style={styles.motivationCardContainer}>
                        <View style={styles.motivationTitleBox}>
                            <Text style={styles.motivationTitleBoxText}>{motivationMessage.title}</Text>
                        </View>
                        <View style={styles.motivationContent}>
                            <View style={styles.motivationIcon}><Text style={styles.motivationIconText}>{motivationMessage.icon}</Text></View>
                            <Text style={styles.motivationMessageText}>{motivationMessage.message}</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>진행 중인 목표</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScrollContent}>
                        {goalsInProgress.map((goal, index) => (
                            <View key={index} style={styles.goalCard}>
                                <View style={styles.raceNameView}><Text style={styles.raceNameText}>{goal.raceTeam}</Text></View>
                                <Text style={styles.goalTitle}>{goal.title}</Text>
                                <Text style={styles.goalProgressPercentage}>{goal.progress}%</Text>
                                <View style={styles.gaugeBarBase}>
                                    <View style={[styles.gaugeBarFill, { width: getGaugeWidth(goal.progress) }]} />
                                </View>
                                <Text style={styles.goalDDay}>D{goal.dDay}</Text>
                                {goal.continuousCheckIn && <Text style={styles.goalContinuous}>&lt; {goal.continuousCheckIn}일 연속 체크인 &gt;</Text>}
                            </View>
                        ))}
                    </ScrollView>
                </View>

                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>오늘 할 액션 목록</Text>
                    {toActions.map((action, index) => (
                        <View key={index} style={styles.actionCard}>
                            <View style={styles.actionHeader}>
                                <View style={styles.statusBox}>
                                    <Text style={styles.statusBoxText}>{action.status}</Text>
                                </View>
                                <Text style={styles.actionTitle}>{action.title}</Text>
                                <Text style={styles.toggleMoreText}>더보기 (토글)</Text>
                            </View>

                            <Text style={styles.actionProgressText}>진행률 {action.progress}%</Text>
                            <View style={styles.gaugeBarBaseLarge}>
                                <View style={[styles.gaugeBarFill, { width: getGaugeWidth(action.progress) }]} />
                            </View>

                            <View style={styles.actionDetails}>
                                <Text style={styles.actionDetailText}>{action.targetDetail}</Text>
                                <Text style={styles.actionDetailText}>남은 기간: {action.remainingDays}일</Text>
                            </View>

                            <View style={styles.actionButtonsContainer}>
                                <TouchableOpacity style={styles.actionButtonCheck}><Text style={styles.actionButtonText}>체크인 하기</Text></TouchableOpacity>
                                <TouchableOpacity style={styles.actionButtonGo}><Text style={styles.actionButtonText}>경주단으로 이동</Text></TouchableOpacity>
                            </View>
                        </View>
                    ))}
                </View>

                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>최근 체크인 활동</Text>
                    <View style={styles.activitiesCard}>
                        {recentActivities.map((activity, index) => (
                            <View key={index} style={styles.activityItem}>
                                <Text style={styles.activityTypeText}>{activity.type}</Text>
                                <Text style={styles.activityActivityText}>{activity.activity} {activity.time}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>AI 코칭 카드</Text>
                    <View style={styles.aiCoachCard}>
                        <View style={styles.aiCoachHeader}>
                            <View style={styles.motivationIcon}><Text style={styles.motivationIconText}>P</Text></View>
                            <Text style={styles.aiCoachMessageText}>{aiCoachMessage}</Text>
                        </View>
                        <TouchableOpacity style={styles.aiButtonChat}><Text style={styles.aiButtonText}>AI와 대화하기 →</Text></TouchableOpacity>
                    </View>
                </View>

                <View style={styles.sectionContainer}>
                    <TouchableOpacity style={styles.quickCheckInButton}>
                        <Text style={styles.quickCheckInButtonText}>빠른 체크인 (목표 추가하기)</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.sectionContainer}>
                    <View style={styles.oopsFooterCard}>
                        <Text style={styles.oopsFooterText}>또는 <Text style={styles.footerUserName}>{userName}</Text>님, 어제 목표 체크인을 하지 않았습니다.
                            {"\n"}오늘 10분 운동부터 시작할까요?</Text>
                    </View>
                </View>

            </ScrollView>

            {/* 하단 탭 (프로필바) */}
            <View style={styles.bottomNavContainer}>
                <TouchableOpacity style={styles.navTab} onPress={() => router.replace('/main/MainScreen')}>
                    <Text style={[styles.navTabText, styles.navTabActive]}>홈</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navTab} onPress={() => router.replace('/Crew/FindCrewScreen')}>
                    <Text style={styles.navTabText}>경주단</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navTab}>
                    <Text style={styles.navTabText}>AI 코치</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.navTab}>
                    <Text style={styles.navTabText}>프로필</Text>
                </TouchableOpacity>
            </View>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#11151C',
    },
    scrollContainer: {
        flexGrow: 1,
        paddingHorizontal: width * 0.05,
        paddingVertical: 30,
    },
    headerContainer: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },
    appNameText: {
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: 'bold',
        letterSpacing: 0.5,
        textShadowColor: '#E53935',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 8,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    profileCircle: {
        width: 36,
        height: 36,
        backgroundColor: '#7A879E',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 18,
        marginRight: 10,
    },
    profileText: {
        color: '#11151C',
        fontSize: 18,
        fontWeight: 'bold',
    },
    dateText: {
        color: '#A0AAB5',
        fontSize: 14,
    },
    welcomeSection: {
        width: '100%',
        marginBottom: 30,
    },
    greetingTitle: {
        color: '#FFFFFF',
        fontSize: 28,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    greetingName: {
        color: '#FFFFFF',
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    motivationTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    motivationCardContainer: {
        width: '100%',
        backgroundColor: '#1A212D',
        borderColor: '#2A3441',
        borderWidth: 1,
        borderRadius: 8,
        padding: 16,
        ...Platform.select({
            ios: {
                shadowColor: '#E53935',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 10,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    motivationTitleBox: {
        width: '100%',
        backgroundColor: '#1A212D',
        paddingVertical: 10,
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    motivationTitleBoxText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    motivationContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    motivationIcon: {
        width: 44,
        height: 44,
        backgroundColor: '#7A879E',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 22,
        marginRight: 16,
    },
    motivationIconText: {
        color: '#11151C',
        fontSize: 22,
        fontWeight: 'bold',
    },
    motivationMessageText: {
        flex: 1,
        color: '#FFFFFF',
        fontSize: 14,
        lineHeight: 20,
    },
    sectionContainer: {
        width: '100%',
        marginBottom: 30,
    },
    sectionTitle: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    horizontalScrollContent: {
        paddingRight: width * 0.05,
    },
    goalCard: {
        width: 140,
        height: 200,
        backgroundColor: '#1A212D',
        borderColor: '#2A3441',
        borderWidth: 1,
        borderRadius: 8,
        padding: 16,
        marginRight: 16,
        ...Platform.select({
            ios: {
                shadowColor: '#E53935',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 10,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    raceNameView: {
        width: '100%',
        height: 22,
        backgroundColor: '#1A212D',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    raceNameText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    goalTitle: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    goalProgressPercentage: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
        textAlign: 'right',
        marginBottom: 5,
    },
    gaugeBarBase: {
        width: '100%',
        height: 6,
        backgroundColor: '#7A879E',
        borderRadius: 3,
        overflow: 'hidden',
        marginBottom: 16,
    },
    gaugeBarFill: {
        height: '100%',
        backgroundColor: '#E53935',
        ...Platform.select({
            ios: {
                shadowColor: '#E53935',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 10,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    goalDDay: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    goalContinuous: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    actionCard: {
        width: '100%',
        backgroundColor: '#1A212D',
        borderColor: '#2A3441',
        borderWidth: 1,
        borderRadius: 8,
        padding: 16,
        ...Platform.select({
            ios: {
                shadowColor: '#E53935',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 10,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    actionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    statusBox: {
        width: 60,
        height: 26,
        backgroundColor: '#1A212D',
        borderColor: '#2A3441',
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 4,
        ...Platform.select({
            ios: {
                shadowColor: '#E53935',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 10,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    statusBoxText: {
        color: '#E53935',
        fontSize: 12,
        fontWeight: 'bold',
        textShadowColor: '#E53935',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 8,
    },
    actionTitle: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    toggleMoreText: {
        color: '#FFFFFF',
        fontSize: 12,
    },
    actionProgressText: {
        color: '#FFFFFF',
        fontSize: 12,
        textAlign: 'right',
        marginBottom: 5,
    },
    gaugeBarBaseLarge: {
        width: '100%',
        height: 10,
        backgroundColor: '#7A879E',
        borderRadius: 5,
        overflow: 'hidden',
        marginBottom: 20,
    },
    actionDetails: {
        marginBottom: 20,
    },
    actionDetailText: {
        color: '#FFFFFF',
        fontSize: 12,
        marginBottom: 5,
    },
    actionButtonsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    actionButtonCheck: {
        width: '48%',
        height: 44,
        backgroundColor: '#E53935',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        ...Platform.select({
            ios: {
                shadowColor: '#E53935',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 10,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    actionButtonGo: {
        width: '48%',
        height: 44,
        backgroundColor: '#1A212D',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
    },
    actionButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    activitiesCard: {
        width: '100%',
        backgroundColor: '#1A212D',
        borderColor: '#2A3441',
        borderWidth: 1,
        borderRadius: 8,
        padding: 16,
        ...Platform.select({
            ios: {
                shadowColor: '#E53935',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 10,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    activityItem: {
        marginBottom: 10,
    },
    activityTypeText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    activityActivityText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    aiCoachCard: {
        width: '100%',
        backgroundColor: '#1A212D',
        borderColor: '#2A3441',
        borderWidth: 1,
        borderRadius: 8,
        padding: 16,
        ...Platform.select({
            ios: {
                shadowColor: '#E53935',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 10,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    aiCoachHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    aiCoachMessageText: {
        flex: 1,
        color: '#FFFFFF',
        fontSize: 14,
        lineHeight: 20,
    },
    aiButtonChat: {
        width: '100%',
        height: 44,
        backgroundColor: '#7A879E',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
    },
    aiButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
        textShadowColor: '#E53935',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 8,
    },
    quickCheckInButton: {
        width: '100%',
        height: 55,
        backgroundColor: '#E53935',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        ...Platform.select({
            ios: {
                shadowColor: '#E53935',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 10,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    quickCheckInButtonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    oopsFooterCard: {
        width: '100%',
        backgroundColor: '#1A212D',
        borderColor: '#2A3441',
        borderWidth: 1,
        borderRadius: 8,
        padding: 16,
        marginBottom: 100,
        ...Platform.select({
            ios: {
                shadowColor: '#E53935',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.8,
                shadowRadius: 10,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    oopsFooterText: {
        color: '#FFFFFF',
        fontSize: 14,
        lineHeight: 20,
    },
    footerUserName: {
        textShadowColor: '#E53935',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 8,
    },
    bottomNavContainer: {
        width: '100%',
        height: 80,
        backgroundColor: '#1A212D',
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        position: 'absolute',
        bottom: 0,
        paddingBottom: 15,
    },
    navTab: {
        alignItems: 'center',
    },
    navTabText: {
        color: '#A0AAB5',
        fontSize: 12,
        fontWeight: 'bold',
    },
    navTabActive: {
        color: '#FFFFFF',
        textShadowColor: '#E53935',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 8,
    },
});
