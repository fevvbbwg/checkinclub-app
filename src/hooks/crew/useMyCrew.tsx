import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import crewService from '@/services/CrewService'; // 서비스 경로 확인

export type TabType = 'dashboard' | 'feed' | 'member' | 'analysis' | 'profile';

export const useMyCrew = () => {
    const params = useLocalSearchParams();
    const router = useRouter();

    // 1. 전달받은 crewId 확인
    const crewId = Number(params.id);

    // 2. 상태(State) 관리
    const [activeTab, setActiveTab] = useState<TabType>('dashboard');
    const [crewDetail, setCrewDetail] = useState<any>(null); // 서버 데이터를 담을 곳
    const [loading, setLoading] = useState(true);

    // 3. 서버에서 상세 데이터 로드
    useEffect(() => {
        const fetchCrewDetail = async () => {
            if (!crewId) return;

            setLoading(true);
            try {
                // 백엔드 API 호출: GET /api/query/crews/{crewId}
                const data = await crewService.getCrewDetail(crewId);
                setCrewDetail(data);
            } catch (error) {
                console.error("크루 상세 조회 실패:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCrewDetail();
    }, [crewId]);

    // 4. 화면에 뿌려줄 정보 정리
    const crewInfo = {
        title: crewDetail?.name || '로딩 중...',
        description: crewDetail?.description || '설명을 불러오는 중입니다.',
        rule: '매일 오전 6시~8시, 1개 이상 Action 인증',
        currentMembers: crewDetail?.currentMembersCount || 0,
        maxMembers: crewDetail?.maxMembers || 0,
        trackTheme: crewDetail?.trackTheme || '기본',
        myName: '단추',
        myLevel: 'Lv.3',
        consecutiveDays: 0,
        myProgress: 0,
    };

    const memberProgress = crewDetail?.members || [
        { id: 1, name: '나', progress: 0, isMe: true },
    ];

    const myActions = crewDetail?.actions || [];
    const members = crewDetail?.members || [];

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
        loading,
        handleGoToSettings,
    };
};
