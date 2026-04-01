import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;
const API_TIMEOUT = parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '15000', 10);

const apiClient = axios.create({
    baseURL: BASE_URL,
    timeout: API_TIMEOUT,
    headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('token');
        const isPublicUrl = ['/users/signup', '/users/login'].includes(config.url || '');
        if (token && !isPublicUrl) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        

        const fullUrl = `${config.baseURL || ''}${config.url || ''}`;
        console.log(`[API Request] ${config.method?.toUpperCase()} ${fullUrl}`);

        return config;
    },
    (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            await AsyncStorage.removeItem('token');
        }
        return Promise.reject(error);
    }
);

export default apiClient;
