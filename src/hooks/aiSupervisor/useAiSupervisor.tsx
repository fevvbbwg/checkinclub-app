import { useCallback, useState } from 'react';
import { router } from 'expo-router';
import { AIRecommendationResponse } from '../../types/goal';
import { AiRecommendationRequest } from '@/types/aiRecommendation';
import aiService from "@services/AiSupervisorService";

export const useAIRecommendation = () => {
    const [recommendations, setRecommendations] = useState<AIRecommendationResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [processingId, setProcessingId] = useState<number | null>(null);

    const loadPendingRecommendations = useCallback(async () => {
        try {
            setLoading(true);
            const result = await aiService.getPendingRecommendations();
            setRecommendations(result);
        } catch (error) {
            console.error('대기 중 AI 추천 조회 실패', error);
            setRecommendations([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const loadRecommendations = useCallback(async (payload: AiRecommendationRequest) => {
        try {
            setLoading(true);
            const result = await aiService.createRecommendations(payload);
            setRecommendations(result);
        } catch (error) {
            console.error('AI 추천 생성 실패', error);
            setRecommendations([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleApprove = useCallback(
        async (
            recommendationId: number,
            goalId?: number,
            recommendedTitle?: string,
            mode?: string
        ) => {
            try {
                setProcessingId(recommendationId);

                await aiService.approveRecommendation(recommendationId);

                setRecommendations((prev) =>
                    prev.filter((item) => item.recommendationId !== recommendationId)
                );

                console.log('AI 추천 승인 완료', recommendedTitle);

                if (mode === 'redesign' && goalId) {
                    router.replace({
                        pathname: '/goal/[goalId]/GoalFeedScreen',
                        params: {
                            goalId: String(goalId),
                            refreshed: 'true',
                        },
                    });
                    return;
                }

                router.replace({
                    pathname: '/main/MainScreen',
                    params: {
                        refreshed: 'true',
                    },
                });
            } catch (error) {
                console.error(' AI 추천 승인 실패', error);
            } finally {
                setProcessingId(null);
            }
        },
        []
    );

    const handleReject = useCallback(async (recommendationId: number) => {
        try {
            setProcessingId(recommendationId);

            await aiService.rejectRecommendation(recommendationId);

            setRecommendations((prev) =>
                prev.filter((item) => item.recommendationId !== recommendationId)
            );
        } catch (error) {
            console.error('AI 추천 거절 실패', error);
        } finally {
            setProcessingId(null);
        }
    }, []);

    const moveToMain = useCallback(() => {
        router.replace('/main/MainScreen');
    }, []);

    return {
        recommendations,
        loading,
        processingId,
        loadPendingRecommendations,
        loadRecommendations,
        handleApprove,
        handleReject,
        moveToMain,
    };
};