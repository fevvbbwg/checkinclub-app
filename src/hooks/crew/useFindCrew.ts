import { useState, useEffect } from 'react';

export const useFindCrew = () => {

    const [activeTab, setActiveTab] = useState<'my' | 'find'>('my');
    const [searchKeyword, setSearchKeyword] = useState('');

    useEffect(() => {
        if (activeTab === 'find') {
            // 추천 크루 통신
        } else {
            // 내 크루 통신
        }
    }, [activeTab]);

    const handleJoinCrew = (crewId: number) => {
        console.log(`${crewId}번 크루 가입 요청`);
    };

    return {
        activeTab,
        setActiveTab,
        searchKeyword,
        setSearchKeyword,
        handleJoinCrew,
    };
};
