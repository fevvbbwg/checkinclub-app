
import { router } from 'expo-router';
import React from 'react';
import {
    ActivityIndicator,
    Platform,
    SafeAreaView,
    ScrollView, StyleSheet,
    Text, TextInput, TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCreateGoal } from '../../../hooks/goal/useCreateGoal';
import { GOAL_TYPE_INFO } from '../../../types/goal';

export default function CreateGoalScreen() {
    const {
        title, setTitle,
        userContext, setUserContext,
        loading, step, goal, actions,
        handleCreate, handleConfirm,
    } = useCreateGoal();

    if (step === 'done' && goal && actions.length > 0) {
        const typeInfo = GOAL_TYPE_INFO[goal.goalType] ?? { icon: '🏁', label: '목표' };
        return (
            <SafeAreaView style={styles.container}>
                <ScrollView contentContainerStyle={styles.content}>

                    <Ionicons name={typeInfo.icon as any} size={48} color="#E53935" style={{ textAlign: 'center', marginBottom: 12 }} />
                    <Text style={styles.headerTitle}>레이스 코스 설계 완료!</Text>
                    <Text style={styles.headerSub}>AI 감독관이 최적의 코스를 준비했어요</Text>

                    <View style={styles.goalCard}>
                        <Text style={styles.goalTypeLabel}><Ionicons name={typeInfo.icon as any} size={12} color="#7A879E" /> {typeInfo.label}</Text>
                        <Text style={styles.goalTitle}>{goal.title}</Text>
                        <Text style={styles.raceCourse}><Ionicons name="car-sport" size={14} color="#E53935" /> {goal.raceCourse}</Text>
                    </View>

                    <Text style={styles.sectionTitle}><Ionicons name="flash" size={18} color="#FFFFFF" /> 매일 수행할 액션 코스</Text>

                    {actions.map((action, index) => (
                        <View key={action.actionId} style={styles.actionCard}>
                            <View style={styles.actionHeader}>
                                <View style={styles.indexBadge}>
                                    <Text style={styles.indexText}>{index + 1}</Text>
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.actionTitle}>{action.title}</Text>
                                    <View style={{ flexDirection: 'row', marginTop: 2 }}>
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Ionicons key={i} name="star" size={11} color={i < action.difficultyLevel ? "#F59E0B" : "#2A3441"} />
                                        ))}
                                    </View>
                                </View>
                            </View>
                            <Text style={styles.actionDesc}>{action.description}</Text>
                            <View style={styles.verifyBox}>
                                <Text style={styles.verifyLabel}>인증 방법</Text>
                                <Text style={styles.verifyText}><Ionicons name="camera" size={13} color="#93C5FD" /> {action.verificationGuide}</Text>
                            </View>
                            <Text style={styles.recur}>
                                <Ionicons name="calendar" size={12} color="#F59E0B" /> {action.recurrenceRule === 'DAILY' ? '매일' : '매주'} 완주
                            </Text>
                        </View>
                    ))}

                    <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
                        <Text style={styles.confirmBtnText}><Ionicons name="flag" size={17} color="#fff" /> 이 코스로 레이스 시작!</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => router.back()}
                    >
                        <Text style={styles.backBtnText}>다시 설계하기</Text>
                    </TouchableOpacity>

                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>


                <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
                    <Text style={styles.closeBtnText}>✕</Text>
                </TouchableOpacity>

                <Ionicons name="car-sport" size={48} color="#E53935" style={{ textAlign: 'center', marginBottom: 12 }} />
                <Text style={styles.headerTitle}>어떤 레이스를 달릴까요?</Text>
                <Text style={styles.headerSub}>AI 감독관이 최적의 코스를 설계해드립니다</Text>


                <View style={styles.inputCard}>
                    <Text style={styles.inputLabel}><Ionicons name="flag" size={13} color="#A0AAB5" /> 목표</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="예: 3개월 안에 5kg 빼기, 토익 800점..."
                        placeholderTextColor="#7A879E"
                        value={title}
                        onChangeText={setTitle}
                        multiline
                        editable={!loading}
                    />

                    <Text style={styles.inputLabel}><Ionicons name="flash" size={13} color="#A0AAB5" /> 나의 상황 (선택)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="예: 하루 1시간 가능, 운동 초보..."
                        placeholderTextColor="#7A879E"
                        value={userContext}
                        onChangeText={setUserContext}
                        multiline
                        editable={!loading}
                    />
                </View>

                <TouchableOpacity
                    style={[styles.createBtn, loading && styles.createBtnDisabled]}
                    onPress={handleCreate}
                    disabled={loading}
                >
                    {loading ? (
                        <View style={styles.loadingRow}>
                            <ActivityIndicator color="#fff" size="small" />
                            <Text style={styles.loadingText}>  AI 감독관이 코스 설계 중...</Text>
                        </View>
                    ) : (
                        <Text style={styles.createBtnText}><Ionicons name="flag" size={17} color="#fff" /> 레이스 코스 생성</Text>
                    )}
                </TouchableOpacity>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#11151C' },
    content: { padding: 24, paddingTop: 50, paddingBottom: 50 },
    closeBtn: { alignSelf: 'flex-end', padding: 8, marginBottom: 8 },
    closeBtnText: { color: '#7A879E', fontSize: 20 },
    headerEmoji: { fontSize: 48, textAlign: 'center', marginBottom: 12 },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', textAlign: 'center' },
    headerSub: { fontSize: 13, color: '#7A879E', textAlign: 'center', marginTop: 8, marginBottom: 32 },
    inputCard: {
        backgroundColor: '#1A212D', borderRadius: 12, padding: 20,
        marginBottom: 24, borderWidth: 1, borderColor: '#2A3441',
    },
    inputLabel: { color: '#A0AAB5', fontSize: 13, fontWeight: '600', marginBottom: 8, marginTop: 12 },
    input: {
        backgroundColor: '#11151C', borderRadius: 8, padding: 14,
        color: '#FFFFFF', fontSize: 15, borderWidth: 1, borderColor: '#2A3441', minHeight: 50,
    },
    createBtn: {
        backgroundColor: '#E53935', borderRadius: 10, padding: 18,
        alignItems: 'center',
        ...Platform.select({ ios: { shadowColor: '#E53935', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }, android: { elevation: 5 } }),
    },
    createBtnDisabled: { backgroundColor: '#6B7280' },
    createBtnText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
    loadingRow: { flexDirection: 'row', alignItems: 'center' },
    loadingText: { color: '#fff', fontSize: 15 },

    goalCard: {
        backgroundColor: '#1A212D', borderRadius: 12, padding: 20,
        marginBottom: 24, borderWidth: 2, borderColor: '#E53935',
        ...Platform.select({ ios: { shadowColor: '#E53935', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 8 }, android: { elevation: 5 } }),
    },
    goalTypeLabel: { color: '#7A879E', fontSize: 12, fontWeight: '600', marginBottom: 6 },
    goalTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
    raceCourse: { color: '#E53935', fontSize: 14, fontWeight: '600' },
    sectionTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
    actionCard: {
        backgroundColor: '#1A212D', borderRadius: 12, padding: 18,
        marginBottom: 14, borderWidth: 1, borderColor: '#2A3441',
    },
    actionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    indexBadge: {
        width: 30, height: 30, borderRadius: 15,
        backgroundColor: '#E53935', alignItems: 'center', justifyContent: 'center', marginRight: 12,
    },
    indexText: { color: '#fff', fontWeight: 'bold' },
    actionTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
    difficulty: { fontSize: 11, marginTop: 2 },
    actionDesc: { color: '#A0AAB5', fontSize: 13, marginBottom: 12, lineHeight: 19 },
    verifyBox: { backgroundColor: '#11151C', borderRadius: 8, padding: 10, marginBottom: 8 },
    verifyLabel: { color: '#7A879E', fontSize: 11, marginBottom: 4 },
    verifyText: { color: '#93C5FD', fontSize: 13 },
    recur: { color: '#F59E0B', fontSize: 12, textAlign: 'right' },
    confirmBtn: {
        backgroundColor: '#E53935', borderRadius: 10, padding: 18,
        alignItems: 'center', marginTop: 8,
        ...Platform.select({ ios: { shadowColor: '#E53935', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 }, android: { elevation: 5 } }),
    },
    confirmBtnText: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
    backBtn: {
        borderRadius: 10, padding: 14, alignItems: 'center',
        marginTop: 12, borderWidth: 1, borderColor: '#2A3441',
    },
    backBtnText: { color: '#7A879E', fontSize: 15 },
});