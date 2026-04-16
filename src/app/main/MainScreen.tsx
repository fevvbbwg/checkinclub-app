import React, { useEffect } from 'react';
import { useMain } from '@hooks/main/useMain';
import MainView from '@components/ui/main/MainView';
import { View, Platform } from "react-native";
import MainBottomNav from "@components/common/MainButtonNav";
import { useLocalSearchParams } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

export default function MainScreen() {
    const mainLogic = useMain();
    const { token } = useLocalSearchParams();

    useEffect(() => {
        const handleLoginToken = async () => {
            if (token) {
                console.log("로그인 성공! 전달받은 토큰:", token);

                try {
                    if (Platform.OS === 'web') {
                        console.log("🌐 웹 환경: localStorage에 저장");
                        localStorage.setItem('userToken', token as string);
                    } else {
                        console.log("📱 모바일 환경: SecureStore에 저장");
                        await SecureStore.setItemAsync('userToken', token as string);
                    }

                    // 대시보드 데이터 로드
                    if (mainLogic.loadDashboard) {
                        await mainLogic.loadDashboard();
                    }
                } catch (error) {
                    console.error("토큰 저장 중 에러 발생:", error);
                }
            }
        };

        handleLoginToken();
    }, [token]);

    return (
        <View style={{ flex: 1 }}>
            <MainView {...mainLogic} />
            <MainBottomNav currentTab="home" />
        </View>
    );
}
