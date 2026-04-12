import { useState } from 'react';
// 🔥 useRouter 추가
import { useLocalSearchParams, useRouter } from 'expo-router';

export type TabType = 'dashboard' | 'feed' | 'member' | 'analysis' | 'profile';

export const useMyCrew = () => {

    const params = useLocalSearchParams();
    const router = useRouter(); // 🔥 라우터 선언
    const crewId = Number(params.id) || 1;

    const [activeTab, setActiveTab] = useState<TabType>('dashboard');

    const displayTitle = params.title ? String(params.title) : '새벽 코딩 경주단';
    const displayDesc = params.desc ? String(params.desc) : '매일 아침을 여는 얼리버드 개발자 모임';
    const isNewCrew = params.isNew === 'true';

    // 3. 화면 상단에 그릴 크루 정보 (동적 반영)
    const crewInfo = {
        title: displayTitle,
        description: displayDesc,
        rule: '매일 오전 6시~8시, 1개 이상 Action 인증',
        myName: '단추',
        myLevel: 'Lv.3',
        consecutiveDays: isNewCrew ? 0 : 7,
        myProgress: isNewCrew ? 0 : 75,
    };

    const memberProgress = [
        { id: 1, name: '나', progress: isNewCrew ? 0 : 75, isMe: true },
        { id: 2, name: '철수', progress: 40, isMe: false },
        { id: 3, name: '영희', progress: 90, isMe: false },
        { id: 4, name: '민수', progress: 20, isMe: false },
    ];

    const myActions = [
        { id: 1, title: '알고리즘 1문제', desc: '백준 실버 이상 풀기' },
        { id: 2, title: 'React Native', desc: '강의 1강 수강하기' },
    ];

    const members = Array.from({ length: 6 }).map((_, i) => ({
        id: i + 1,
        name: `멤버 ${i + 1}`,
    }));

    const handleGoToSettings = () => {
        router.push('/crew/CrewSettingScreen');
    };

    return {
        crewId,
        activeTab,
        setActiveTab,
        crewInfo,
        memberProgress,
        myActions,
        members,
        handleGoToSettings,
    };
};
