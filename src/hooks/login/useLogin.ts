import {Alert} from "react-native";
import {router} from "expo-router";
import {useState} from "react";


export const useLogin = () => {
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin =  async () => {
        if (!userId || !password) {
            Alert.alert('알림' , '아이디와 비밀번호를 모두 입력해주세요.');
            return;
        }
        try {
            // TODO: API 연결
            console.log('login:', { userId, password });

            router.replace('/main/MainScreen');
        } catch (error) {
            Alert.alert('로그인 실패');
        }
    };

    const moveToSignUp = () => router.push('/signup/SignUpScreen');
    const moveToFindId = () => router.push('/findAuth/FindIdScreen');
    const moveToFindPassword = () => router.push('/findAuth/FindPasswordScreen');

    return {
        userId,
        password,
        setUserId,
        setPassword,
        handleLogin,
        moveToSignUp,
        moveToFindId,
        moveToFindPassword,
    };
};