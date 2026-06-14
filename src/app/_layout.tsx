import { Stack } from 'expo-router';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from "@/context/ThemeContext";
import GradientBackground from '@components/pixel/GradientBackground';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const [loaded] = useFonts({
        '이서윤체': require('../../assets/font/이서윤체.ttf'),
        'SB어그로M': require('../../assets/font/SB 어그로 M.ttf'),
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
