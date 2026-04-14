import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import crewService, { CrewMyListResponse } from '@services/CrewService';

export const useFindCrew = () => {
    const [activeTab, setActiveTab] = useState<'my' | 'find'>('my');
    const [searchKeyword, setSearchKeyword] = useState('');
    const [crews, setCrews] = useState<CrewMyListResponse[]>([]); // 실데이터 저장
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchCrews = async () => {
            setLoading(true);
            try {
                const data = await crewService.getMyCrews();
                setCrews(data);
            } catch (error) {
                console.error("크루 로드 실패:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCrews();
    }, [activeTab]);

    const handleCrewPress = (crewId: number) => {
        if (activeTab === 'my') {
            router.push({
                pathname: '/crew/MyCrewScreen' as never,
                params: { id: crewId } as never,
            });
            return;
        }

        router.push({
            pathname: '/crew/CrewJoinScreen' as never,
            params: { id: crewId } as never,
        });
    };

    const handleCreateCrew = () => {
        router.push('/crew/CreateCrewScreen' as never);
    };

    return {
        activeTab,
        setActiveTab,
        searchKeyword,
        setSearchKeyword,
        handleCrewPress,
        handleCreateCrew,
        crews,
        loading,
    };
};
