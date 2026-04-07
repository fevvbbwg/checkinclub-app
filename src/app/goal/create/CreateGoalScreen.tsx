import { router } from 'expo-router';
import React from 'react';
import {
    ActivityIndicator, SafeAreaView, ScrollView,
    StyleSheet, Text, TextInput,
    TouchableOpacity, View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCreateGoal } from '../../../hooks/goal/useCreateGoal';
import { GOAL_TYPE_INFO } from '../../../types/goal';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius, RacingTheme } from '@/constants/theme';

export default function CreateGoalScreen() {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const {
        title, setTitle,
        userContext, setUserContext,
        loading, step, goal, actions,
        handleCreate, handleConfirm,
    } = useCreateGoal();

    if (step === 'done' && goal && actions.length > 0) {
        const typeInfo = GOAL_TYPE_INFO[goal.goalType] ?? { icon: 'flag', label: '목표' };
        const typeColor = RacingTheme.goalTypeColors[goal.goalType as keyof typeof RacingTheme.goalTypeColors];

        return (
            <SafeAreaView style={S.screen}>
                <ScrollView contentContainerStyle={styles.content}>

                    <View style={{ alignItems: 'center', marginBottom: Spacing.xxxl }}>
                        <View style={[styles.iconCircle, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}>
                            <Ionicons name={typeInfo.icon as any} size={36} color={C.primary} />
                        </View>
                        <Text style={[S.h2, { marginTop: Spacing.lg, textAlign: 'center' }]}>
                            레이스 코스 설계 완료!
                        </Text>
                        <Text style={[S.bodyS, { color: C.text400, marginTop: Spacing.sm, textAlign: 'center' }]}>
                            AI 감독관이 최적의 코스를 준비했어요
                        </Text>
                    </View>

                    <View style={[S.cardRed, theme.shadows.red, { marginBottom: Spacing.xxl }]}>
                        <View style={[styles.goalTypeBadge, { backgroundColor: typeColor?.bg }]}>
                            <Text style={[S.caption, { color: typeColor?.color, fontWeight: '600' }]}>
                                {typeInfo.label}
                            </Text>
                        </View>
                        <Text style={[S.h3, { marginBottom: Spacing.sm }]}>{goal.title}</Text>
                        <View style={S.rowCenter}>
                            <Ionicons name="car-sport" size={14} color={C.primary} />
                            <Text style={[S.bodyS, { color: C.primary, marginLeft: Spacing.xs, fontWeight: '600' }]}>
                                {goal.raceCourse}
                            </Text>
                        </View>
                    </View>

                    <View style={[S.rowCenter, { marginBottom: Spacing.lg }]}>
                        <Ionicons name="flash" size={18} color={C.text100} />
                        <Text style={[S.h4, { marginLeft: Spacing.sm }]}>매일 수행할 액션 코스</Text>
                    </View>

                    {actions.map((action, index) => (
                        <View key={action.actionId} style={[
                            styles.actionCard,
                            { backgroundColor: C.bg300, borderColor: C.border100 },
                        ]}>
                            <View style={[S.rowCenter, { marginBottom: Spacing.md }]}>
                                <View style={[styles.indexBadge, { backgroundColor: C.primary }]}>
                                    <Text style={[S.caption, { color: '#fff', fontWeight: '700' }]}>
                                        {index + 1}
                                    </Text>
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={[S.h5, { marginBottom: Spacing.xs }]}>
                                        {action.title}
                                    </Text>
                                    <View style={S.rowCenter}>
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Ionicons
                                                key={i}
                                                name="star"
                                                size={11}
                                                color={i < action.difficultyLevel ? C.warning : C.border100}
                                            />
                                        ))}
                                    </View>
                                </View>
                            </View>

                            <Text style={[S.bodyS, { marginBottom: Spacing.md }]}>
                                {action.description}
                            </Text>

                            <View style={[styles.verifyBox, { backgroundColor: C.bg500, borderColor: C.infoBorder }]}>
                                <Text style={[S.label, { color: C.text400, marginBottom: Spacing.xs }]}>인증 방법</Text>
                                <View style={S.rowCenter}>
                                    <Ionicons name="camera-outline" size={13} color={C.info} />
                                    <Text style={[S.caption, { color: C.info, marginLeft: Spacing.xs }]}>
                                        {action.verificationGuide}
                                    </Text>
                                </View>
                            </View>

                            <View style={[S.rowCenter, { justifyContent: 'flex-end', marginTop: Spacing.sm }]}>
                                <Ionicons name="calendar-outline" size={12} color={C.warning} />
                                <Text style={[S.caption, { color: C.warning, marginLeft: Spacing.xs }]}>
                                    {action.recurrenceRule === 'DAILY' ? '매일' : '매주'} 완주
                                </Text>
                            </View>
                        </View>
                    ))}

                    <TouchableOpacity
                        style={[S.btnPrimary, theme.shadows.red, { marginTop: Spacing.sm }]}
                        onPress={handleConfirm}
                        activeOpacity={0.85}
                    >
                        <View style={S.rowCenter}>
                            <Ionicons name="flag" size={17} color="#fff" />
                            <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>
                                이 코스로 레이스 시작!
                            </Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[S.btnOutline, { marginTop: Spacing.md }]}
                        onPress={() => router.back()}
                    >
                        <Text style={S.btnOutlineText}>다시 설계하기</Text>
                    </TouchableOpacity>

                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={S.screen}>
            <ScrollView contentContainerStyle={styles.content}>

                <TouchableOpacity
                    style={{ alignSelf: 'flex-end', padding: Spacing.sm, marginBottom: Spacing.sm }}
                    onPress={() => router.back()}
                >
                    <Ionicons name="close" size={24} color={C.text400} />
                </TouchableOpacity>

                <View style={{ alignItems: 'center', marginBottom: Spacing.xxxl }}>
                    <View style={[styles.iconCircle, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}>
                        <Ionicons name="car-sport" size={36} color={C.primary} />
                    </View>
                    <Text style={[S.h2, { marginTop: Spacing.lg, textAlign: 'center' }]}>
                        어떤 레이스를 달릴까요?
                    </Text>
                    <Text style={[S.bodyS, { color: C.text400, marginTop: Spacing.sm, textAlign: 'center' }]}>
                        AI 감독관이 최적의 코스를 설계해드립니다
                    </Text>
                </View>

                <View style={[S.card, { marginBottom: Spacing.xxl }]}>

                    <View style={S.inputWrapper}>
                        <Text style={S.inputLabel}>목표</Text>
                        <TextInput
                            style={[S.input, { minHeight: 50 }]}
                            placeholder="예: 3개월 안에 5kg 빼기, 토익 800점..."
                            placeholderTextColor={C.text500}
                            value={title}
                            onChangeText={setTitle}
                            multiline
                            editable={!loading}
                        />
                    </View>

                    <View style={S.inputWrapper}>
                        <Text style={S.inputLabel}>나의 상황 (선택)</Text>
                        <TextInput
                            style={[S.input, { minHeight: 50 }]}
                            placeholder="예: 하루 1시간 가능, 운동 초보..."
                            placeholderTextColor={C.text500}
                            value={userContext}
                            onChangeText={setUserContext}
                            multiline
                            editable={!loading}
                        />
                    </View>

                </View>

                <TouchableOpacity
                    style={[
                        S.btnPrimary,
                        loading && { backgroundColor: C.text400 },
                        !loading && theme.shadows.red,
                    ]}
                    onPress={handleCreate}
                    disabled={loading}
                    activeOpacity={0.85}
                >
                    {loading ? (
                        <View style={S.rowCenter}>
                            <ActivityIndicator color="#fff" size="small" />
                            <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>
                                AI 감독관이 코스 설계 중...
                            </Text>
                        </View>
                    ) : (
                        <View style={S.rowCenter}>
                            <Ionicons name="flag" size={17} color="#fff" />
                            <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>
                                레이스 코스 생성
                            </Text>
                        </View>
                    )}
                </TouchableOpacity>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    content: {
        padding: Spacing.xxl,
        paddingTop: Spacing.xl,
        paddingBottom: 60,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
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
    indexBadge: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    verifyBox: {
        borderRadius: Radius.md,
        borderWidth: 1,
        padding: Spacing.md,
        marginBottom: Spacing.xs,
    },
});