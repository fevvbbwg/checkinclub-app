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
    // 실제 체크인 기록 저장
    checkIn: async (taskId, data) => {
        // 백엔드 @PostMapping("/tasks/{taskId}")와 매칭
        const response = await apiClient.post(`/checkins/tasks/${taskId}`, data || {});
        return response.data.data;
    },

    // (선택사항) 이미지를 Base64로 변환할 때 사용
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

    // 이미지 파일을 먼저 서버에 업로드하고 URL을 받아옴
    uploadCheckInImage: async (photoUri) => {
        const formData = new FormData();

        // React Native용 FormData 처리
        const filename = photoUri.split('/').pop();
        const match = /\.(\w+)$/.exec(filename || '');
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        formData.append('file', {
            uri: photoUri,
            name: filename || `checkin_${Date.now()}.jpg`,
            type: type,
        } as any);

        const response = await apiClient.post<ApiResponse<UploadImageResponse>>(
            '/files/checkin-image', // 파일을 받는 백엔드 엔드포인트
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );

        const imagePath = response.data.data.imageUrl;

        // 상대 경로일 경우 베이스 URL 붙여주기
        if (imagePath.startsWith('http')) {
            return imagePath;
        }

        return `${SERVER_BASE_URL}${imagePath}`;
    },

    // MainForm/useMain에서 실제로 호출하는 메인 함수
    checkInWithPhoto: async (taskId, note, photoUri, valueReported) => {
        let proofImageUrl: string | undefined;

        try {
            // 1. 사진이 있다면 먼저 업로드해서 URL 획득
            if (photoUri) {
                proofImageUrl = await checkInService.uploadCheckInImage(photoUri);
            }

            // 2. 획득한 URL과 함께 체크인 데이터 전송
            return await checkInService.checkIn(taskId, {
                note: note?.trim() || undefined,
                proofImageUrl,
                valueReported: valueReported ?? undefined,
            });
        } catch (error) {
            console.error('체크인 프로세스 실패:', error);
            throw error;
        }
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