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

    const handleJoinCrew = (crewId: number) => {
        console.log(`${crewId}번 크루 가입 화면으로 이동!`);
        router.push('/Crew/CrewJoinScreen');
    };

    const handleCreateCrew = () => {
        router.push('/Crew/CreateCrewScreen');
    };

    return {
        activeTab,
        setActiveTab,
        searchKeyword,
        setSearchKeyword,
        handleJoinCrew,
        handleCreateCrew,
    };
};
