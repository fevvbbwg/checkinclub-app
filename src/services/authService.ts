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
        await AsyncStorage.setItem('token', token);
        if (token) {
            await tokenStorage.setItem('token', token);
        }
        return token;
    },
    signup: async (data: SignupRequest): Promise<void> => {
        await apiClient.post('/users/signup', data);
    },

    logout: async (): Promise<void> => {
        await tokenStorage.removeItem('token');
    },

    getToken: async (): Promise<string | null> => {
        return await tokenStorage.getItem('token');
    },

    isLoggedIn: async (): Promise<boolean> => {
        const token = await tokenStorage.getItem('token');
        return !!token;
    },
    findId: async (data: FindIdRequest): Promise<string> => {
        const response = await apiClient.post('/users/find-id', data);
        // ApiResponse<FindIdResponse> 구조에 맞춰 접근
        return response.data.data.username;
    },

    // 비밀번호 재설정 (비밀번호 찾기 대용)
    resetPassword: async (data: FindPasswordRequest): Promise<boolean> => {
        const response = await apiClient.post('/users/reset-password', data);
        return response.data.data.resetCompleted;
    }
};

export default authService;
