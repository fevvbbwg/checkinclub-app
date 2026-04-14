import homeService from '@services/HomeService';
import checkInService from '@services/checkinService';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { DashboardResponse, TodayAction } from '../../types/goal';

export const useMain = () => {
    const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedAction, setSelectedAction] = useState<TodayAction | null>(null);
    const [checkInNote, setCheckInNote] = useState('');
    const [checkInPhoto, setCheckInPhoto] = useState<string | null>(null);
    const [checkingIn, setCheckingIn] = useState(false);
    const [currentDate, setCurrentDate] = useState('');

    useEffect(() => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        setCurrentDate(`${year}.${month}.${day}.`);
    }, []);

    const loadDashboard = useCallback(async () => {
        try {
            setLoading(true);
            const data = await homeService.getDashboard();
            setDashboard(data);
        } catch (error) {
            Alert.alert('오류', '대시보드 데이터를 불러오지 못했습니다.');
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadDashboard();
        }, [loadDashboard])
    );

    const handleCheckInPress = (action: TodayAction) => {
        setSelectedAction(action);
        setCheckInNote('');
        setCheckInPhoto(null);
        setModalVisible(true);
    };

    const handlePickPhoto = async () => {
        Alert.alert('사진 기능 비활성화', '현재는 이미지 선택 패키지가 없어 메모만으로 체크인할 수 있습니다.');
    };

    const handleTakePhoto = async () => {
        Alert.alert('사진 기능 비활성화', '현재는 카메라 패키지가 없어 메모만으로 체크인할 수 있습니다.');
    };

    const handlePhotoPress = () => {
        Alert.alert('인증 사진', '사진을 어떻게 추가할까요?', [
            { text: '카메라로 촬영', onPress: handleTakePhoto },
            { text: '갤러리에서 선택', onPress: handlePickPhoto },
            { text: '취소', style: 'cancel' },
        ]);
    };

    const handleCheckInSubmit = async () => {
        if (!selectedAction) return;
        setCheckingIn(true);
        try {
            const result = await checkInService.checkInWithPhoto(
                selectedAction.actionId,
                checkInNote,
                checkInPhoto
            );

            setModalVisible(false);
            setSelectedAction(null);
            setCheckInNote('');
            setCheckInPhoto(null);

            Alert.alert(
                '체크인 완료',
                `${result.aiFeedback}\n\n연속 기록: ${result.currentStreak}일\n+${result.distanceEarned}km 획득`,
                [{ text: '확인', onPress: loadDashboard }]
            );
        } catch (error: any) {
            const msg = error.response?.data?.message || '체크인 중 오류가 발생했습니다.';
            Alert.alert('알림', msg);
        } finally {
            setCheckingIn(false);
        }
    };

    const handleModalClose = () => {
        if (checkingIn) return;
        setModalVisible(false);
        setSelectedAction(null);
        setCheckInNote('');
        setCheckInPhoto(null);
    };

    const moveToCreateGoal = () => router.push('/goal/create/CreateGoalScreen');

    const getGaugeWidth = (percentage: number) =>
        `${Math.min(Number(percentage), 100)}%` as `${number}%`;

    const completionPercent =
        dashboard && dashboard.todayTotalCount > 0
            ? Math.round((dashboard.todayCompletedCount / dashboard.todayTotalCount) * 100)
            : 0;

    return {
        currentDate,
        dashboard,
        loading,
        completionPercent,
        loadDashboard,
        getGaugeWidth,
        moveToCreateGoal,
        modalVisible,
        selectedAction,
        checkInNote,
        setCheckInNote,
        checkInPhoto,
        checkingIn,
        handleCheckInPress,
        handleCheckInSubmit,
        handleModalClose,
        handlePhotoPress,
    };
};
