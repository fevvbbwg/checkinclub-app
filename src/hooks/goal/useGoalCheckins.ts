import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import goalService from '@services/goalService';
import { GoalCheckinsResponse } from '../../types/goal';

export const useGoalCheckins = (goalId: number) => {
    const [data, setData] = useState<GoalCheckinsResponse | null>(null);
    const [loading, setLoading] = useState(true);

    const loadData = useCallback(async () => {
        try {
            setLoading(true);
            const result = await goalService.getGoalCheckins(goalId);
            setData(result);
        } catch (error: any) {
            Alert.alert('오류', '목표별 체크인을 불러오지 못했어요');
        } finally {
            setLoading(false);
        }
    }, [goalId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    return {
        data,
        loading,
        loadData,
    };
};