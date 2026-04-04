import { useState } from 'react';
import { router } from 'expo-router';
import { Alert } from 'react-native';

export const useCrewJoin = () => {

    const crewInfo = {
        title: "아침 6시 기상 100일 챌린지",
        category: "생활습관",
        duration: "100일",
        memberCount: 45,
        desc: "매일 아침 6시에 일어나서 하루를 시작하는 사람들의 모임입니다. 미라클 모닝 함께해요!"
    };

    const [level, setLevel] = useState(''); // 나의 현재 수준
    const [commitment, setCommitment] = useState(''); // 나의 각오/참여도

    const handleBack = () => {
        router.back();
    };

    const handleJoinSubmit = () => {
        if (!level || !commitment) {
            Alert.alert('알림', 'AI 코치의 완벽한 분석을 위해 설문을 모두 완료해주세요!');
            return;
        }

        console.log('--- 크루 가입 및 사전 설문 데이터 ---');
        console.log({ crewTitle: crewInfo.title, level, commitment });

        // TODO: [백엔드 연동] 크루 가입 요청 API 호출

        Alert.alert(
            '가입 완료 🎉',
            `'${crewInfo.title}' 경주단에 합류했습니다!\n이제 레이서님의 맞춤 행동을 설계해 볼까요?`
        );

        router.replace('/Crew/ActionSetupScreen');
    };

    return {
        crewInfo,
        level, setLevel,
        commitment, setCommitment,
        handleBack,
        handleJoinSubmit,
    };
};
