import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSpring, ZoomIn } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import GoalInputStep from './steps/GoalInputStep';
import GoalValidateStep from './steps/GoalValidateStep';
import GoalSurveyStep from './steps/GoalSurveyStep';
import GoalAdditionalStep from './steps/GoalAdditionalStep';
import GoalResultStep from './steps/GoalResultStep2';
import Screen from '@components/v4/Screen';
import { R4, Spring, T, V4 } from '@/constants/v4';

const STEPS = ['목표', '설문', 'AI 질문', '코스'];

const STEP_TITLES = ['어떤 목표인가요?', '나에 대해 알려주기', 'AI 추가 질문', '코스 확인'];

function stepIndex(step: string) {
    if (step === 'survey') return 1;
    if (step === 'additional' || step === 'generating') return 2;
    if (step === 'done') return 3;
    return 0;
}

/** 한 칸. 지금 칸은 빨강이 스프링으로 차오르고, 지난 칸엔 체크가 튀어나온다 */
function StepCell({ label, state }: { label: string; state: 'done' | 'now' | 'next' }) {
    const fill = useSharedValue(state === 'next' ? 0 : 1);
    useEffect(() => {
        fill.value = withSpring(state === 'next' ? 0 : 1, Spring.gentle);
    }, [state, fill]);
    const bar = useAnimatedStyle(() => ({ transform: [{ scaleX: fill.value }] }));

    return (
        <View style={styles.cell}>
            <View style={styles.track}>
                <Animated.View style={[styles.fill, bar]} />
            </View>
            <View style={styles.cellLabelRow}>
                {state === 'done' && (
                    <Animated.View entering={ZoomIn.springify().damping(12)}>
                        <Ionicons name="checkmark-circle" size={13} color={V4.red} />
                    </Animated.View>
                )}
                <Text style={[styles.cellLabel, state !== 'next' && styles.cellLabelOn]}>{label}</Text>
            </View>
        </View>
    );
}

function StepProgress({ current }: { current: number }) {
    return (
        <View style={styles.progress}>
            {STEPS.map((label, i) => (
                <StepCell key={label} label={label} state={i < current ? 'done' : i === current ? 'now' : 'next'} />
            ))}
        </View>
    );
}

interface CreateGoalViewProps {
    title: string;
    setTitle: (text: string) => void;
    category: string;
    setCategory: (val: string) => void;
    categories: string[];
    startDate: Date | null;
    setStartDate: (date: Date) => void;
    targetDate: Date | null;
    setTargetDate: (date: Date) => void;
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
    loadingCandidates: boolean;
    step: string;
    goal: any;
    candidates: any[];
    additionalQuestions: any[];
    additionalAnswers: Record<string, string>;

    validation: any;
    validating: boolean;
    handleValidateGoal: () => void;
    applyRefinedGoal: () => void;
    proceedToSurvey: () => void;

    handleSelectAnswer: (id: string, opt: string) => void;
    handleNextToSurvey: () => void;
    handleNextToAdditional: () => void;
    handleCreate: () => void;
    handleSelectCandidates: (candidateGroupId: number) => Promise<void>;
    handleRegenerateCandidates: () => Promise<void>;
    handleBackToInput: () => void;
    handleBackToSurvey: () => void;
}

export default function CreateGoalView(props: CreateGoalViewProps) {
    const [showStartDatePicker, setShowStartDatePicker] = useState(false);
    const [showTargetDatePicker, setShowTargetDatePicker] = useState(false);

    const renderStep = () => {
        switch (props.step) {
            case 'validate':
                return (
                    <GoalValidateStep
                        validation={props.validation}
                        title={props.title}
                        setTitle={props.setTitle}
                        applyRefinedGoal={props.applyRefinedGoal}
                        handleBack={props.handleBackToInput}
                        handleNext={props.proceedToSurvey}
                    />
                );
            case 'survey':
                return (
                    <GoalSurveyStep
                        title={props.title}
                        startDate={props.startDate}
                        targetDate={props.targetDate}
                        lifestyle={props.lifestyle}
                        setLifestyle={props.setLifestyle}
                        availableTime={props.availableTime}
                        setAvailableTime={props.setAvailableTime}
                        hardTime={props.hardTime}
                        setHardTime={props.setHardTime}
                        experienceLevel={props.experienceLevel}
                        setExperienceLevel={props.setExperienceLevel}
                        pastAttempt={props.pastAttempt}
                        setPastAttempt={props.setPastAttempt}
                        motivation={props.motivation}
                        setMotivation={props.setMotivation}
                        userContext={props.userContext}
                        setUserContext={props.setUserContext}
                        loading={props.loading}
                        loadingAdditional={props.loadingAdditional}
                        handleBack={props.handleBackToInput}
                        handleNext={props.handleNextToAdditional}
                    />
                );
            case 'additional':
            case 'generating':
                return (
                    <GoalAdditionalStep
                        title={props.title}
                        additionalQuestions={props.additionalQuestions}
                        additionalAnswers={props.additionalAnswers}
                        handleSelectAnswer={props.handleSelectAnswer}
                        loading={props.loading}
                        loadingAdditional={props.loadingAdditional}
                        handleBack={props.handleBackToSurvey}
                        handleCreate={props.handleCreate}
                    />
                );
            case 'done':
                return (
                    <GoalResultStep
                        goal={props.goal}
                        candidates={props.candidates}
                        loadingCandidates={props.loadingCandidates}
                        handleSelectCandidates={props.handleSelectCandidates}
                        handleRegenerate={props.handleRegenerateCandidates}
                        handleBack={props.handleBackToInput}
                        userContext={props.userContext}
                        onComplete={() => router.replace('/main/MainScreen')}
                    />
                );
            default:
                return (
                    <GoalInputStep
                        title={props.title}
                        setTitle={props.setTitle}
                        category={props.category}
                        setCategory={props.setCategory}
                        categories={props.categories}
                        startDate={props.startDate}
                        setStartDate={props.setStartDate}
                        targetDate={props.targetDate}
                        setTargetDate={props.setTargetDate}
                        showStartDatePicker={showStartDatePicker}
                        setShowStartDatePicker={setShowStartDatePicker}
                        showTargetDatePicker={showTargetDatePicker}
                        setShowTargetDatePicker={setShowTargetDatePicker}
                        handleNext={props.handleValidateGoal}
                        loading={props.validating}
                        onClose={() => router.back()}
                    />
                );
        }
    };

    const current = stepIndex(props.step);

    // 위쪽 뒤로가기는 앞 단계로 돌아간다 — 흐름을 통째로 나가면 답한 내용이 사라진다
    const back = () => {
        if (props.loading || props.step === 'generating') return;
        if (props.step === 'validate' || props.step === 'survey') props.handleBackToInput();
        else if (props.step === 'additional') props.handleBackToSurvey();
        else router.back();
    };

    return (
        <Screen
            showBack
            onBack={back}
            eyebrow={`${current + 1} / ${STEPS.length} 단계`}
            title={STEP_TITLES[current]}
        >
            <StepProgress current={current} />
            <Animated.View key={props.step} entering={FadeIn.duration(220)}>
                {renderStep()}
            </Animated.View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    progress: { flexDirection: 'row', gap: 6, marginTop: -6, marginBottom: 6 },
    cell: { flex: 1, gap: 6 },
    track: { height: 4, borderRadius: R4.full, backgroundColor: V4.surface2, overflow: 'hidden' },
    fill: { flex: 1, backgroundColor: V4.red, borderRadius: R4.full, transformOrigin: 'left' },
    cellLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    cellLabel: { ...T.caption, fontSize: 11, color: V4.ink4 },
    cellLabelOn: { color: V4.ink },
});
