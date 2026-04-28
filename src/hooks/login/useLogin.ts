import authService from "@services/authService";
import { router } from "expo-router";
import { useState, useEffect } from "react";
import { Alert, Platform } from "react-native";
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import * as SecureStore from 'expo-secure-store';

export const useLogin = () => {
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [transitioning, setTransitioning] = useState(false);

    useEffect(() => {
        const handleDeepLink = async (url: string) => {
            console.log("받은 딥링크 URL:", url);
            const parsed = Linking.parse(url);
            const token = parsed.queryParams?.token as string;

            if (token) {
                try {
                    if (Platform.OS === 'web') {
                        localStorage.setItem('userToken', token);
                    } else {
                        await SecureStore.setItemAsync('userToken', token);
                    }

                    if (Platform.OS !== 'web') {
                        await WebBrowser.dismissBrowser();
                    }

                    console.log("토큰 저장 성공, 파라미터와 함께 메인으로 이동");

                    router.replace({
                        pathname: '/main/MainScreen',
                        params: { token: token }
                    });

                } catch (error) {
                    console.error("토큰 처리 중 오류 발생:", error);
                    router.replace('/main/MainScreen');
                }
            }
        };

        const subscription = Linking.addEventListener('url', (event) => {
            handleDeepLink(event.url);
        });

        Linking.getInitialURL().then((url) => {
            if (url) handleDeepLink(url);
        });

        return () => subscription.remove();
    }, []);

    const handleLogin = async () => {
        if (!userId.trim() || !password.trim()) {
            Alert.alert('알림', '아이디와 비밀번호를 모두 입력해주세요.');
            return;
        }
        setLoading(true);
        try {
            await authService.login({ username: userId, password });
            setLoading(false);
            setTransitioning(true);
            setTimeout(() => router.replace('/main/MainScreen'), 1400);
        } catch (error: any) {
            const msg = error.response?.data?.message || '로그인에 실패했어요.';
            Alert.alert('로그인 실패', msg);
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        try {
            const authUrl = "http://localhost:8082/oauth2/authorization/google?prompt=select_account";
            await WebBrowser.openBrowserAsync(authUrl);
        } catch (error) {
            Alert.alert('오류', '구글 로그인 창을 열 수 없습니다.');
        }
    };

    const handleKakaoLogin = async () => {
        try {
            const authUrl = "http://10.0.2.2:8082/oauth2/authorization/kakao?prompt=login";
            await WebBrowser.openBrowserAsync(authUrl);
        } catch (error) {
            Alert.alert('오류', '카카오 로그인 창을 열 수 없습니다.');
        }
    };

    const moveToSignUp = () => router.push('/signup/SignUpScreen');
    const moveToFindId = () => router.push('/findAuth/FindIdScreen');
    const moveToFindPassword = () => router.push('/findAuth/FindPasswordScreen');

    return {
        userId, setUserId, password, setPassword, loading, transitioning,
        handleLogin, moveToFindId, moveToFindPassword, moveToSignUp,
        handleGoogleLogin, handleKakaoLogin,
    };
};
