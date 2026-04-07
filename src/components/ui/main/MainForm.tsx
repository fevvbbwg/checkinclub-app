import { router } from 'expo-router';
import React from 'react';
import {
    ActivityIndicator, RefreshControl, SafeAreaView,
    ScrollView, StyleSheet, Text,
    TouchableOpacity, View, Dimensions,
} from 'react-native';
import CheckInModal from '../checkin/CheckInModal';
import { GOAL_TYPE_INFO } from '../../../types/goal';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius, RacingTheme } from '@/constants/theme';

const { width } = Dimensions.get('window');

export default function MainForm(props: any) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const { dashboard, loading } = props;

    if (loading) {
        return (
            <SafeAreaView style={S.screen}>
                <View style={S.loadingBox}>
                    <ActivityIndicator size="large" color={C.primary} />
                    <Text style={S.loadingText}>트랙 점검 중...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={S.screen}>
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
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={loading}
                        onRefresh={props.loadDashboard}
                        tintColor={C.primary}
                    />
                }
            >
                <View style={[S.rowBetween, styles.header]}>
                    <Text style={[styles.appName, { color: C.text100 }]}>
                        <Text style={{ color: C.primary }}>CHECK-IN</Text> CLUB
                    </Text>
                    <View style={S.rowCenter}>
                        <View style={[styles.profileCircle, { backgroundColor: C.primary }]}>
                            <Text style={[styles.profileText, { color: C.text100 }]}>
                                {dashboard?.username?.charAt(0)?.toUpperCase() ?? 'R'}
                            </Text>
                        </View>
                        <Text style={[S.caption, { color: C.text400, marginLeft: Spacing.sm }]}>
                            {props.currentDate}
                        </Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={[S.h2, { letterSpacing: 0.5 }]}>
                        반가워요,{'\n'}
                        <Text style={S.textRed}>
                            {dashboard?.nickname ?? '레이서'}
                        </Text>님!
                    </Text>
                    <Text style={[S.bodyS, { color: C.text400, marginTop: Spacing.sm, marginBottom: Spacing.xl }]}>
                        오늘 하루도 열심히 달려봐요 🏁
                    </Text>

                    <View style={[S.cardRed, theme.shadows.red]}>
                        <View style={[S.rowCenter, { marginBottom: Spacing.lg }]}>
                            <Ionicons name="car-sport" size={16} color={C.primary} />
                            <Text style={[S.h5, { marginLeft: Spacing.sm }]}>오늘의 레이스 현황</Text>
                        </View>

                        <View style={[S.rowBetween, { marginBottom: Spacing.xl }]}>
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, { color: C.primary }]}>
                                    {dashboard?.currentStreak ?? 0}
                                </Text>
                                <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>연속 완주</Text>
                            </View>
                            <View style={[S.dividerV, { height: 40 }]} />
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, { color: C.primary }]}>
                                    {dashboard?.totalDistance ?? 0}
                                </Text>
                                <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>주행거리(km)</Text>
                            </View>
                            <View style={[S.dividerV, { height: 40 }]} />
                            <View style={styles.statItem}>
                                <Text style={[
                                    styles.statValue,
                                    { color: RacingTheme.energyColor(dashboard?.energy ?? 100) }
                                ]}>
                                    {dashboard?.energy ?? 100}
                                </Text>
                                <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs }]}>연료</Text>
                            </View>
                        </View>

                        <View style={[S.rowBetween, { marginBottom: Spacing.sm }]}>
                            <Text style={[S.caption, { color: C.text300 }]}>오늘 진행률</Text>
                            <Text style={[S.caption, { color: C.primary, fontWeight: '700' }]}>
                                {props.completionPercent}%
                            </Text>
                        </View>
                        <View style={S.gaugeTrack}>
                            <View style={[S.gaugeFill, { width: props.getGaugeWidth(props.completionPercent) }]} />
                        </View>
                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.sm }]}>
                            {dashboard?.todayCompletedCount ?? 0} / {dashboard?.todayTotalCount ?? 0} 코스 완주
                        </Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={[S.sectionTitle]}>진행 중인 목표</Text>
                    {dashboard?.activeGoals?.length > 0 ? (
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingRight: Spacing.xl }}
                        >
                            {dashboard.activeGoals.map((goal: any) => {
                                const typeInfo = GOAL_TYPE_INFO[goal.goalType];
                                const typeColor = RacingTheme.goalTypeColors[goal.goalType as keyof typeof RacingTheme.goalTypeColors];
                                return (
                                    <View key={goal.goalId} style={[
                                        styles.goalCard,
                                        { backgroundColor: C.bg300, borderColor: C.border100 },
                                        theme.shadows.card,
                                    ]}>
                                        <View style={[styles.goalTypeBadge, { backgroundColor: typeColor?.bg }]}>
                                            <Text style={[S.caption, { color: typeColor?.color, fontWeight: '600' }]}>
                                                {typeInfo?.label ?? goal.goalType}
                                            </Text>
                                        </View>
                                        <Text style={[S.h5, { marginBottom: Spacing.sm, lineHeight: 20 }]} numberOfLines={2}>
                                            {goal.title}
                                        </Text>
                                        <Text style={[S.caption, { color: C.primary, fontWeight: '700', textAlign: 'right', marginBottom: Spacing.xs }]}>
                                            {goal.completionRate}%
                                        </Text>
                                        <View style={S.gaugeTrack}>
                                            <View style={[S.gaugeFill, { width: props.getGaugeWidth(goal.completionRate) }]} />
                                        </View>
                                        <Text style={[S.caption, { color: C.text100, fontWeight: '700', marginTop: Spacing.sm }]}>
                                            {goal.daysRemaining > 0 ? `D-${goal.daysRemaining}` : '진행 중'}
                                        </Text>
                                        <Text style={[S.caption, { color: C.text400, marginTop: Spacing.xs, lineHeight: 16 }]} numberOfLines={2}>
                                            {goal.progressMessage}
                                        </Text>
                                    </View>
                                );
                            })}
                        </ScrollView>
                    ) : (
                        <View style={S.emptyBox}>
                            <Ionicons name="flag-outline" size={32} color={C.text400} />
                            <Text style={[S.emptyText, { marginTop: Spacing.md }]}>진행 중인 목표가 없어요</Text>
                            <Text style={S.emptySubText}>아래 버튼으로 첫 레이스를 시작해보세요!</Text>
                        </View>
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={S.sectionTitle}>오늘 할 액션</Text>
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
                                <View style={[
                                    styles.actionCard,
                                    { backgroundColor: C.bg300, borderColor: C.border100 },
                                    theme.shadows.card,
                                ]}>
                                    <View style={[S.rowBetween, { marginBottom: Spacing.md }]}>
                                        <View style={[
                                            styles.statusBadge,
                                            {
                                                borderColor: action.isDoneToday ? C.success : C.primary,
                                                backgroundColor: action.isDoneToday ? C.successBg : C.primaryGlow,
                                            }
                                        ]}>
                                            <Text style={[S.caption, {
                                                color: action.isDoneToday ? C.success : C.primary,
                                                fontWeight: '700',
                                            }]}>
                                                {action.isDoneToday ? '완료' : '미완료'}
                                            </Text>
                                        </View>
                                        <Text style={[S.h5, { flex: 1, marginHorizontal: Spacing.sm }]} numberOfLines={1}>
                                            {action.actionTitle}
                                        </Text>
                                        <Ionicons name="chevron-forward" size={16} color={C.text400} />
                                    </View>

                                    <View style={[S.rowCenter, { marginBottom: Spacing.xs }]}>
                                        <Ionicons name="flag-outline" size={12} color={C.text400} />
                                        <Text style={[S.caption, { color: C.text300, marginLeft: Spacing.xs }]}>
                                            {action.goalTitle}
                                        </Text>
                                    </View>
                                    <View style={[S.rowCenter, { marginBottom: Spacing.sm }]}>
                                        <Ionicons name="camera-outline" size={12} color={C.text400} />
                                        <Text style={[S.caption, { color: C.text300, marginLeft: Spacing.xs }]}>
                                            {action.verificationGuide}
                                        </Text>
                                    </View>

                                    {action.currentStreak > 0 && (
                                        <View style={[S.rowCenter, { marginBottom: Spacing.sm }]}>
                                            <Ionicons name="flame" size={13} color={C.warning} />
                                            <Text style={[S.caption, { color: C.warning, fontWeight: '700', marginLeft: Spacing.xs }]}>
                                                {action.currentStreak}일 연속 완주 중!
                                            </Text>
                                        </View>
                                    )}

                                    {!action.isDoneToday ? (
                                        <TouchableOpacity
                                            style={[S.btnPrimary, { height: 44, marginTop: Spacing.sm }, theme.shadows.red]}
                                            onPress={(e) => {
                                                e.stopPropagation?.();
                                                props.handleCheckInPress(action);
                                            }}
                                        >
                                            <View style={S.rowCenter}>
                                                <Ionicons name="checkmark-circle-outline" size={16} color="#fff" />
                                                <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>체크인 하기</Text>
                                            </View>
                                        </TouchableOpacity>
                                    ) : (
                                        <View style={[styles.doneBox, { backgroundColor: C.successBg, borderColor: C.successBorder }]}>
                                            <Ionicons name="checkmark-circle" size={16} color={C.success} />
                                            <Text style={[S.caption, { color: C.success, fontWeight: '700', marginLeft: Spacing.sm }]}>
                                                오늘 완주 완료!
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            </TouchableOpacity>
                        ))
                    ) : (
                        <View style={S.emptyBox}>
                            <Ionicons name="checkmark-circle-outline" size={32} color={C.text400} />
                            <Text style={[S.emptyText, { marginTop: Spacing.md }]}>오늘 할 액션이 없어요</Text>
                            <Text style={S.emptySubText}>목표를 추가하면 액션이 생성됩니다</Text>
                        </View>
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={S.sectionTitle}>AI 코칭</Text>
                    <View style={[S.card, theme.shadows.card]}>
                        <View style={S.rowCenter}>
                            <View style={[styles.aiIconBox, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}>
                                <Ionicons name="hardware-chip-outline" size={22} color={C.primary} />
                            </View>
                            <Text style={[S.bodyS, { flex: 1, marginLeft: Spacing.md, lineHeight: 22 }]}>
                                {dashboard?.currentStreak > 0
                                    ? `🔥 ${dashboard.currentStreak}일 연속 완주 중이에요! 오늘도 레이스를 완주해봐요!`
                                    : '오늘 첫 번째 레이스를 시작해보세요! 작은 한 걸음이 큰 변화를 만들어요 🏎️'}
                            </Text>
                        </View>
                        <TouchableOpacity
                            style={[styles.aiBtn, { backgroundColor: C.bg400, borderColor: C.border100 }]}
                            onPress={() => router.push('/ai/AiRecommendationScreen')}
                        >
                            <Ionicons name="hardware-chip-outline" size={14} color={C.text300} />
                            <Text style={[S.caption, { color: C.text300, marginLeft: Spacing.sm, fontWeight: '600' }]}>
                                AI 감독관 제안 확인하기
                            </Text>
                            <Ionicons name="chevron-forward" size={14} color={C.text400} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={[styles.section, { marginBottom: Spacing.huge }]}>
                    <TouchableOpacity
                        style={[S.btnPrimary, theme.shadows.red]}
                        onPress={props.moveToCreateGoal}
                        activeOpacity={0.85}
                    >
                        <View style={S.rowCenter}>
                            <Ionicons name="add-circle-outline" size={20} color="#fff" />
                            <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>새 레이스 추가하기</Text>
                        </View>
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xl,
        paddingBottom: 180,
    },
    header: {
        marginBottom: Spacing.xxl,
    },
    appName: {
        fontSize: 20,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    profileCircle: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
    },
    profileText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    section: {
        marginBottom: Spacing.xxxl,
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    goalCard: {
        width: 155,
        minHeight: 200,
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.md,
        marginRight: Spacing.md,
    },
    goalTypeBadge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: Radius.sm,
        alignSelf: 'flex-start',
        marginBottom: Spacing.sm,
    },
    actionCard: {
        borderRadius: Radius.lg,
        borderWidth: 1,
        padding: Spacing.lg,
        marginBottom: Spacing.md,
    },
    statusBadge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: Radius.sm,
        borderWidth: 1,
    },
    doneBox: {
        flexDirection: 'row',
        height: 44,
        borderWidth: 1,
        borderRadius: Radius.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: Spacing.sm,
    },
    aiIconBox: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    aiBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: Radius.md,
        borderWidth: 1,
        padding: Spacing.md,
        marginTop: Spacing.lg,
        gap: Spacing.xs,
    },
});