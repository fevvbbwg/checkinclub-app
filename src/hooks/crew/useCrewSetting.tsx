import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

export const useCrewSettings = () => {
    const router = useRouter();

    // 1. 폼 상태 (입력값 관리)
    const [crewName, setCrewName] = useState('새벽 코딩 경주단');
    const [crewCategory, setCrewCategory] = useState('개발/코딩');
    const [crewDescription, setCrewDescription] = useState('매일 아침을 여는 얼리버드 개발자 모임');
    const [isPublic, setIsPublic] = useState(true);

    // 2. 멤버 리스트 상태 (추후 API 연동)
    const [members, setMembers] = useState([
        { id: 1, name: '단추', role: '리더', isMe: true }, // 본인
        { id: 2, name: '철수', role: '멤버', isMe: false },
        { id: 3, name: '영희', role: '멤버', isMe: false },
        { id: 4, name: '민수', role: '멤버', isMe: false },
    ]);

    // 3. 액션 함수들
    const handleGoBack = () => {
        router.back();
    };

    const handleUpdateCrewInfo = () => {
        // TODO: 서버로 데이터 전송 로직
        Alert.alert('알림', '크루 정보가 성공적으로 수정되었습니다.');
    };

    const handleKickMember = (memberId: number, memberName: string) => {
        Alert.alert(
            "멤버 강퇴",
            `${memberName}님을 정말 강퇴하시겠습니까?`,
            [
                { text: "취소", style: "cancel" },
                {
                    text: "강퇴",
                    style: "destructive",
                    onPress: () => {
                        // 선택된 멤버를 리스트에서 제거
                        setMembers(prev => prev.filter(m => m.id !== memberId));
                        Alert.alert('알림', `${memberName}님이 강퇴되었습니다.`);
                    }
                }
            ]
        );
    };

    const handleDeleteCrew = () => {
        Alert.alert(
            "크루 삭제",
            "정말 크루를 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.",
            [
                { text: "취소", style: "cancel" },
                {
                    text: "삭제",
                    style: "destructive",
                    onPress: () => {
                        Alert.alert('알림', '크루가 삭제되었습니다.');
                        router.replace('/');
                    }
                }
            ]
        );
    };

    return {
        formState: {
            crewName, setCrewName,
            crewCategory, setCrewCategory,
            crewDescription, setCrewDescription,
            isPublic, setIsPublic,
        },
        members,
        actions: {
            handleGoBack,
            handleUpdateCrewInfo,
            handleKickMember,
            handleDeleteCrew,
        }
    };
};
