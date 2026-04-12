import authService from "@services/authService";
import { router } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";

export const useLogin = () => {
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!userId.trim() || !password.trim()) {
            Alert.alert('알림', '아이디와 비밀번호를 모두 입력해주세요.');
            return;
        }
        setLoading(true);

        try {
            await authService.login({
                username: userId,
                password
            });
            console.log('login:', { userId, password });
            router.replace('/main/MainScreen');
        } catch (error: any) {
            const msg = error.response?.data?.message || '로그인에 실패했어요. 다시 시도해주세요';
            Alert.alert('로그인 실패', msg);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        console.log('구글 로그인 시도');
        Alert.alert('알림', '구글 로그인 기능은 준비 중입니다.');
    };


    const handleKakaoLogin = async () => {
        console.log('카카오 로그인 시도');
        Alert.alert('알림', '카카오 로그인 기능은 준비 중입니다.');
    };

    const moveToSignUp = () => router.push('/signup/SignUpScreen');
    const moveToFindId = () => router.push('/findAuth/FindIdScreen');
    const moveToFindPassword = () => router.push('/findAuth/FindPasswordScreen');

    return {
        userId,
        setUserId,
        password,
        setPassword,
        loading,
        handleLogin,
        moveToFindId,
        moveToFindPassword,
        moveToSignUp,
        handleGoogleLogin,
        handleKakaoLogin,
    };
};
