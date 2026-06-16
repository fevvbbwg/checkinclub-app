import React, { useEffect, useState } from 'react';
import { useMain } from '@hooks/main/useMain';
import HomeTabsView from '@components/ui/home2/HomeTabsView';
import { Dimensions, StyleSheet, View } from "react-native";
import MainBottomNav from "@components/common/MainButtonNav";
import FinishLineArt from '@components/pixel/FinishLineArt';
import AppLoadingScreen from '@components/common/AppLoadingScreen';
import { useLocalSearchParams } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import apiClient from '@services/api';
import { usePushToken } from '@hooks/notifications/usePushToken';

export default function MainScreen() {
    const { token } = useLocalSearchParams();
    usePushToken();
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const handleLoginToken = async () => {


            try {
                let currentToken = null;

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
                    apiClient.defaults.headers.common['Authorization'] = `Bearer ${currentToken}`;
                }
            } catch (error) {
                console.error("토큰 처리 또는 데이터 로드 중 오류:", error);
            } finally {
                setIsLoaded(true);
            }
        };

        handleLoginToken();
    }, [token]);

    const mainLogic = useMain({isLoaded});
    if (!isLoaded) return <AppLoadingScreen />;


    return (
        <View style={{ flex: 1 }}>
            <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.backdrop]}>
                <FinishLineArt width={Dimensions.get('window').width * 0.94} opacity={0.1} />
                <View style={{ height: 104 }} />
            </View>
            <HomeTabsView {...mainLogic} />
            <MainBottomNav currentTab="home" />
        </View>
    );
}

const styles = StyleSheet.create({
    backdrop: { justifyContent: 'flex-end', alignItems: 'center' },
});
