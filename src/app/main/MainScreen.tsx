import React, { useEffect, useState } from 'react';
import { useMain } from '@hooks/main/useMain';
import MainView from '@components/ui/main/MainView';
import { View } from "react-native";
import MainBottomNav from "@components/common/MainButtonNav";
import { useLocalSearchParams } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import apiClient from '@services/api';

export default function MainScreen() {
    const mainLogic = useMain();
    const { token } = useLocalSearchParams();
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const handleLoginToken = async () => {

            if (isLoaded) return;

            try {
                let currentToken = null;

                // URL 파라미터(딥링크)로 토큰이 온 경우 우선 처리
                if (token) {
                    currentToken = Array.isArray(token) ? token[0] : token;
                    console.log("새 토큰 발견! 저장소 및 헤더 주입");
                    await SecureStore.setItemAsync('userToken', currentToken);
                }
                else {
                    currentToken = await SecureStore.getItemAsync('userToken');
                    console.log("기존 토큰 사용");
                }

                if (currentToken) {
                    // 공통 헤더에 즉시 박기
                    apiClient.defaults.headers.common['Authorization'] = `Bearer ${currentToken}`;

                    if (mainLogic.loadDashboard) {
                        await mainLogic.loadDashboard();
                        setIsLoaded(true);
                    }
                } else {
                    console.log("⚠️ 토큰이 없어 데이터를 불러오지 못했습니다.");
                }
            } catch (error) {
                console.error("토큰 처리 또는 데이터 로드 중 오류:", error);
            }
        };

        handleLoginToken();
    }, [token, isLoaded]);

    return (
        <View style={{ flex: 1 }}>
            <MainView {...mainLogic} />
            <MainBottomNav currentTab="home" />
        </View>
    );
}
