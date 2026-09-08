import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import { router } from 'expo-router';
import { useColors } from '@/context/ThemeContext';
import OnboardingSwiper from '@components/ui/onboarding/OnboardingSwiper';
import { storage } from '@utils/storage';
import GradientBackground from '@components/pixel/GradientBackground';

import WelcomeCar from '../../../assets/characters/07_onboarding_welcome.svg';
import ExplainCar from '../../../assets/characters/08_onboarding_explain.svg';
import StartCar from '../../../assets/characters/09_onboarding_start.svg';

const SLIDES = [
    {
        SvgImage: WelcomeCar as React.FC<{ width: number; height: number }>,
        title: '어서와, 체크인 클럽!',
        description: '목표를 세우고, 매일 체크인하며\n나만의 레이싱을 시작해봐요!',
        highlightWord: '체크인 클럽',
    },
    {
        SvgImage: ExplainCar as React.FC<{ width: number; height: number }>,
        title: 'AI 감독관이 함께해요',
        description: '목표를 설정하고 매일 달성하면\nAI 감독관이 맞춤 코칭을 해드려요!',
        highlightWord: 'AI 감독관',
    },
    {
        SvgImage: StartCar as React.FC<{ width: number; height: number }>,
        title: '크루와 함께 달려가요!',
        description: '같은 목표를 가진 크루원들과\n함께 성장하는 여정을 시작해요!',
        highlightWord: '크루원들',
    },
];

export default function OnboardingScreen() {
    const colors = useColors();
    const screenOpacity = useSharedValue(0);

    useEffect(() => {
        screenOpacity.value = withTiming(1, { duration: 500 });
    }, []);

    const screenStyle = useAnimatedStyle(() => ({
        opacity: screenOpacity.value,
    }));

    const handleFinish = async () => {
        await storage.setHasSeenOnboarding();
        router.replace('/login/LoginScreen');
    };

    return (
        <Animated.View style={[styles.container, screenStyle]}>
            <GradientBackground strong />
            <StatusBar
                barStyle={colors.bg200 === '#183472' ? 'light-content' : 'dark-content'}
                backgroundColor={colors.bg200}
            />
            <View style={styles.inner}>
                <OnboardingSwiper slides={SLIDES} onFinish={handleFinish} />
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    inner: {
        flex: 1,
        paddingTop: 60,
        paddingBottom: 32,
    },
});
