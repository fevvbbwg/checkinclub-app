import axios from 'axios';
import tokenStorage from '../types/tokenStorage';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;
const API_TIMEOUT = parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '15000', 10);

const apiClient = axios.create({
    baseURL: BASE_URL,
    timeout: API_TIMEOUT,
    headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(
    async (config) => {
        const token = await tokenStorage.getItem('token');
        const isPublicUrl = ['/users/signup', '/users/login'].includes(config.url || '');

        console.log('[Stored Token]', token);
        console.log('[Request URL]', config.url);
        console.log('[Is Public URL]', isPublicUrl);

        if (token && !isPublicUrl) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        const fullUrl = `${config.baseURL || ''}${config.url || ''}`;
        console.log(`[API Request] ${config.method?.toUpperCase()} ${fullUrl}`);
        console.log('[Authorization Header]', config.headers.Authorization);

        return config;
    },
    (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        console.log('[API Error Status]', error.response?.status);
        console.log('[API Error Data]', error.response?.data);

        if (error.response?.status === 401) {
            await tokenStorage.removeItem('token');
        }
        return Promise.reject(error);
    }
);

export default apiClient;