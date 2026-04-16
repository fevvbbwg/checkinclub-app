import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import crewService from '@/services/CrewService';

export type TabType = 'dashboard' | 'feed' | 'member' | 'analysis' | 'profile';

export const useMyCrew = () => {
    const params = useLocalSearchParams();
    const router = useRouter();

    const crewId = Number(params.id);

    const [activeTab, setActiveTab] = useState<TabType>('dashboard');
    const [crewDetail, setCrewDetail] = useState<any>(null);
    const [realMembers, setRealMembers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCrewDetail = async () => {
            if (!crewId) return;

            setLoading(true);
            try {
                const [detail, membersData] = await Promise.all([
                    crewService.getCrewDetail(crewId),
                    crewService.getCrewMembers(crewId)
                ]);
                setCrewDetail(detail);
                setRealMembers(membersData);
            } catch (error) {
                console.error('크루 상세 조회 실패:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchCrewDetail();
    }, [crewId]);

    const crewInfo = {
        title: crewDetail?.name || '로딩 중...',
        description: crewDetail?.description || '설명을 불러오는 중입니다.',
        rule: '매일 오전 6시~8시, 1개 이상 Action 인증',
        myName: '단추',
        myLevel: 'Lv.3',
        consecutiveDays: 0,
        coverImageUrl: crewDetail?.coverImageUrl,
    };

    const memberProgress = crewDetail?.members || [
        { id: 1, name: '나', progress: 0, isMe: true },
    ];

    const myActions =
        crewDetail?.actions?.map((action: any) => ({
            id: action.id,
            title: action.title,
            desc: action.description ?? '',
        })) || [];

    const members = realMembers.map((member: any) => ({
        id: member.userId,
        name: member.nickname || member.username,
        role: member.role,
        profileImageUrl: member.profileImageUrl,
    }));

    const feeds = crewDetail?.feeds || [];
    const myCheckIns = crewDetail?.myCheckIns || [];

    const handleGoToSettings = () => {
        router.push({
            pathname: '/crew/CrewSettingScreen',
            params: { id: String(crewId) },
        });
    };

    return {
        crewId,
        activeTab,
        setActiveTab,
        crewInfo,
        memberProgress,
        myActions,
        members,
        feeds,
        myCheckIns,
        loading,
        handleGoToSettings,
    };
};