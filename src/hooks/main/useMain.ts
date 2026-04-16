import homeService from '@services/HomeService';
import checkInService from '@services/checkinService';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { DashboardResponse, TodayTask } from '../../types/goal';

export const useMain = () => {
    const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
    const [loading, setLoading] = useState(true);

    const [modalVisible, setModalVisible] = useState(false);
    const [selectedTask, setSelectedTask] = useState<TodayTask | null>(null);

    const [checkInNote, setCheckInNote] = useState('');
    const [checkInPhoto, setCheckInPhoto] = useState<string | null>(null);
    const [valueReported, setValueReported] = useState('');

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
        } catch (error: any) {
            console.log('home load error', error);
            console.log('home load error response', error?.response?.data);
            Alert.alert(
                '오류',
                error?.response?.data?.message || '대시보드 데이터를 불러오지 못했습니다.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadDashboard();
        }, [loadDashboard])
    );

    const resetCheckInForm = () => {
        setSelectedTask(null);
        setCheckInNote('');
        setCheckInPhoto(null);
        setValueReported('');
    };

    const handleCheckInPress = (task: TodayTask) => {
        console.log('handleCheckInPress', task);
        setSelectedTask(task);
        setCheckInNote('');
        setCheckInPhoto(null);
        setValueReported('');
        setModalVisible(true);
    };

    const handlePickPhoto = async () => {
        try {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert('권한 필요', '사진 접근 권한이 필요해요');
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
        } catch (error) {
            console.error('갤러리 이미지 선택 실패', error);
            Alert.alert('오류', '사진을 불러오지 못했어요.');
        }
    };

    const handleTakePhoto = async () => {
        try {
            const { status } = await ImagePicker.requestCameraPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert('권한 필요', '카메라 접근 권한이 필요해요');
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
        } catch (error) {
            console.error('카메라 촬영 실패', error);
            Alert.alert('오류', '사진 촬영에 실패했어요.');
        }
    };

    const handlePhotoPress = () => {
        Alert.alert('인증 사진', '사진을 어떻게 추가할까요?', [
            { text: '카메라로 촬영', onPress: handleTakePhoto },
            { text: '갤러리에서 선택', onPress: handlePickPhoto },
            { text: '취소', style: 'cancel' },
        ]);
    };

    const handleCheckInSubmit = async () => {
        if (!selectedTask) return;

        const method = selectedTask.verificationMethod;

        const requiresPhoto =
            method === 'PHOTO_ONLY' ||
            method === 'PHOTO_TEXT' ||
            method === 'NUMERIC_PHOTO';

        const requiresText =
            method === 'TEXT_ONLY' ||
            method === 'PHOTO_TEXT';

        const requiresNumeric =
            method === 'NUMERIC_ONLY' ||
            method === 'NUMERIC_PHOTO';

        if (requiresPhoto && !checkInPhoto) {
            Alert.alert('입력 필요', '인증 사진을 추가해 주세요.');
            return;
        }

        if (requiresText && !checkInNote.trim()) {
            Alert.alert('입력 필요', '오늘 기록을 입력해 주세요.');
            return;
        }

        if (
            requiresNumeric &&
            (!valueReported.trim() || Number.isNaN(Number(valueReported)))
        ) {
            Alert.alert('입력 필요', '올바른 측정값을 입력해 주세요.');
            return;
        }

        setCheckingIn(true);

        try {
            const parsedValue = requiresNumeric ? Number(valueReported) : undefined;

            const result = await checkInService.checkInWithPhoto(
                selectedTask.taskId,
                checkInNote,
                checkInPhoto,
                parsedValue
            );

            setModalVisible(false);
            resetCheckInForm();

            Alert.alert(
                '완주!',
                `${result.aiFeedback}\n\n현재 ${result.currentStreak}일 연속 완주 중!\n+${result.distanceEarned}km 획득!`,
                [{ text: '계속 달리기!', onPress: loadDashboard }]
            );
        } catch (error: any) {
            console.log('checkin error', error);
            console.log('checkin error response', error?.response?.data);

            const msg =
                error?.response?.data?.message || '체크인 중 오류가 발생했어요';
            Alert.alert('알림', msg);
        } finally {
            setCheckingIn(false);
        }
    };

    const handleModalClose = () => {
        if (checkingIn) return;
        setModalVisible(false);
        resetCheckInForm();
    };

    const moveToCreateGoal = () => router.push('/goal/create/CreateGoalScreen');

    const getGaugeWidth = (percentage: number) =>
        `${Math.min(Number(percentage), 100)}%` as `${number}%`;

    const todayTasks: TodayTask[] = dashboard?.todayTasks ?? [];
    const completedCount = todayTasks.filter(
        (task) => task.status === 'COMPLETED'
    ).length;
    const totalCount = todayTasks.length;

    const completionPercent =
        totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return {
        currentDate,
        dashboard,
        loading,
        completionPercent,
        loadDashboard,
        getGaugeWidth,
        moveToCreateGoal,

        modalVisible,
        selectedTask,

        checkInNote,
        setCheckInNote,

        valueReported,
        setValueReported,

        checkInPhoto,
        checkingIn,

        handleCheckInPress,
        handleCheckInSubmit,
        handleModalClose,
        handlePhotoPress,
    };
};