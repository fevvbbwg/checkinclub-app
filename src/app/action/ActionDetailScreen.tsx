import CheckInModal from '@components/ui/checkin/CheckInModal';
import { useActionDetail } from '@hooks/action/useActionDetail';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import {
    ActivityIndicator,
    Image,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const DIFFICULTY_STARS: Record<number, string> = {
    1: '⭐', 2: '⭐⭐', 3: '⭐⭐⭐', 4: '⭐⭐⭐⭐', 5: '⭐⭐⭐⭐⭐',
};

export default function ActionDetailScreen() {
    const { actionId } = useLocalSearchParams<{ actionId: string }>();
    const {
        detail, loading,
        modalVisible, checkInNote, setCheckInNote,
        checkInPhoto, checkingIn,
        handleCheckInPress, handleCheckInSubmit,
        handleModalClose, handlePhotoPress,
    } = useActionDetail(Number(actionId));

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingBox}>
                    <ActivityIndicator size="large" color="#FF3048" />
                    <Text style={styles.loadingText}>코스 불러오는 중...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!detail) return null;

    const completionRate = detail.totalCheckins > 0
        ? Math.round((detail.successfulCheckins / detail.totalCheckins) * 100)
        : 0;

    return (
        <SafeAreaView style={styles.container}>

            <CheckInModal
                visible={modalVisible}
                action={detail.isDoneToday ? null : {
                    taskId: 0,
                    actionId: detail.actionId,
                    goalId: detail.goalId,
                    goalTitle: detail.goalTitle,
                    title: detail.title,
                    description: detail.description,
                    actionKind: 'EXECUTION',
                    verificationMethod: 'TEXT_ONLY',
                    status: 'PENDING',
                }}
                note={checkInNote}
                setNote={setCheckInNote}
                valueReported=""
                setValueReported={() => {}}
                photo={checkInPhoto}
                loading={checkingIn}
                onPhotoPress={handlePhotoPress}
                onSubmit={handleCheckInSubmit}
                onClose={handleModalClose}
            />

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >

                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Text style={styles.backBtn}>← 뒤로</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>액션 상세</Text>
                    <View style={{ width: 50 }} />
                </View>

                <View style={styles.infoCard}>
                    <Text style={styles.goalLabel}>🎯 {detail.goalTitle}</Text>
                    <Text style={styles.actionTitle}>{detail.title}</Text>
                    <Text style={styles.description}>{detail.description}</Text>
                    <View style={styles.tagRow}>
                        <View style={styles.tag}>
                            <Text style={styles.tagText}>
                                {DIFFICULTY_STARS[detail.difficultyLevel] ?? '⭐⭐'}
                            </Text>
                        </View>
                        <View style={styles.tag}>
                            <Text style={styles.tagText}>
                                {detail.recurrenceRule === 'DAILY' ? ' 매일' : ' 매주'}
                            </Text>
                        </View>
                        <View style={[
                            styles.tag,
                            detail.isDoneToday ? styles.tagDone : styles.tagPending,
                        ]}>
                            <Text style={[
                                styles.tagText,
                                detail.isDoneToday ? styles.tagTextDone : styles.tagTextPending,
                            ]}>
                                {detail.isDoneToday ? '✅ 오늘 완료' : '⬜ 오늘 미완료'}
                            </Text>
                        </View>
                    </View>
                    <View style={styles.verifyBox}>
                        <Text style={styles.verifyLabel}>인증 방법</Text>
                        <Text style={styles.verifyText}>📸 {detail.verificationGuide}</Text>
                    </View>
                </View>


                <View style={styles.statsCard}>
                    <Text style={styles.sectionTitle}> 진행 현황</Text>
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{detail.currentStreak}</Text>
                            <Text style={styles.statLabel}>연속 완주</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{detail.successfulCheckins}</Text>
                            <Text style={styles.statLabel}>총 완주</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{completionRate}%</Text>
                            <Text style={styles.statLabel}>완주율</Text>
                        </View>
                    </View>
                    <View style={styles.gaugeBase}>
                        <View style={[styles.gaugeFill, { width: `${completionRate}%` }]} />
                    </View>
                </View>

                {detail.isDoneToday ? (
                    <View style={styles.doneBox}>
                        <Text style={styles.doneText}>!!!!오늘 완주 완료!</Text>
                        <Text style={styles.doneSubText}>내일 또 달려봐요 !!!!!</Text>
                    </View>
                ) : (
                    <TouchableOpacity
                        style={styles.checkInBtn}
                        onPress={handleCheckInPress}
                    >
                        <Text style={styles.checkInBtnText}>체크인 하기</Text>
                    </TouchableOpacity>
                )}

                <Text style={styles.sectionTitle}> 체크인 기록</Text>
                {detail.checkInHistory.length === 0 ? (
                    <View style={styles.emptyHistory}>
                        <Text style={styles.emptyHistoryText}>
                            아직 체크인 기록이 없어요
                        </Text>
                        <Text style={styles.emptyHistorySubText}>
                            첫 번째 완주를 달성해보세요!
                        </Text>
                    </View>
                ) : (
                    detail.checkInHistory.map((item, index) => (
                        <View key={item.checkInId} style={styles.historyCard}>

                            <View style={styles.historyHeader}>
                                <Text style={styles.historyDate}>
                                    {new Date(item.checkinDate).toLocaleDateString('ko-KR', {
                                        month: 'long', day: 'numeric', weekday: 'short',
                                    })}
                                </Text>
                                <View style={styles.historyBadge}>
                                    <Text style={styles.historyBadgeText}>
                                        +{item.distanceEarned}km
                                    </Text>
                                </View>
                            </View>

                            {item.proofImageUrl && (
                                <Image
                                    source={{ uri: item.proofImageUrl }}
                                    style={styles.proofImage}
                                    resizeMode="cover"
                                />
                            )}
                            {item.note && (
                                <View style={styles.noteBox}>
                                    <Text style={styles.noteText}>📝 {item.note}</Text>
                                </View>
                            )}

                            {item.aiFeedback && (
                                <View style={styles.aiFeedbackBox}>
                                    <Text style={styles.aiFeedbackLabel}>🤖 AI 피드백</Text>
                                    <Text style={styles.aiFeedbackText}>{item.aiFeedback}</Text>
                                </View>
                            )}
                        </View>
                    ))
                )}

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FBF4FA' },
    loadingBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { color: '#9A8BB5', marginTop: 12 },
    content: { padding: 20, paddingBottom: 50 },
    header: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: 20,
    },
    backBtn: { color: '#FF3048', fontSize: 15 },
    headerTitle: { color: '#151A2D', fontSize: 18, fontWeight: 'bold' },
    infoCard: {
        backgroundColor: 'rgba(255,255,255,0.86)', borderRadius: 12,
        padding: 20, marginBottom: 16,
        borderWidth: 1, borderColor: '#E7DCF0',
        ...Platform.select({
            ios: { shadowColor: '#FF3048', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 8 },
            android: { elevation: 4 },
        }),
    },
    goalLabel: { color: '#9A8BB5', fontSize: 12, marginBottom: 6 },
    actionTitle: {
        color: '#151A2D', fontSize: 22,
        fontWeight: 'bold', marginBottom: 8,
    },
    description: { color: '#6F7588', fontSize: 14, lineHeight: 20, marginBottom: 14 },
    tagRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 14 },
    tag: {
        paddingHorizontal: 10, paddingVertical: 4,
        backgroundColor: '#FBF4FA', borderRadius: 6,
        borderWidth: 1, borderColor: '#E7DCF0',
    },
    tagDone: { borderColor: '#27C36A', backgroundColor: '#E7F9EF' },
    tagPending: { borderColor: '#FF3048', backgroundColor: '#FFECEF' },
    tagText: { color: '#6F7588', fontSize: 12 },
    tagTextDone: { color: '#27C36A' },
    tagTextPending: { color: '#FF3048' },
    verifyBox: {
        backgroundColor: '#FBF4FA', borderRadius: 8,
        padding: 12, borderWidth: 1, borderColor: '#E7DCF0',
    },
    verifyLabel: { color: '#9A8BB5', fontSize: 11, marginBottom: 4 },
    verifyText: { color: '#93C5FD', fontSize: 13 },
    statsCard: {
        backgroundColor: 'rgba(255,255,255,0.86)', borderRadius: 12,
        padding: 20, marginBottom: 16,
        borderWidth: 1, borderColor: '#E7DCF0',
    },
    sectionTitle: {
        color: '#151A2D', fontSize: 16,
        fontWeight: 'bold', marginBottom: 16,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginBottom: 16,
    },
    statItem: { alignItems: 'center' },
    statValue: { color: '#FF3048', fontSize: 24, fontWeight: 'bold' },
    statLabel: { color: '#9A8BB5', fontSize: 11, marginTop: 4 },
    statDivider: { width: 1, height: 40, backgroundColor: '#E7DCF0' },
    gaugeBase: {
        height: 8, backgroundColor: '#E7DCF0',
        borderRadius: 4, overflow: 'hidden',
    },
    gaugeFill: { height: '100%', backgroundColor: '#FF3048', borderRadius: 4 },
    checkInBtn: {
        backgroundColor: '#FF3048', borderRadius: 10,
        padding: 16, alignItems: 'center', marginBottom: 24,
        ...Platform.select({
            ios: { shadowColor: '#FF3048', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 },
            android: { elevation: 5 },
        }),
    },
    checkInBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    doneBox: {
        backgroundColor: '#E7F9EF', borderRadius: 10,
        padding: 16, alignItems: 'center',
        borderWidth: 1, borderColor: '#27C36A', marginBottom: 24,
    },
    doneText: { color: '#27C36A', fontSize: 16, fontWeight: 'bold' },
    doneSubText: { color: '#27C36A', fontSize: 12, marginTop: 4 },
    emptyHistory: {
        backgroundColor: 'rgba(255,255,255,0.86)', borderRadius: 12,
        padding: 24, alignItems: 'center',
        borderWidth: 1, borderColor: '#E7DCF0',
    },
    emptyHistoryText: { color: '#6F7588', fontSize: 14 },
    emptyHistorySubText: { color: '#9A8BB5', fontSize: 12, marginTop: 6 },
    historyCard: {
        backgroundColor: 'rgba(255,255,255,0.86)', borderRadius: 12,
        padding: 16, marginBottom: 12,
        borderWidth: 1, borderColor: '#E7DCF0',
    },
    historyHeader: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: 10,
    },
    historyDate: { color: '#151A2D', fontSize: 14, fontWeight: '600' },
    historyBadge: {
        backgroundColor: '#1A2A0A', borderRadius: 6,
        paddingHorizontal: 8, paddingVertical: 3,
        borderWidth: 1, borderColor: '#27C36A',
    },
    historyBadgeText: { color: '#27C36A', fontSize: 12, fontWeight: 'bold' },
    proofImage: {
        width: '100%', height: 180,
        borderRadius: 8, marginBottom: 10,
    },
    noteBox: {
        backgroundColor: '#FBF4FA', borderRadius: 8,
        padding: 10, marginBottom: 8,
    },
    noteText: { color: '#6F7588', fontSize: 13 },
    aiFeedbackBox: {
        backgroundColor: '#FBF4FA', borderRadius: 8,
        padding: 10, borderLeftWidth: 2, borderLeftColor: '#FF3048',
    },
    aiFeedbackLabel: { color: '#9A8BB5', fontSize: 11, marginBottom: 4 },
    aiFeedbackText: { color: '#151A2D', fontSize: 13, lineHeight: 19 },
});