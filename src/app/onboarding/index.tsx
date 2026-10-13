import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import { router } from 'expo-router';
import OnboardingSwiper from '@components/ui/onboarding/OnboardingSwiper';
import Aura from '@components/v4/Aura';
import { storage } from '@utils/storage';
import { V4 } from '@/constants/v4';

const SLIDES = [
    {
        scene: 'shapes' as const,
        title: '어서와, 체크인 클럽!',
        description: '목표를 세우고, 매일 체크인하며\n나만의 레이싱을 시작해봐요!',
        highlightWord: '체크인 클럽',
    },
    {
        scene: 'coach' as const,
        title: 'AI 감독관이 함께해요',
        description: '목표를 설정하고 매일 달성하면\nAI 감독관이 맞춤 코칭을 해드려요!',
        highlightWord: 'AI 감독관',
    },
    {
        scene: 'crew' as const,
        title: '크루와 함께 달려가요!',
        description: '같은 목표를 가진 크루원들과\n함께 성장하는 여정을 시작해요!',
        highlightWord: '크루원들',
    },
];

export default function OnboardingScreen() {
    const insets = useSafeAreaInsets();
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
            <StatusBar barStyle="dark-content" backgroundColor={V4.bg} />
            <Aura height={insets.top + 520} />
            <View style={[styles.inner, { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 16) }]}>
                <OnboardingSwiper slides={SLIDES} onFinish={handleFinish} />
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: V4.bg },
    inner: { flex: 1 },
});
