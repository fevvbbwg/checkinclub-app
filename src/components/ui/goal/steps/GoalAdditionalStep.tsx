import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import CarSpinner from '@components/common/CarSpinner';
import { Ionicons } from '@expo/vector-icons';
import CharacterSpeechBubble from '@/components/character/CharacterSpeechBubble';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing, Radius } from '@/constants/theme';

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

interface GoalAdditionalStepProps {
    title: string;
    additionalQuestions: any[];
    additionalAnswers: Record<string, string>;
    handleSelectAnswer: (id: string, opt: string) => void;
    loading: boolean;
    loadingAdditional: boolean;
    handleBack: () => void;
    handleCreate: () => void;
}

export default function GoalAdditionalStep({
                                                title,
                                                additionalQuestions,
                                                additionalAnswers,
                                                handleSelectAnswer,
                                                loading,
                                                loadingAdditional,
                                                handleBack,
                                                handleCreate,
                                            }: GoalAdditionalStepProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const [customTexts, setCustomTexts] = useState<Record<string, string>>({});

    const handleChipPress = (id: string, opt: string) => {
        setCustomTexts((prev) => ({ ...prev, [id]: '' }));
        handleSelectAnswer(id, opt);
    };

    const handleCustomInput = (id: string, text: string) => {
        setCustomTexts((prev) => ({ ...prev, [id]: text }));
        handleSelectAnswer(id, text);
    };

    return (
        <View>
            <TouchableOpacity
                style={{ marginBottom: Spacing.xl }}
                onPress={handleBack}
            >
                <View style={S.rowCenter}>
                    <Ionicons name="chevron-back" size={20} color={C.primary} />
                    <Text style={[S.bodyS, { color: C.primary }]}>이전으로</Text>
                </View>
            </TouchableOpacity>

            <CharacterSpeechBubble
                emotion="instruct"
                title="조금만 더 알려주세요!"
                subtitle={`더 정확한 코스 설계를 위해\n몇 가지만 더 물어볼게요!`}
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
            </View>

            {additionalQuestions.map((q, idx) => (
                <View key={q.id} style={styles.surveySection}>
                    <View style={[S.rowCenter, { marginBottom: Spacing.md }]}>
                        <View
                            style={[
                                styles.qBadge,
                                {
                                    backgroundColor: C.primaryGlow,
                                    borderColor: C.primaryBorder,
                                },
                            ]}
                        >
                            <Text
                                style={[
                                    S.caption,
                                    { color: C.primary, fontWeight: '700' },
                                ]}
                            >
                                Q{idx + 1}
                            </Text>
                        </View>
                        <Text
                            style={[S.h5, { flex: 1, marginLeft: Spacing.sm }]}
                        >
                            {q.question}
                        </Text>
                    </View>

                    <View style={styles.surveyOptions}>
                        {q.options.map((opt: string) => (
                            <SurveyOption
                                key={opt}
                                label={opt}
                                selected={additionalAnswers[q.id] === opt && !customTexts[q.id]}
                                onPress={() => handleChipPress(q.id, opt)}
                            />
                        ))}
                    </View>
                    {q.allowCustomInput && (
                        <TextInput
                            style={[S.input, { marginTop: Spacing.sm, backgroundColor: C.bg300 }]}
                            placeholder="직접 입력..."
                            placeholderTextColor={C.text500}
                            value={customTexts[q.id] ?? ''}
                            onChangeText={(text) => handleCustomInput(q.id, text)}
                        />
                    )}
                </View>
            ))}

            <TouchableOpacity
                style={[
                    S.btnPrimary,
                    (loading || loadingAdditional) && {
                        backgroundColor: C.text400,
                    },
                    !(loading || loadingAdditional) && theme.shadows.red,
                    { marginTop: Spacing.lg },
                ]}
                onPress={handleCreate}
                disabled={loading || loadingAdditional}
                activeOpacity={0.85}
            >
                {loading ? (
                    <View style={S.rowCenter}>
                        <CarSpinner size="small" />
                        <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>
                            AI 감독관이 코스 설계 중...
                        </Text>
                    </View>
                ) : (
                    <View style={S.rowCenter}>
                        <Ionicons name="flag" size={17} color="#fff" />
                        <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>
                            AI 코스 설계 시작!
                        </Text>
                    </View>
                )}
            </TouchableOpacity>

            <TouchableOpacity
                style={{ alignItems: 'center', marginTop: Spacing.lg }}
                onPress={handleCreate}
                disabled={loading}
            >
                <Text style={[S.caption, { color: C.text400 }]}>
                    건너뛰고 바로 설계하기
                </Text>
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
    qBadge: {
        width: 32,
        height: 24,
        borderRadius: Radius.sm,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
