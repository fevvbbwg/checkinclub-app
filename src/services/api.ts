import axios from 'axios';
import tokenStorage from '../types/tokenStorage';
import { Platform } from 'react-native';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;
const API_TIMEOUT = parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '15000', 10);

const apiClient = axios.create({
    baseURL: BASE_URL,
    timeout: API_TIMEOUT,
    headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(
    async (config) => {
        const token = await tokenStorage.getItem('userToken');

        const publicPaths = ['/users/signup', '/users/login'];
        const isPublicUrl = publicPaths.some(path => config.url?.includes(path));

        console.log('------------------------------------');
        console.log('[Request URL]', config.url);
        console.log('[Stored Token Check]', token ? "토큰 발견됨" : " 토큰 없음(null)");
        console.log('[Is Public URL]', isPublicUrl);

        // 토큰이 있고, 공개 API가 아닐 때만 헤더 추가
        if (token && !isPublicUrl) {
            config.headers.Authorization = `Bearer ${token}`;
            console.log('[Authorization Header Set Success]');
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
        console.log('[API Error Status]', error.response?.status);
        console.log('[API Error Data]', error.response?.data);

        if (error.response?.status === 401) {
            console.log('인증 만료: 토큰을 삭제합니다.');
            await tokenStorage.removeItem('userToken');
        }
        return Promise.reject(error);
    }
);

export default apiClient;
