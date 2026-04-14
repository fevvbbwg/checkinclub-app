import { useState } from 'react';
import { router } from 'expo-router';
import { Alert } from 'react-native';

export const useCrewJoin = () => {
    const crewInfo = {
        title: '아침 6시 기상 100일 챌린지',
        category: '생활습관',
        duration: '100일',
        memberCount: 45,
        desc: '매일 아침 6시에 일어나서 하루를 시작하는 사람들의 모임입니다.',
    };

    const [level, setLevel] = useState('');
    const [commitment, setCommitment] = useState('');

    const handleBack = () => {
        router.back();
    };

    const handleJoinSubmit = () => {
        if (!level || !commitment) {
            Alert.alert('알림', '질문에 모두 답변해주세요.');
            return;
        }

        Alert.alert('가입 완료', `'${crewInfo.title}' 크루에 참여했습니다.`);

        router.replace({
            pathname: '/Crew/MyCrewScreen' as never,
            params: {
                id: 8888,
                title: crewInfo.title,
                desc: crewInfo.desc,
                isNew: 'true',
            } as never,
        });
    };

    return {
        crewInfo,
        level,
        setLevel,
        commitment,
        setCommitment,
        handleBack,
        handleJoinSubmit,
    };
};
