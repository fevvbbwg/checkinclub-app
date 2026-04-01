import actionService from '@services/ActionService';
import checkInService from '@services/checkinService';

import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { ActionDetail } from '../../types/goal';

export const useActionDetail = (actionId: number) => {

    const [detail, setDetail] = useState<ActionDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [checkInNote, setCheckInNote] = useState('');
    const [checkInPhoto, setCheckInPhoto] = useState<string | null>(null);
    const [checkingIn, setCheckingIn] = useState(false);

    const loadDetail = useCallback(async () => {
        try {
            setLoading(true);
            const data = await actionService.getActionDetail(actionId);
            setDetail(data);
        } catch (error: any) {
            Alert.alert('오류', '액션 정보를 불러오지 못했어요');
        } finally {
            setLoading(false);
        }
    }, [actionId]);

    useFocusEffect(
        useCallback(() => {
            loadDetail();
        }, [loadDetail])
    );

    const handleCheckInPress = () => {
        setCheckInNote('');
        setCheckInPhoto(null);
        setModalVisible(true);
    };

    const handlePhotoPress = () => {
        Alert.alert('인증 사진', '사진을 어떻게 추가할까요?', [
            { text: '카메라로 촬영', onPress: handleTakePhoto },
            { text: '갤러리에서 선택', onPress: handlePickPhoto },
            { text: '취소', style: 'cancel' },
        ]);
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
        if (!result.canceled) setCheckInPhoto(result.assets[0].uri);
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
        if (!result.canceled) setCheckInPhoto(result.assets[0].uri);
    };


    const handleCheckInSubmit = async () => {
        if (!detail) return;
        setCheckingIn(true);
        try {
            const result = await checkInService.checkInWithPhoto(
                detail.actionId,
                checkInNote,
                checkInPhoto
            );

            setModalVisible(false);
            setCheckInNote('');
            setCheckInPhoto(null);

            Alert.alert(
                '완주!',
                `${result.aiFeedback}\n\n최고기록: ${result.currentStreak}일 연속 완주!\n+${result.distanceEarned}km 획득!`,
                [{ text: '계속 달리기!', onPress: loadDetail }]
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
        setCheckInNote('');
        setCheckInPhoto(null);
    };

    return {
        detail,
        loading,
        loadDetail,
        modalVisible,
        checkInNote, setCheckInNote,
        checkInPhoto,
        checkingIn,
        handleCheckInPress,
        handleCheckInSubmit,
        handleModalClose,
        handlePhotoPress,
    };
};