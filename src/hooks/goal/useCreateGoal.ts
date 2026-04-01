import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import actionService from '../../services/ActionService';
import goalService from '../../services/goalService';
import { ActionResponse, GoalResponse } from '../../types/goal';

export const useCreateGoal = () => {
    const [title, setTitle] = useState('');
    const [userContext, setUserContext] = useState('');
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState<'input' | 'generating' | 'done'>('input');
    const [goal, setGoal] = useState<GoalResponse | null>(null);
    const [actions, setActions] = useState<ActionResponse[]>([]);

    const handleCreate = async () => {
        if (!title.trim()) {
            Alert.alert('목표를 입력해주세요!');
            return;
        }
        setLoading(true);
        setStep('generating');
        try {
            const createdGoal = await goalService.createGoal({
                title: title.trim(),
                userContext: userContext.trim() || '정보 없음',
            });
            setGoal(createdGoal);
            const createdActions = await actionService.generateActions(createdGoal.goalId);
            setActions(createdActions);

            setStep('done');
        } catch (error: any) {
            const msg = error.response?.data?.message || 'AI 분석 중 오류가 발생했어요';
            Alert.alert('오류', msg);
            setStep('input');
        } finally {
            setLoading(false);
        }
    };

    const handleConfirm = () => {
        router.replace('/main/MainScreen');
    };

    return {
        title, setTitle,
        userContext, setUserContext,
        loading, step,
        goal, actions,
        handleCreate, handleConfirm,
    };
};