import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import crewService, { CrewMyListResponse } from '@/services/CrewService';
import { Alert } from 'react-native';

type CrewTab = 'my' | 'find';

export const useFindCrew = () => {
    const router = useRouter();

    const [activeTab, setActiveTab] = useState<CrewTab>('my');
    const [crews, setCrews] = useState<CrewMyListResponse[]>([]);
    const [myJoinedCrews, setMyJoinedCrews] = useState<CrewMyListResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [inviteCode, setInviteCode] = useState('');

    const fetchMyJoinedCrews = useCallback(async () => {
        try {
            const joined = await crewService.getMyCrews();
            setMyJoinedCrews(Array.isArray(joined) ? joined : []);
        } catch (error) {
            console.error('내 가입 크루 조회 실패:', error);
            setMyJoinedCrews([]);
        }
    }, []);

    const fetchCrews = useCallback(async (tab: CrewTab = activeTab) => {
        setLoading(true);
        try {
            const data =
                tab === 'my'
                    ? await crewService.getMyCrews()
                    : await crewService.getAllCrews();

            setCrews(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('크루 목록 조회 실패:', error);
            setCrews([]);
        } finally {
            setLoading(false);
        }
    }, [activeTab]);

    useEffect(() => {
        fetchMyJoinedCrews();
    }, [fetchMyJoinedCrews]);

    useEffect(() => {
        fetchCrews();
    }, [fetchCrews]);

    const filteredCrews = useMemo(() => {
        if (!searchKeyword.trim()) return crews;

        const keyword = searchKeyword.toLowerCase();
        return crews.filter((crew) =>
            crew.crewName.toLowerCase().includes(keyword)
        );
    }, [crews, searchKeyword]);

    const handleCrewPress = (crewId: number) => {
        const isJoined = myJoinedCrews.some((crew) => crew.crewId === crewId);

        if (isJoined) {
            router.push({
                pathname: '/crew/MyCrewScreen',
                params: { id: String(crewId) },
            });
            return;
        }

        router.push({
            pathname: '/crew/CrewPreviewScreen',
            params: { id: String(crewId) },
        });
    };

    const handleCreateCrew = () => {
        router.push('/crew/CreateCrewScreen');
    };

    const handleJoinByInvite = async () => {
        if (!inviteCode.trim()) {
            Alert.alert('안내', '초대코드를 입력해주세요.');
            return;
        }

        try {
            await crewService.joinByInvite({
                inviteCode: inviteCode.trim(),
            });

            Alert.alert('가입 완료', '크루에 성공적으로 가입했어요.');
            setInviteCode('');
            setActiveTab('my');
            await fetchMyJoinedCrews();
            await fetchCrews('my');
        } catch (error) {
            console.error('초대코드 가입 실패:', error);
            Alert.alert('오류', '초대코드 가입에 실패했어요.');
        }
    };

    return {
        activeTab,
        setActiveTab,
        crews: filteredCrews,
        myJoinedCrews,
        loading,
        searchKeyword,
        setSearchKeyword,
        inviteCode,
        setInviteCode,
        handleJoinByInvite,
        handleCrewPress,
        handleCreateCrew,
    };
};
