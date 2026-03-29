import * as FileSystem from 'expo-file-system';
import { CheckInRequest, CheckInResponse } from '../types/goal';
import apiClient from './api';

const checkInService = {

    checkIn: async (
        actionId: number,
        data?: CheckInRequest
    ): Promise<CheckInResponse> => {
        const response = await apiClient.post(
            `/checkin/${actionId}/checkin`,
            data || {}
        );
        return response.data.data;
    },

    convertImageToBase64: async (localUri: string): Promise<string> => {
        try {
            const base64 = await FileSystem.readAsStringAsync(localUri, {
                encoding: FileSystem.EncodingType.Base64,
            });
            return `data:image/jpeg;base64,${base64}`;
        } catch (error) {
            console.error('이미지 변환 실패:', error);
            throw new Error('이미지 변환에 실패했어요');
        }
    },

    checkInWithPhoto: async (
        actionId: number,
        note?: string,
        photoUri?: string | null
    ): Promise<CheckInResponse> => {

        let proofImageUrl: string | undefined = undefined;

        if (photoUri) {
            try {
                proofImageUrl = await checkInService.convertImageToBase64(photoUri);
            } catch (error) {
                console.warn('사진 변환 실패, 사진 없이 진행:', error);
            }
        }
        return checkInService.checkIn(actionId, {
            note: note?.trim() || undefined,
            proofImageUrl,
        });
    },
};

export default checkInService;