import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from './api';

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
        if (token) {
            await AsyncStorage.setItem('token', token);
        }
        return token;
    },
    signup: async (data: SignupRequest): Promise<void> => {
        await apiClient.post('/users/signup', data);
    },

    logout: async (): Promise<void> => {
        await AsyncStorage.removeItem('token');
    },

    getToken: async (): Promise<string | null> => {
        return await AsyncStorage.getItem('token');
    },

    isLoggedIn: async (): Promise<boolean> => {
        const token = await AsyncStorage.getItem('token');
        return !!token;
    },
};

export default authService;