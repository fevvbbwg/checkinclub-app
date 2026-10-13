import '@/constants/patchRender';
import { Stack } from 'expo-router';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { SupervisorProvider } from "@/context/SupervisorContext";
import GradientBackground from '@components/pixel/GradientBackground';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const [loaded] = useFonts({
        '이서윤체': require('../../assets/font/이서윤체.ttf'),
        'SB어그로M': require('../../assets/font/SB 어그로 M.ttf'),
        'SUIT': require('../../assets/font/SUIT-Regular.ttf'),
        'SUIT-Medium': require('../../assets/font/SUIT-Medium.ttf'),
        'SUIT-SemiBold': require('../../assets/font/SUIT-SemiBold.ttf'),
        'SUIT-Bold': require('../../assets/font/SUIT-Bold.ttf'),
        'Maru': require('../../assets/font/x12y12pxMaruMinyaHangul.ttf'),
        'Mona': require('../../assets/font/mona/Mona12TextKR.ttf'),
        'Pretendard': require('../../assets/font/Pretendard-Regular.ttf'),
        'Pretendard-Medium': require('../../assets/font/Pretendard-Medium.ttf'),
        'Pretendard-SemiBold': require('../../assets/font/Pretendard-SemiBold.ttf'),
        'Pretendard-Bold': require('../../assets/font/Pretendard-Bold.ttf'),
    });

    useEffect(() => {
        if (loaded) SplashScreen.hideAsync();
    }, [loaded]);

    if (!loaded) return null;

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <ThemeProvider>
                <SupervisorProvider>
                    <RootStack />
                </SupervisorProvider>
            </ThemeProvider>
        </GestureHandlerRootView>
    );
}

// 테마가 바뀌면 이 컴포넌트가 다시 렌더되면서 화면 트리 전체가 새 팔레트로 다시 그려진다.
function RootStack() {
    const { isDark } = useTheme();

    return (
        <View style={{ flex: 1 }}>
            <GradientBackground />
            <Stack
                key={isDark ? 'dark' : 'light'}
                screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: 'transparent' },
                }}
            />
        </View>
    );
}
