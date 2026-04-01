import MainButtonNav from '@components/common/MainButtonNav';
import { router } from 'expo-router';
import React from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Platform,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import CheckInModal from '../checkin/CheckInModal';
import { GOAL_TYPE_INFO } from '../../../types/goal';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function MainForm(props: any) {
    const { dashboard, loading } = props;

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#E53935" />
                    <Text style={styles.loadingText}>트랙 점검 중...</Text>
                </View>
                <MainButtonNav currentTab="home" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>

            <CheckInModal
                visible={props.modalVisible}
                action={props.selectedAction}
                note={props.checkInNote}
                setNote={props.setCheckInNote}
                photo={props.checkInPhoto}
                loading={props.checkingIn}
                onPhotoPress={props.handlePhotoPress}
                onSubmit={props.handleCheckInSubmit}
                onClose={props.handleModalClose}
            />

            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={loading}
                        onRefresh={props.loadDashboard}
                    />
                }
            >

                <View style={styles.headerContainer}>
                    <Text style={styles.appNameText}>CheckInClub</Text>
                    <View style={styles.headerRight}>
                        <View style={styles.profileCircle}>
                            <Text style={styles.profileText}>
                                {dashboard?.username?.charAt(0) ?? 'R'}
                            </Text>
                        </View>
                        <Text style={styles.dateText}>{props.currentDate}</Text>
                    </View>
                </View>

                <View style={styles.welcomeSection}>
                    <Text style={styles.greetingTitle}>반가워요!</Text>
                    <Text style={styles.greetingName}>
                        {dashboard?.nickname ?? '레이서'}님!
                    </Text>
                    <Text style={styles.motivationTitle}>
                        오늘 하루도 열심히 달려봐요~
                    </Text>


                    <View style={styles.motivationCardContainer}>
                        <View style={styles.motivationTitleBox}>
                            <Text style={styles.motivationTitleBoxText}>
                                <Ionicons name="car-sport" size={16} color="#FFFFFF" /> 오늘의 레이스 현황
                            </Text>
                        </View>
                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>
                                    {dashboard?.currentStreak ?? 0}
                                </Text>
                                <Text style={styles.statLabel}>연속 완주</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>
                                    {dashboard?.totalDistance ?? 0}
                                </Text>
                                <Text style={styles.statLabel}>총 주행거리(km)</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>
                                    {dashboard?.energy ?? 100}
                                </Text>
                                <Text style={styles.statLabel}>연료</Text>
                            </View>
                        </View>


                        <View style={styles.todayProgress}>
                            <View style={styles.todayProgressHeader}>
                                <Text style={styles.todayProgressLabel}>오늘 진행률</Text>
                                <Text style={styles.todayProgressPct}>
                                    {props.completionPercent}%
                                </Text>
                            </View>
                            <View style={styles.gaugeBarBase}>
                                <View style={[
                                    styles.gaugeBarFill,
                                    { width: props.getGaugeWidth(props.completionPercent) }
                                ]} />
                            </View>
                            <Text style={styles.todayProgressSub}>
                                {dashboard?.todayCompletedCount ?? 0}/
                                {dashboard?.todayTotalCount ?? 0} 코스 완주
                            </Text>
                        </View>
                    </View>
                </View>


                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>진행 중인 목표</Text>
                    {dashboard?.activeGoals?.length > 0 ? (
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.horizontalScrollContent}
                        >
                            {dashboard.activeGoals.map((goal: any) => (
                                <View key={goal.goalId} style={styles.goalCard}>
                                    <View style={styles.raceNameView}>
                                        <Text style={styles.raceNameText}>
                                            <Ionicons name={(GOAL_TYPE_INFO[goal.goalType]?.icon as any) ?? 'flag'} size={10} color="#E53935" /> {GOAL_TYPE_INFO[goal.goalType]?.label ?? goal.goalType}
                                        </Text>
                                    </View>
                                    <Text style={styles.goalTitle} numberOfLines={2}>
                                        {goal.title}
                                    </Text>
                                    <Text style={styles.goalProgressPercentage}>
                                        {goal.completionRate}%
                                    </Text>
                                    <View style={styles.gaugeBarBase}>
                                        <View style={[
                                            styles.gaugeBarFill,
                                            { width: props.getGaugeWidth(goal.completionRate) }
                                        ]} />
                                    </View>
                                    <Text style={styles.goalDDay}>
                                        {goal.daysRemaining > 0
                                            ? `D-${goal.daysRemaining}`
                                            : '진행 중'}
                                    </Text>
                                    <Text style={styles.goalContinuous} numberOfLines={2}>
                                        {goal.progressMessage}
                                    </Text>
                                </View>
                            ))}
                        </ScrollView>
                    ) : (
                        <View style={styles.emptyCard}>
                            <Text style={styles.emptyText}>진행 중인 목표가 없어요</Text>
                            <Text style={styles.emptySubText}>
                                아래 버튼으로 첫 레이스를 시작해보세요!
                            </Text>
                        </View>
                    )}
                </View>


                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>오늘 할 액션 목록</Text>
                    {dashboard?.todayActions?.length > 0 ? (
                        dashboard.todayActions.map((action: any) => (


                            <TouchableOpacity
                                key={action.actionId}
                                activeOpacity={0.8}
                                onPress={() => router.push({
                                    pathname: '/action/ActionDetailScreen',
                                    params: { actionId: String(action.actionId) },
                                })}
                            >
                                <View style={styles.actionCard}>


                                    <View style={styles.actionHeader}>
                                        <View style={[
                                            styles.statusBox,
                                            action.isDoneToday && styles.statusBoxDone,
                                        ]}>
                                            <Text style={[
                                                styles.statusBoxText,
                                                action.isDoneToday && styles.statusBoxTextDone,
                                            ]}>
                                                {action.isDoneToday ? '완료' : '미완료'}
                                            </Text>
                                        </View>
                                        <Text style={styles.actionTitle} numberOfLines={1}>
                                            {action.actionTitle}
                                        </Text>

                                        <Text style={styles.detailArrow}>›</Text>
                                    </View>

                                    <Text style={styles.actionDetailText}>
                                        <Ionicons name="flag" size={12} color="#A0AAB5" /> {action.goalTitle}
                                    </Text>
                                    <Text style={styles.actionDetailText}>
                                        <Ionicons name="camera" size={12} color="#A0AAB5" /> {action.verificationGuide}
                                    </Text>

                                    {action.currentStreak > 0 && (
                                        <Text style={styles.streakText}>
                                            <Ionicons name="flame" size={12} color="#F59E0B" /> {action.currentStreak}일 연속 완주 중!
                                        </Text>
                                    )}


                                    {!action.isDoneToday && (
                                        <TouchableOpacity
                                            style={styles.actionButtonCheck}
                                            onPress={(e) => {
                                                e.stopPropagation?.();
                                                props.handleCheckInPress(action);
                                            }}
                                        >
                                            <Text style={styles.actionButtonText}>
                                                <Ionicons name="flag" size={14} color="#FFFFFF" /> 체크인 하기
                                            </Text>
                                        </TouchableOpacity>
                                    )}

                                    {action.isDoneToday && (
                                        <View style={styles.doneBox}>
                                            <Text style={styles.doneText}>
                                                <Ionicons name="checkmark-circle" size={14} color="#22C55E" /> 오늘 완주 완료!
                                            </Text>
                                        </View>
                                    )}

                                </View>
                            </TouchableOpacity>
                        ))
                    ) : (
                        <View style={styles.emptyCard}>
                            <Text style={styles.emptyText}>오늘 할 액션이 없어요</Text>
                            <Text style={styles.emptySubText}>
                                목표를 추가하면 액션이 생성됩니다
                            </Text>
                        </View>
                    )}
                </View>


                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>AI 코칭 카드</Text>
                    <View style={styles.aiCoachCard}>
                        <View style={styles.aiCoachHeader}>
                            <View style={styles.motivationIcon}>
                                <Ionicons name="hardware-chip" size={22} color="#E53935" />
                            </View>
                            <Text style={styles.aiCoachMessageText}>
                                {dashboard?.currentStreak > 0
                                    ? <><Ionicons name="flame" size={14} color="#F59E0B" /> {dashboard.currentStreak}일 연속 완주 중이에요! 오늘도 레이스를 완주해봐요!</>
                                    : <>오늘 첫 번째 레이스를 시작해보세요! 작은 한 걸음이 큰 변화를 만들어요 <Ionicons name="car-sport" size={14} color="#FFFFFF" /></>}
                            </Text>
                        </View>
                    </View>
                </View>


                <View style={styles.sectionContainer}>
                    <TouchableOpacity
                        style={styles.quickCheckInButton}
                        onPress={props.moveToCreateGoal}
                    >
                        <Text style={styles.quickCheckInButtonText}>
                            + 새 레이스 추가하기
                        </Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>

            <MainButtonNav currentTab="home" />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#11151C' },
    scrollContainer: { flexGrow: 1, paddingHorizontal: width * 0.05, paddingTop: 30, paddingBottom: 100 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { color: '#7A879E', marginTop: 12, fontSize: 14 },
    headerContainer: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
    appNameText: { color: '#FFFFFF', fontSize: 22, fontWeight: 'bold', letterSpacing: 0.5, textShadowColor: '#E53935', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 8 },
    headerRight: { flexDirection: 'row', alignItems: 'center' },
    profileCircle: { width: 36, height: 36, backgroundColor: '#7A879E', justifyContent: 'center', alignItems: 'center', borderRadius: 18, marginRight: 10 },
    profileText: { color: '#11151C', fontSize: 18, fontWeight: 'bold' },
    dateText: { color: '#A0AAB5', fontSize: 14 },
    welcomeSection: { width: '100%', marginBottom: 30 },
    greetingTitle: { color: '#FFFFFF', fontSize: 28, fontWeight: 'bold', letterSpacing: 0.5 },
    greetingName: { color: '#FFFFFF', fontSize: 28, fontWeight: 'bold', marginBottom: 10 },
    motivationTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
    motivationCardContainer: { width: '100%', backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 8, padding: 16, ...Platform.select({ ios: { shadowColor: '#E53935', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }, android: { elevation: 5 } }) },
    motivationTitleBox: { width: '100%', paddingVertical: 10, marginBottom: 16 },
    motivationTitleBoxText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
    statsRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', marginBottom: 20 },
    statItem: { alignItems: 'center' },
    statValue: { color: '#E53935', fontSize: 22, fontWeight: 'bold' },
    statLabel: { color: '#7A879E', fontSize: 11, marginTop: 4 },
    statDivider: { width: 1, height: 40, backgroundColor: '#2A3441' },
    todayProgress: { marginTop: 8 },
    todayProgressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    todayProgressLabel: { color: '#A0AAB5', fontSize: 13 },
    todayProgressPct: { color: '#E53935', fontWeight: 'bold' },
    todayProgressSub: { color: '#7A879E', fontSize: 11, marginTop: 6 },
    sectionContainer: { width: '100%', marginBottom: 30 },
    sectionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
    horizontalScrollContent: { paddingRight: width * 0.05 },
    goalCard: { width: 150, height: 210, backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 8, padding: 14, marginRight: 16, ...Platform.select({ ios: { shadowColor: '#E53935', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }, android: { elevation: 5 } }) },
    raceNameView: { width: '100%', marginBottom: 8 },
    raceNameText: { color: '#E53935', fontSize: 10, fontWeight: 'bold' },
    goalTitle: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold', marginBottom: 8, lineHeight: 16 },
    goalProgressPercentage: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold', textAlign: 'right', marginBottom: 5 },
    gaugeBarBase: { width: '100%', height: 6, backgroundColor: '#7A879E', borderRadius: 3, overflow: 'hidden', marginBottom: 10 },
    gaugeBarFill: { height: '100%', backgroundColor: '#E53935' },
    goalDDay: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold', marginBottom: 6 },
    goalContinuous: { color: '#7A879E', fontSize: 9, lineHeight: 13 },
    actionCard: { width: '100%', backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 8, padding: 16, marginBottom: 12, ...Platform.select({ ios: { shadowColor: '#E53935', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }, android: { elevation: 5 } }) },
    actionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 10 },
    statusBox: { paddingHorizontal: 10, paddingVertical: 4, backgroundColor: '#1A212D', borderColor: '#E53935', borderWidth: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 4 },
    statusBoxDone: { borderColor: '#22C55E' },
    statusBoxText: { color: '#E53935', fontSize: 11, fontWeight: 'bold' },
    statusBoxTextDone: { color: '#22C55E' },
    actionTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold', flex: 1 },
    actionDetailText: { color: '#A0AAB5', fontSize: 12, marginBottom: 6 },
    streakText: { color: '#F59E0B', fontSize: 12, fontWeight: 'bold', marginBottom: 12 },
    actionButtonCheck: { width: '100%', height: 44, backgroundColor: '#E53935', justifyContent: 'center', alignItems: 'center', borderRadius: 8, marginTop: 12, ...Platform.select({ ios: { shadowColor: '#E53935', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }, android: { elevation: 5 } }) },
    actionButtonDisabled: { backgroundColor: '#6B7280' },
    actionButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
    doneBox: { width: '100%', height: 44, backgroundColor: '#0F2419', borderColor: '#22C55E', borderWidth: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 8, marginTop: 12 },
    doneText: { color: '#22C55E', fontSize: 14, fontWeight: 'bold' },
    emptyCard: { backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 8, padding: 24, alignItems: 'center' },
    emptyText: { color: '#A0AAB5', fontSize: 14, marginBottom: 6 },
    emptySubText: { color: '#7A879E', fontSize: 12 },
    motivationIcon: { width: 44, height: 44, backgroundColor: '#2A3441', justifyContent: 'center', alignItems: 'center', borderRadius: 22, marginRight: 16 },
    motivationIconText: { fontSize: 22 },
    aiCoachCard: { width: '100%', backgroundColor: '#1A212D', borderColor: '#2A3441', borderWidth: 1, borderRadius: 8, padding: 16, ...Platform.select({ ios: { shadowColor: '#E53935', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }, android: { elevation: 5 } }) },
    aiCoachHeader: { flexDirection: 'row', alignItems: 'center' },
    aiCoachMessageText: { flex: 1, color: '#FFFFFF', fontSize: 14, lineHeight: 22 },
    quickCheckInButton: { width: '100%', height: 55, backgroundColor: '#E53935', justifyContent: 'center', alignItems: 'center', borderRadius: 8, ...Platform.select({ ios: { shadowColor: '#E53935', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }, android: { elevation: 5 } }) },
    quickCheckInButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
    detailArrow: { color: '#7A879E', fontSize: 20, marginLeft: 4 },
});

