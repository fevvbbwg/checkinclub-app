import * as FileSystem from 'expo-file-system';
import { CheckInFeedItem, CheckInRequest, CheckInResponse } from '../types/goal';
import apiClient from './api';

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

interface UploadImageResponse {
    imageUrl: string;
    originalFilename: string;
    storedFilename: string;
    size: number;
}

const SERVER_BASE_URL = process.env.EXPO_PUBLIC_API_URL || '';

interface CheckInService {
    checkIn: (taskId: number, data?: CheckInRequest) => Promise<CheckInResponse>;
    convertImageToBase64: (localUri: string) => Promise<string>;
    uploadCheckInImage: (photoUri: string) => Promise<string>;
    checkInWithPhoto: (taskId: number, note?: string, photoUri?: string | null, valueReported?: number | null) => Promise<CheckInResponse>;
    getCheckInFeed: (filter?: string) => Promise<CheckInFeedItem[]>;
    getCheckInHistory: () => Promise<CheckInFeedItem[]>;
}

const checkInService: CheckInService = {
    checkIn: async (taskId, data) => {
        const response = await apiClient.post(`/checkins/tasks/${taskId}`, data || {});
        return response.data.data;
    },

    convertImageToBase64: async (localUri) => {
        try {
            const base64 = await FileSystem.readAsStringAsync(localUri, {
                encoding: 'base64',
            });
            return `data:image/jpeg;base64,${base64}`;
        } catch (error) {
            console.error('이미지 변환 실패:', error);
            throw new Error('이미지 변환에 실패했습니다.');
        }
    },

    uploadCheckInImage: async (photoUri) => {
        const formData = new FormData();

        formData.append('file', {
            uri: photoUri,
            name: `checkin_${Date.now()}.jpg`,
            type: 'image/jpeg',
        } as any);

        const response = await apiClient.post<ApiResponse<UploadImageResponse>>(
            '/files/checkin-image',
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );

        const imagePath = response.data.data.imageUrl;

        if (imagePath.startsWith('http')) {
            return imagePath;
        }

        return `${SERVER_BASE_URL}${imagePath}`;
    },

    checkInWithPhoto: async (taskId, note, photoUri, valueReported) => {
        let proofImageUrl: string | undefined;

        if (photoUri) {
            proofImageUrl = await checkInService.uploadCheckInImage(photoUri);
        }

        return checkInService.checkIn(taskId, {
            note: note?.trim() || undefined,
            proofImageUrl,
            valueReported: valueReported ?? undefined,
        });
    },

    getCheckInFeed: async (filter = 'ALL') => {
        const response = await apiClient.get('/checkins/feed', {
            params: { filter }
        });
        return response.data.data;
    },

    getCheckInHistory: async () => {
        const response = await apiClient.get('/checkins/my');
        return response.data.data;
    },
};

export default checkInService;