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

        console.log(`${crewId}번 크루 가입 요청`);
    };

    const moveToHome = () => router.replace('/main/MainScreen');
    const moveToCrew = () => router.replace('/Crew/FindCrewScreen');

    return {
        activeTab,
        setActiveTab,
        searchKeyword,
        setSearchKeyword,
        handleJoinCrew,
        moveToHome,
        moveToCrew,
    };
};
