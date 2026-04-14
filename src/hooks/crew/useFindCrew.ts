import { useEffect, useState } from 'react';
import { router } from 'expo-router';

export const useFindCrew = () => {
    const [activeTab, setActiveTab] = useState<'my' | 'find'>('my');
    const [searchKeyword, setSearchKeyword] = useState('');

    useEffect(() => {
        if (activeTab === 'find') {
            return;
        }
    }, [activeTab]);

    const handleCrewPress = (crewId: number) => {
        if (activeTab === 'my') {
            router.push({
                pathname: '/Crew/MyCrewScreen' as never,
                params: { id: crewId } as never,
            });
            return;
        }

        router.push({
            pathname: '/Crew/CrewJoinScreen' as never,
            params: { id: crewId } as never,
        });
    };

    const handleCreateCrew = () => {
        router.push('/Crew/CreateCrewScreen' as never);
    };

    return {
        activeTab,
        setActiveTab,
        searchKeyword,
        setSearchKeyword,
        handleCrewPress,
        handleCreateCrew,
    };
};
