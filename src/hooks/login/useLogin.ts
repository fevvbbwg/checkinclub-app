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

    // --- 소셜 로그인 결과(딥링크) 처리 ---
    useEffect(() => {
        const handleDeepLink = async (url: string) => {
            console.log("받은 딥링크 URL:", url);
            const parsed = Linking.parse(url);
            const token = parsed.queryParams?.token as string;

            if (token) {
                try {
                    //  환경별 저장소 분기 처리 (핵심 수정)
                    if (Platform.OS === 'web') {
                        console.log("🌐 웹 환경: localStorage에 토큰 저장");
                        localStorage.setItem('userToken', token);
                    } else {
                        // 모바일 환경에서만 SecureStore 접근
                        console.log("📱 모바일 환경: SecureStore에 토큰 저장");
                        await SecureStore.setItemAsync('userToken', token);
                    }

                    if (Platform.OS !== 'web') {
                        await WebBrowser.dismissBrowser();
                    }

                    console.log("토큰 저장 성공, 메인 화면으로 이동합니다.");

                    router.replace('/main/MainScreen');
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
            router.replace('/main/MainScreen');
        } catch (error: any) {
            const msg = error.response?.data?.message || '로그인에 실패했어요.';
            Alert.alert('로그인 실패', msg);
        } finally {
            setLoading(false);
        }
    };

    // --- 소셜 로그인 실행 함수 (백엔드 주소 확인) ---
    const handleGoogleLogin = async () => {
        try {
            const authUrl = "http://localhost:8082/oauth2/authorization/google";
            await WebBrowser.openBrowserAsync(authUrl);
        } catch (error) {
            Alert.alert('오류', '구글 로그인 창을 열 수 없습니다.');
        }
    };

    const handleKakaoLogin = async () => {
        try {
            const authUrl = "http://localhost:8082/oauth2/authorization/kakao";
            await WebBrowser.openBrowserAsync(authUrl);
        } catch (error) {
            Alert.alert('오류', '카카오 로그인 창을 열 수 없습니다.');
        }
    };

    const moveToSignUp = () => router.push('/signup/SignUpScreen');
    const moveToFindId = () => router.push('/findAuth/FindIdScreen');
    const moveToFindPassword = () => router.push('/findAuth/FindPasswordScreen');

    return {
        userId, setUserId, password, setPassword, loading,
        handleLogin, moveToFindId, moveToFindPassword, moveToSignUp,
        handleGoogleLogin, handleKakaoLogin,
    };
};
