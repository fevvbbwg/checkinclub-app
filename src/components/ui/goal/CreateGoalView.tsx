import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import PixelIcon from '@components/pixel/PixelIcon';
import PageBackdrop from '@components/pixel/PageBackdrop';

import GoalInputStep from './steps/GoalInputStep';
import GoalValidateStep from './steps/GoalValidateStep';
import GoalSurveyStep from './steps/GoalSurveyStep';
import GoalAdditionalStep from './steps/GoalAdditionalStep';
import GoalResultStep from './steps/GoalResultStep2';
import GlassView from '@components/common/GlassView';
import NavyHeader from '@components/v3/NavyHeader';
import { Type, V3 } from '@/constants/v3';

const HC = { text: '#101B36', sub: '#6B7897', faint: '#9AA5BD', red: '#E8192C', purple: '#1E3F94' };

const STEPS = [
    { key: 'input', label: '목표', icon: 'flag' },
    { key: 'survey', label: '설문', icon: 'bulb' },
    { key: 'additional', label: 'AI 질문', icon: 'robot' },
    { key: 'done', label: '코스', icon: 'target' },
];

const STEP_TITLES = ['목표 정하기', '나에 대해 알려주기', 'AI 추가 질문', '코스 확인'];

function stepIndex(step: string) {
    if (step === 'survey') return 1;
    if (step === 'additional' || step === 'generating') return 2;
    if (step === 'done') return 3;
    return 0;
}

/** 네이비 밴드 안에 얹히는 4단계 인디케이터 */
function StepProgress({ current }: { current: number }) {
    return (
        <View style={styles.progress}>
            {STEPS.map((s, i) => {
                const active = i === current;
                const done = i < current;
                return (
                    <View key={s.key} style={styles.progStepWrap}>
                        <View style={styles.progStep}>
                            <View style={[styles.progDisc, active && styles.progDiscOn, done && styles.progDiscDone]}>
                                <PixelIcon
                                    name={done ? 'check' : s.icon}
                                    size={done ? 13 : 16}
                                    tint={done ? V3.navy700 : '#FFFFFF'}
                                />
                            </View>
                            <Text style={[styles.progLabel, (active || done) && styles.progLabelOn]}>{s.label}</Text>
                        </View>
                        {i < STEPS.length - 1 && <View style={[styles.progLine, done && styles.progLineOn]} />}
                    </View>
                );
            })}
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

    return (
        <View style={styles.screen}>
            <PageBackdrop scene="create" />
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <NavyHeader
                    showBack
                    onBack={() => router.back()}
                    eyebrow={`${current + 1} / ${STEPS.length} 단계`}
                    title={STEP_TITLES[current]}
                    showBell={false}
                />

                <View style={styles.body}>
                    {renderStep()}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: 'transparent' },
    content: { paddingBottom: 140 },
    body: { paddingHorizontal: 16, paddingTop: 16 },

    progress: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 20 },
    progStepWrap: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    progStep: { alignItems: 'center', width: 52 },
    progDisc: {
        width: 38, height: 38, borderRadius: 14,
        backgroundColor: 'rgba(255, 255, 255, 0.14)',
        borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.28)',
        alignItems: 'center', justifyContent: 'center',
    },
    progDiscOn: { backgroundColor: V3.red, borderColor: V3.red },
    progDiscDone: { backgroundColor: 'rgba(255, 255, 255, 0.92)', borderColor: 'rgba(255, 255, 255, 0.92)' },
    progLabel: { ...Type.pixel, color: V3.onNavyDim, marginTop: 6 },
    progLabelOn: { color: V3.onNavy },
    progLine: { flex: 1, height: 2, borderRadius: 1, backgroundColor: 'rgba(255, 255, 255, 0.22)', marginTop: 18, marginHorizontal: -2 },
    progLineOn: { backgroundColor: 'rgba(255, 255, 255, 0.82)' },
});
