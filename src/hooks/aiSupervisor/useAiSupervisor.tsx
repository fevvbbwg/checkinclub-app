import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { AIRecommendationResponse } from '../../types/goal';
import aiSupervisorService from "@services/AiSupervisorService";

export const useAIRecommendation = () => {

    const [recommendations, setRecommendations] = useState<AIRecommendationResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<number | null>(null);

    const loadRecommendations = useCallback(async () => {
        try {
            setLoading(true);
            const data = await aiSupervisorService.getPendingRecommendations();
            setRecommendations(data);
        } catch (error: any) {
            Alert.alert('오류', '추천 목록을 불러오지 못했어요');
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadRecommendations();
        }, [loadRecommendations])
    );

    const handleApprove = async (recommendationId: number, title: string) => {
        Alert.alert(
            '액션 재설계 승인',
            `"${title}"\n\n이 액션으로 재설계할까요?\n기존 액션은 비활성화돼요.`,
            [
                { text: '취소', style: 'cancel' },
                {
                    text: '승인하기',
                    onPress: async () => {
                        setProcessingId(recommendationId);
                        try {
                            await aiSupervisorService.approveRecommendation(recommendationId);
                            Alert.alert(
                                ' 재설계 완료!',
                                '새로운 액션이 추가됐어요. 오늘부터 바로 시작해봐요!',
                                [{ text: '확인', onPress: loadRecommendations }]
                            );
                        } catch (error: any) {
                            Alert.alert('오류', '승인 처리 중 오류가 발생했어요');
                        } finally {
                            setProcessingId(null);
                        }
                    },
                },
            ]
        );
    };

    const handleReject = async (recommendationId: number) => {
        Alert.alert(
            '❌ 추천 거절',
            '이 추천을 거절할까요?\n기존 액션이 그대로 유지돼요.',
            [
                { text: '취소', style: 'cancel' },
                {
                    text: '거절하기',
                    style: 'destructive',
                    onPress: async () => {
                        setProcessingId(recommendationId);
                        try {
                            await aiSupervisorService.rejectRecommendation(recommendationId);
                            Alert.alert(
                                '알림',
                                '추천을 거절했어요. 계속 화이팅!',
                                [{ text: '확인', onPress: loadRecommendations }]
                            );
                        } catch (error: any) {
                            Alert.alert('오류', '거절 처리 중 오류가 발생했어요');
                        } finally {
                            setProcessingId(null);
                        }
                    },
                },
            ]
        );
    };

    const moveToMain = () => router.replace('/main/MainScreen');

    return {
        recommendations,
        loading,
        processingId,
        loadRecommendations,
        handleApprove,
        handleReject,
        moveToMain,
    };
};