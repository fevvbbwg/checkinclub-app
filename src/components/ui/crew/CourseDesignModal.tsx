import React from 'react';
import CarSpinner from '@components/common/CarSpinner';
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
import { SURVEY_OPTIONS } from '@/hooks/goal/useCreateGoal';
import { useCrewCourseDesign } from '@/hooks/crew/useCrewCourseDesign';
import GoalAdditionalStep from '@/components/ui/goal/steps/GoalAdditionalStep';
import GoalResultStep from '@/components/ui/goal/steps/GoalResultStep2';

interface CourseDesignModalProps {
    visible: boolean;
    crewId: number;
    goalTitle: string;
    onClose: () => void;
    onSuccess: () => void;
}

function SurveyOption({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
    const { theme } = useTheme();
    const C = theme.colors;
    return (
        <TouchableOpacity
            style={[
                styles.surveyOption,
                {
                    borderColor: selected ? C.primary : C.border100,
                    backgroundColor: selected ? C.primaryGlow : C.bg400,
                },
            ]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            {selected && (
                <Ionicons name="checkmark-circle" size={14} color={C.primary} style={{ marginRight: 6 }} />
            )}
            <Text style={[styles.surveyOptionText, { color: selected ? C.primary : C.text300, fontWeight: selected ? '700' : '500' }]}>
                {label}
            </Text>
        </TouchableOpacity>
    );
}

function GeneratingScreen() {
    const { theme } = useTheme();
    const C = theme.colors;
    return (
        <View style={styles.generatingBox}>
            <View style={[styles.generatingIconWrap, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}>
                <Ionicons name="sparkles" size={36} color={C.primary} />
            </View>
            <CarSpinner size="large" labelColor={C.text400} />
            <Text style={[styles.generatingTitle, { color: C.text100 }]}>AI 감독관이 코스 설계 중...</Text>
            <Text style={[styles.generatingSubtitle, { color: C.text400 }]}>
                크루 목표에 맞는 나만의 레이스 코스를{'\n'}분석하고 있어요. 잠시만 기다려주세요.
            </Text>
        </View>
    );
}

export default function CourseDesignModal({ visible, crewId, goalTitle, onClose, onSuccess }: CourseDesignModalProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const design = useCrewCourseDesign(crewId, goalTitle, () => {
        design.reset();
        onSuccess();
    });

    const handleClose = () => {
        design.reset();
        onClose();
    };

    const isComplete = !!(
        design.lifestyle &&
        design.availableTime &&
        design.hardTime &&
        design.experienceLevel &&
        design.pastAttempt &&
        design.motivation
    );

    const renderHeader = (title: string, showClose = true) => (
        <View style={[styles.header, { borderBottomColor: C.border100 }]}>
            {showClose ? (
                <TouchableOpacity onPress={handleClose} style={styles.headerBtn}>
                    <Ionicons name="close" size={24} color={C.text200} />
                </TouchableOpacity>
            ) : (
                <TouchableOpacity onPress={design.handleBackToSurvey} style={styles.headerBtn}>
                    <Ionicons name="chevron-back" size={24} color={C.text200} />
                </TouchableOpacity>
            )}
            <Text style={[S.h5, { flex: 1, textAlign: 'center' }]}>{title}</Text>
            <View style={{ width: 44 }} />
        </View>
    );

    const renderSurveyStep = () => (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
            {renderHeader('나만의 레이스 설계')}
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.heroSection}>
                    <View style={[styles.iconCircle, { backgroundColor: C.primaryGlow, borderColor: C.primaryBorder }]}>
                        <Ionicons name="sparkles" size={32} color={C.primary} />
                    </View>
                    <Text style={[S.h3, { marginTop: Spacing.lg, textAlign: 'center' }]}>AI 감독관의 정밀 진단</Text>
                    <Text style={[S.bodyS, { color: C.text400, marginTop: Spacing.sm, textAlign: 'center' }]}>
                        "{goalTitle}" 목표를 가장 효율적으로 달성할 수 있는 코스를 설계합니다.
                    </Text>
                </View>

                <View style={[S.divider, { marginVertical: Spacing.xxl }]} />

                <View style={styles.questionGroup}>
                    <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q1. 어떤 상황인가요?</Text>
                    <View style={styles.optionsWrap}>
                        {SURVEY_OPTIONS.lifestyle.map((opt) => (
                            <SurveyOption key={opt.value} label={opt.label} selected={design.lifestyle === opt.value} onPress={() => design.setLifestyle(opt.value)} />
                        ))}
                    </View>
                </View>

                <View style={styles.questionGroup}>
                    <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q2. 하루 가용 시간은?</Text>
                    <View style={styles.optionsWrap}>
                        {SURVEY_OPTIONS.availableTime.map((opt) => (
                            <SurveyOption key={opt.value} label={opt.label} selected={design.availableTime === opt.value} onPress={() => design.setAvailableTime(opt.value)} />
                        ))}
                    </View>
                </View>

                <View style={styles.questionGroup}>
                    <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q3. 실천이 어려운 시간대는?</Text>
                    <View style={styles.optionsWrap}>
                        {SURVEY_OPTIONS.hardTime.map((opt) => (
                            <SurveyOption key={opt.value} label={opt.label} selected={design.hardTime === opt.value} onPress={() => design.setHardTime(opt.value)} />
                        ))}
                    </View>
                </View>

                <View style={styles.questionGroup}>
                    <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q4. 관련 경험 수준은?</Text>
                    <View style={styles.optionsWrap}>
                        {SURVEY_OPTIONS.experienceLevel.map((opt) => (
                            <SurveyOption key={opt.value} label={opt.label} selected={design.experienceLevel === opt.value} onPress={() => design.setExperienceLevel(opt.value)} />
                        ))}
                    </View>
                </View>

                <View style={styles.questionGroup}>
                    <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q5. 과거 시도 경험은?</Text>
                    <View style={styles.optionsWrap}>
                        {SURVEY_OPTIONS.pastAttempt.map((opt) => (
                            <SurveyOption key={opt.value} label={opt.label} selected={design.pastAttempt === opt.value} onPress={() => design.setPastAttempt(opt.value)} />
                        ))}
                    </View>
                </View>

                <View style={styles.questionGroup}>
                    <Text style={[S.h5, { marginBottom: Spacing.md }]}>Q6. 이번 도전의 핵심 동기는?</Text>
                    <View style={styles.optionsWrap}>
                        {SURVEY_OPTIONS.motivation.map((opt) => (
                            <SurveyOption key={opt.value} label={opt.label} selected={design.motivation === opt.value} onPress={() => design.setMotivation(opt.value)} />
                        ))}
                    </View>
                </View>

                <View style={styles.questionGroup}>
                    <Text style={[S.label, { marginBottom: Spacing.sm }]}>감독관에게 전달할 추가 메모 (선택)</Text>
                    <TextInput
                        style={[S.textArea, { backgroundColor: C.bg300 }]}
                        placeholder="예: 무릎이 약해요, 야근이 잦아요..."
                        placeholderTextColor={C.text500}
                        value={design.extraNote}
                        onChangeText={design.setExtraNote}
                        multiline
                        editable={!design.loadingAdditional}
                    />
                </View>

                <TouchableOpacity
                    style={[
                        S.btnPrimary,
                        (!isComplete || design.loadingAdditional) && { backgroundColor: C.text400 },
                        isComplete && !design.loadingAdditional && theme.shadows.red,
                        { marginTop: Spacing.xxl, marginBottom: Spacing.huge },
                    ]}
                    onPress={design.handleNextToAdditional}
                    disabled={!isComplete || design.loadingAdditional}
                >
                    {design.loadingAdditional ? (
                        <View style={S.rowCenter}>
                            <CarSpinner size="small" />
                            <Text style={[S.btnPrimaryText, { marginLeft: Spacing.sm }]}>AI가 추가 질문 생성 중...</Text>
                        </View>
                    ) : (
                        <View style={S.rowCenter}>
                            <Ionicons name="flash" size={18} color="#fff" />
                            <Text style={[S.btnPrimaryText, { marginLeft: 8 }]}>다음 →</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );

    const renderAdditionalStep = () => (
        <>
            {renderHeader('추가 질문', false)}
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <GoalAdditionalStep
                    title={goalTitle}
                    additionalQuestions={design.additionalQuestions}
                    additionalAnswers={design.additionalAnswers}
                    handleSelectAnswer={design.handleSelectAnswer}
                    loading={design.loading}
                    loadingAdditional={design.loadingAdditional}
                    handleBack={design.handleBackToSurvey}
                    handleCreate={design.handleGenerate}
                />
            </ScrollView>
        </>
    );

    const renderGeneratingStep = () => (
        <>
            {renderHeader('코스 설계 중', false)}
            <GeneratingScreen />
        </>
    );

    const renderDoneStep = () => (
        <>
            {renderHeader('코스 선택', false)}
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <GoalResultStep
                    goal={design.crewGoal}
                    candidates={design.candidates}
                    loadingCandidates={design.loadingCandidates}
                    handleSelectCandidates={design.handleSelectCandidates}
                    handleRegenerate={design.handleRegenerateCandidates}
                    handleBack={design.handleBackToSurvey}
                    userContext={[
                        `목표: ${goalTitle}`,
                        design.lifestyle && `생활: ${design.lifestyle}`,
                        design.availableTime && `가능 시간: ${design.availableTime}`,
                        design.hardTime && `힘든 시간: ${design.hardTime}`,
                        design.experienceLevel && `경험: ${design.experienceLevel}`,
                        design.pastAttempt && `과거 시도: ${design.pastAttempt}`,
                        design.motivation && `동기: ${design.motivation}`,
                    ].filter(Boolean).join(', ')}
                    onComplete={onSuccess}
                />
            </ScrollView>
        </>
    );

    const renderStep = () => {
        switch (design.step) {
            case 'survey':     return renderSurveyStep();
            case 'additional': return renderAdditionalStep();
            case 'generating': return renderGeneratingStep();
            case 'done':       return renderDoneStep();
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={handleClose}>
            <View style={[styles.container, { backgroundColor: C.bg100 }]}>
                {renderStep()}
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        height: 56,
        borderBottomWidth: 1,
    },
    headerBtn: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        padding: Spacing.xl,
        paddingBottom: 80,
    },
    heroSection: {
        alignItems: 'center',
        marginTop: Spacing.lg,
    },
    iconCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        borderWidth: 1.5,
        justifyContent: 'center',
        alignItems: 'center',
    },
    questionGroup: {
        marginBottom: Spacing.xxl,
    },
    optionsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    surveyOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: Radius.md,
        borderWidth: 1,
    },
    surveyOptionText: {
        fontSize: 14,
    },
    generatingBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: Spacing.xxxl,
    },
    generatingIconWrap: {
        width: 88,
        height: 88,
        borderRadius: 44,
        borderWidth: 1.5,
        justifyContent: 'center',
        alignItems: 'center',
    },
    generatingTitle: {
        fontFamily: 'SUIT-Bold',
        fontSize: 18,
        marginTop: Spacing.xl,
        textAlign: 'center',
    },
    generatingSubtitle: {
        fontSize: 14,
        lineHeight: 22,
        textAlign: 'center',
        marginTop: Spacing.sm,
        fontFamily: 'SUIT',
    },
});
