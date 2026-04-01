import dashboardService from '@services/DashboardService';
import checkInService from '@services/checkinService';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { DashboardResponse, TodayAction } from '../../types/goal';

export const useMain = () => {
    const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [checkingInId, setCheckingInId] = useState<number | null>(null);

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
            const data = await dashboardService.getDashboard();
            setDashboard(data);
        } catch (error: any) {
            Alert.alert('오류', '데이터를 불러오지 못했어요');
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
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('권한 필요', '사진 접근 권한이 필요');
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.7,
        });
        if (!result.canceled) {
            setCheckInPhoto(result.assets[0].uri);
        }
    };

    const handleTakePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('권한 필요', '카메라 접근 권한이 필요');
            return;
        }
        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.7,
        });
        if (!result.canceled) {
            setCheckInPhoto(result.assets[0].uri);
        }
    };

    const handlePhotoPress = () => {
        Alert.alert(
            '인증 사진',
            '사진을 어떻게 추가할까요?',
            [
                { text: '카메라로 촬영', onPress: handleTakePhoto },
                { text: '갤러리에서 선택', onPress: handlePickPhoto },
                { text: '취소', style: 'cancel' },
            ]
        );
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
                '완주!',
                `${result.aiFeedback}\n\n최고기록: ${result.currentStreak}일 연속 완주!\n+${result.distanceEarned}km 획득!`,
                [{ text: '계속 달리기!', onPress: loadDashboard }]
            );
        } catch (error: any) {
            const msg =
                error.response?.data?.message || '체크인 중 오류가 발생했어요';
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
        `${Math.min(Number(percentage), 100)}%` as any;

    const completionPercent =
        dashboard && dashboard.todayTotalCount > 0
            ? Math.round(
                (dashboard.todayCompletedCount / dashboard.todayTotalCount) * 100
            )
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
        checkInNote, setCheckInNote,
        checkInPhoto,
        checkingIn,
        handleCheckInPress,
        handleCheckInSubmit,
        handleModalClose,
        handlePhotoPress,
    };
};