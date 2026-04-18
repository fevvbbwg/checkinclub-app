import axios from 'axios';
import tokenStorage from '../types/tokenStorage'; // 기존 토큰 스토리지 활용

const BASE_URL = 'http://10.0.2.2:8082';
const API_TIMEOUT = 15000;

const apiClient = axios.create({
    baseURL: BASE_URL,
    timeout: API_TIMEOUT,
    headers: { 'Content-Type': 'application/json' },
});

// api.ts 의 interceptors.request.use 부분
apiClient.interceptors.request.use(
    async (config) => {
        let token = config.headers.Authorization;

        if (!token) {
            const storedToken = await tokenStorage.getItem('userToken');
            if (storedToken) {
                token = `Bearer ${storedToken}`;
            }
        }

        const publicPaths = ['/users/signup', '/users/login', '/oauth2/'];
        const isPublicUrl = publicPaths.some(path => config.url?.includes(path));

        console.log('------------------------------------');
        console.log('[Request URL]', config.url);

        // 🔥 이 로그가 "토큰 발견됨"으로 찍히는 것이 성공의 지표입니다!
        console.log('[Stored Token Check]', token ? "토큰 발견됨" : "토큰 없음(null)");

        // 2. 토큰이 존재하고 공개 API가 아닐 때만 헤더를 세팅합니다.
        // else 문을 절대 쓰지 마세요 (기존 헤더를 보호하기 위해)
        if (token && !isPublicUrl) {
            config.headers.Authorization = token;
            // config.headers['authorization'] = token; // 필요시 소문자도 추가
        }

        console.log(`[API Request] ${config.method?.toUpperCase()} ${BASE_URL}${config.url}`);
        return config;
    },
    (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        // 네트워크 에러 상세 로그
        if (!error.response) {
            console.log('[Network Error] 서버에 연결할 수 없습니다. 주소(10.0.2.2)나 서버 구동 상태를 확인하세요.');
        } else {
            console.log('[API Error Status]', error.response?.status);
            console.log('[API Error Data]', error.response?.data);
        }

        if (error.response?.status === 401) {
            await tokenStorage.removeItem('userToken');
        }
        return Promise.reject(error);
    }
);

export default apiClient;
