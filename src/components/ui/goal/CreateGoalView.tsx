import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Spacing } from '@/constants/theme';
import { router } from 'expo-router';

import GoalInputStep from './steps/GoalInputStep';
import GoalSurveyStep from './steps/GoalSurveyStep';
import GoalAdditionalStep from './steps/GoalAdditionalStep';
import GoalResultStep from './steps/GoalResultStep';

interface CreateGoalViewProps {
    title: string;
    setTitle: (text: string) => void;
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
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    const [showStartDatePicker, setShowStartDatePicker] = useState(false);
    const [showTargetDatePicker, setShowTargetDatePicker] = useState(false);

    const renderStep = () => {
        switch (props.step) {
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
                    />
                );
            default:
                return (
                    <GoalInputStep
                        title={props.title}
                        setTitle={props.setTitle}
                        startDate={props.startDate}
                        setStartDate={props.setStartDate}
                        targetDate={props.targetDate}
                        setTargetDate={props.setTargetDate}
                        showStartDatePicker={showStartDatePicker}
                        setShowStartDatePicker={setShowStartDatePicker}
                        showTargetDatePicker={showTargetDatePicker}
                        setShowTargetDatePicker={setShowTargetDatePicker}
                        handleNext={props.handleNextToSurvey}
                        onClose={() => router.back()}
                    />
                );
        }
    };

    return (
        <SafeAreaView style={S.screen}>
            <ScrollView contentContainerStyle={styles.content}>
                {renderStep()}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    content: {
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.xl,
        paddingBottom: 120,
    },
});
