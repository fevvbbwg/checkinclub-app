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
};

export default authService;
