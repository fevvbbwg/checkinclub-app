import React from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import CarSpinner from '@components/common/CarSpinner';
import { Ionicons } from '@expo/vector-icons';
import CharacterSpeechBubble from '@/components/character/CharacterSpeechBubble';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';
import { SURVEY_OPTIONS } from '@/hooks/goal/useCreateGoal';

interface SurveyOptionProps {
    label: string;
    selected: boolean;
    onPress: () => void;
}

function SurveyOption({ label, selected, onPress }: SurveyOptionProps) {
    const { theme } = useTheme();
    const C = theme.colors;

    return (
        <TouchableOpacity
            style={[
                styles.surveyOption,
                {
                    borderColor: selected ? C.primary : C.border100,
                    backgroundColor: selected ? C.primaryGlow : C.bg300,
                },
            ]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            {selected && (
                <Ionicons
                    name="checkmark-circle"
                    size={14}
                    color={C.primary}
                    style={{ marginRight: Spacing.xs }}
                />
            )}
            <Text
                style={[
                    styles.surveyOptionText,
                    {
                        color: selected ? C.primary : C.text300,
                        fontWeight: selected ? '700' : '500',
                    },
                ]}
            >
                {label}
            </Text>
        </TouchableOpacity>
    );
}

function formatDisplayDate(date: Date | null) {
    if (!date) return '날짜를 선택하세요';
    return date.toLocaleDateString('ko-KR');
}

interface GoalSurveyStepProps {
    title: string;
    startDate: Date | null;
    targetDate: Date | null;
    lifestyle: string;
    setLifestyle: (val: string) => void;
    availableTime: string;
    setAvailableTime: (val: string) => void;
    hardTime: string;
    setHardTime: (val: string) => void;
    experienceLevel: string;
    setExperienceLevel: (val: string) => void;
    pastAttempt: string;
    setPastAttempt: (val: string) => void;
    motivation: string;
    setMotivation: (val: string) => void;
    userContext: string;
    setUserContext: (val: string) => void;
    loading: boolean;
    loadingAdditional: boolean;
    handleBack: () => void;
    handleNext: () => void;
}

export default function GoalSurveyStep({
                                            title,
                                            startDate,
                                            targetDate,
                                            lifestyle,
                                            setLifestyle,
                                            availableTime,
                                            setAvailableTime,
                                            hardTime,
                                            setHardTime,
                                            experienceLevel,
                                            setExperienceLevel,
                                            pastAttempt,
                                            setPastAttempt,
                                            motivation,
                                            setMotivation,
                                            userContext,
                                            setUserContext,
                                            loading,
                                            loadingAdditional,
                                            handleBack,
                                            handleNext,
                                        }: GoalSurveyStepProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View>
            <TouchableOpacity
                style={{ marginBottom: Spacing.xl }}
                onPress={handleBack}
            >
                <View style={S.rowCenter}>
                    <Ionicons name="chevron-back" size={20} color={C.primary} />
                    <Text style={[S.bodyS, { color: C.primary }]}>목표 수정</Text>
                </View>
            </TouchableOpacity>

            <CharacterSpeechBubble
                emotion="instruct"
                title="나의 상황을 알려주세요!"
                subtitle="더 잘 맞는 코스를 설계하려면 몇 가지를 알아야 해요."
            />

            <View style={[S.card, { marginBottom: Spacing.xxl }]}>
                <View style={S.rowCenter}>
                    <Ionicons name="flag-outline" size={14} color={C.primary} />
                    <Text
                        style={[
                            S.caption,
                            {
                                color: C.primary,
                                marginLeft: Spacing.xs,
                                fontWeight: '700',
                            },
                        ]}
                    >
                        설계할 목표
                    </Text>
                </View>
                <Text style={[S.h5, { marginTop: Spacing.sm }]}>{title}</Text>
                <Text
                    style={[
                        S.caption,
                        { color: C.text400, marginTop: Spacing.sm, lineHeight: 18 },
                    ]}
                >
                    시작일 {formatDisplayDate(startDate)} · 마감일{' '}
                    {formatDisplayDate(targetDate)}
                </Text>
            </View>

            <View style={styles.surveySection}>
                <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q1. 어떤 상황인가요?</Text>
                <View style={styles.surveyOptions}>
                    {SURVEY_OPTIONS.lifestyle.map((opt) => (
                        <SurveyOption
                            key={opt.value}
                            label={opt.label}
                            selected={lifestyle === opt.value}
                            onPress={() => setLifestyle(opt.value)}
                        />
                    ))}
                </View>
            </View>

            <View style={styles.surveySection}>
                <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q2. 하루에 쓸 수 있는 시간은?</Text>
                <View style={styles.surveyOptions}>
                    {SURVEY_OPTIONS.availableTime.map((opt) => (
                        <SurveyOption
                            key={opt.value}
                            label={opt.label}
                            selected={availableTime === opt.value}
                            onPress={() => setAvailableTime(opt.value)}
                        />
                    ))}
                </View>
            </View>

            <View style={styles.surveySection}>
                <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q3. 가장 힘든 시간대는?</Text>
                <View style={styles.surveyOptions}>
                    {SURVEY_OPTIONS.hardTime.map((opt) => (
                        <SurveyOption
                            key={opt.value}
                            label={opt.label}
                            selected={hardTime === opt.value}
                            onPress={() => setHardTime(opt.value)}
                        />
                    ))}
                </View>
            </View>

            <View style={styles.surveySection}>
                <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q4. 관련 경험은?</Text>
                <View style={styles.surveyOptions}>
                    {SURVEY_OPTIONS.experienceLevel.map((opt) => (
                        <SurveyOption
                            key={opt.value}
                            label={opt.label}
                            selected={experienceLevel === opt.value}
                            onPress={() => setExperienceLevel(opt.value)}
                        />
                    ))}
                </View>
            </View>

            <View style={styles.surveySection}>
                <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q5. 비슷한 목표를 시도한 적 있나요?</Text>
                <View style={styles.surveyOptions}>
                    {SURVEY_OPTIONS.pastAttempt.map((opt) => (
                        <SurveyOption
                            key={opt.value}
                            label={opt.label}
                            selected={pastAttempt === opt.value}
                            onPress={() => setPastAttempt(opt.value)}
                        />
                    ))}
                </View>
            </View>

            <View style={styles.surveySection}>
                <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q6. 주요 동기는 무엇인가요?</Text>
                <View style={styles.surveyOptions}>
                    {SURVEY_OPTIONS.motivation.map((opt) => (
                        <SurveyOption
                            key={opt.value}
                            label={opt.label}
                            selected={motivation === opt.value}
                            onPress={() => setMotivation(opt.value)}
                        />
                    ))}
                </View>
            </View>

            <View style={[S.inputWrapper, { marginBottom: Spacing.xxl }]}>
                <Text style={S.inputLabel}>추가로 알려줄 것 (선택)</Text>
                <TextInput
                    style={[S.input, { minHeight: 60 }]}
                    placeholder="예: 무릎이 안 좋아요, 야근이 많아요..."
                    placeholderTextColor={C.text500}
                    value={userContext}
                    onChangeText={setUserContext}
                    multiline
                    editable={!loading}
                />
            </View>

            <TouchableOpacity
                style={[
                    S.btnPrimary,
                    (loading || loadingAdditional) && {
                        backgroundColor: C.text400,
                    },
                    !(loading || loadingAdditional) && theme.shadows.red,
                ]}
                onPress={handleNext}
                disabled={loading || loadingAdditional}
                activeOpacity={0.85}
            >
                {loadingAdditional ? (
                    <View style={S.rowCenter}>
                        <CarSpinner size="small" />
                        <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>
                            AI가 추가 질문 생성 중...
                        </Text>
                    </View>
                ) : (
                    <View style={S.rowCenter}>
                        <CheckinCarCharacter emotion="happy" width={20} height={20} />
                        <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>
                            다음 →
                        </Text>
                    </View>
                )}
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    surveySection: {
        marginBottom: Spacing.xxl,
    },
    surveyOptions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    surveyOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: 10,
        borderRadius: Radius.md,
        borderWidth: 1,
    },
    surveyOptionText: {
        fontSize: 14,
    },
});
