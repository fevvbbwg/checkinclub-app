import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import crewService from '@services/CrewService';

export const useCrewPreview = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const crewId = Number(params.id);

    const [crewDetail, setCrewDetail] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCrewDetail = async () => {
            if (!crewId || Number.isNaN(crewId)) {
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                const data = await crewService.getCrewDetail(crewId);
                setCrewDetail(data);
            } catch (error) {
                console.error('크루 미리보기 조회 실패:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchCrewDetail();
    }, [crewId]);

    const handleGoBack = () => {
        router.back();
    };

    const handleJoinCrew = () => {
        if (!crewId || Number.isNaN(crewId)) return;

        router.push({
            pathname: '/crew/CrewJoinScreen',
            params: { id: String(crewId) },
        });
    };

    return {
        loading,
        crewDetail,
        actions: {
            handleGoBack,
            handleJoinCrew,
        },
    };
};
