import { useState, useEffect } from 'react';
import { router } from 'expo-router';

export const useFindCrew = () => {
    const [activeTab, setActiveTab] = useState<'my' | 'find'>('my');
    const [searchKeyword, setSearchKeyword] = useState('');

    useEffect(() => {
        if (activeTab === 'find') {

        } else {

        }
    }, [activeTab]);

    const handleCrewPress = (crewId: number) => {
        if (activeTab === 'my') {
            console.log(`${crewId}번 내 크루 화면으로 이동!`);

            router.push({
                pathname: '/crew/MyCrewScreen',
                params: { id: crewId }
            });
        } else {
            console.log(`${crewId}번 크루 가입 화면으로 이동!`);
            router.push({
                pathname: '/crew/CrewJoinScreen',
                params: { id: crewId }
            });
        }
    };

    const handleCreateCrew = () => {
        router.push('/crew/CreateCrewScreen');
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
