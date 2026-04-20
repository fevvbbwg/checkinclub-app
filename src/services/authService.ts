import apiClient from './api';
import tokenStorage from '../types/tokenStorage';
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface LoginRequest {
    username: string;
    password: string;
}

export interface SignupRequest {
    username: string;
    password: string;
    email: string;
    phone: string;
    nickname: string;
}

export interface FindIdRequest {
    userName: string;
    phone: string;
}

export interface FindPasswordRequest {
    userId: string;
    phone: string;
    newPassword: string;
}

const authService = {
    login: async (data: LoginRequest): Promise<string> => {
        const response = await apiClient.post('/users/login', data);
        const token = response.data.accessToken;

        console.log('새 accessToken:', token);
        // ⭐ api.ts에서 'userToken'을 쓰기로 했으니 이름을 맞춰주는 게 안전합니다.
        await AsyncStorage.setItem('userToken', token);
        if (token) {
            await tokenStorage.setItem('userToken', token);
        }
        return token;
    },

    signup: async (data: SignupRequest): Promise<void> => {
        await apiClient.post('/users/signup', data);
    },

    logout: async (): Promise<void> => {
        try {
            await apiClient.post('/users/logout');
            console.log('서버 로그아웃 통신 성공');
        } catch (error) {
            console.log('서버 로그아웃 통신 실패 (무시 가능):', error);
        } finally {
            // 로컬에 저장된 모든 토큰 키를 삭제합니다.
            await tokenStorage.removeItem('userToken');
            await AsyncStorage.removeItem('userToken');
            await AsyncStorage.removeItem('token');
            console.log('로컬 토큰 삭제 완료');
        }
    },

    getToken: async (): Promise<string | null> => {
        return await tokenStorage.getItem('userToken');
    },

    isLoggedIn: async (): Promise<boolean> => {
        const token = await tokenStorage.getItem('userToken');
        return !!token;
    },

    findId: async (data: FindIdRequest): Promise<string> => {
        const response = await apiClient.post('/users/find-id', data);
        return response.data.data.username;
    },

    resetPassword: async (data: FindPasswordRequest): Promise<boolean> => {
        const response = await apiClient.post('/users/reset-password', data);
        return response.data.data.resetCompleted;
    },
};

export default authService;
