import { Stack } from 'expo-router';
import { Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from "@/context/ThemeContext";
import GradientBackground from '@components/pixel/GradientBackground';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

SplashScreen.preventAutoHideAsync();

const TextWithDefault = Text as unknown as { defaultProps?: { style?: any } };
TextWithDefault.defaultProps = TextWithDefault.defaultProps || {};
TextWithDefault.defaultProps.style = [{ fontFamily: 'Maru' }, TextWithDefault.defaultProps.style];

export default function RootLayout() {
    const [loaded] = useFonts({
        '이서윤체': require('../../assets/font/이서윤체.ttf'),
        'SB어그로M': require('../../assets/font/SB 어그로 M.ttf'),
        'SUIT': require('../../assets/font/SUIT-Regular.ttf'),
        'SUIT-Medium': require('../../assets/font/SUIT-Medium.ttf'),
        'SUIT-SemiBold': require('../../assets/font/SUIT-SemiBold.ttf'),
        'SUIT-Bold': require('../../assets/font/SUIT-Bold.ttf'),
        'Maru': require('../../assets/font/x12y12pxMaruMinyaHangul.ttf'),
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
                <View style={{ flex: 1 }}>
                    <GradientBackground />
                    <Stack
                        screenOptions={{
                            headerShown: false,
                            contentStyle: { backgroundColor: 'transparent' },
                        }}
                    />
                </View>
            </ThemeProvider>
        </GestureHandlerRootView>
    );
}
