import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { storage } from '@utils/storage';
import AppLoadingScreen from '@components/common/AppLoadingScreen';

type RouteTarget = '/onboarding'  | '/login/LoginScreen' | null;

export default function Index() {
    const [target, setTarget] = useState<RouteTarget>(null);

    useEffect(() => {
        (async () => {
            const [token, hasSeenOnboarding] = await Promise.all([
                AsyncStorage.getItem('userToken'),
                storage.getHasSeenOnboarding(),
            ]);

            if (token) {
                setTarget(hasSeenOnboarding ? '/login/LoginScreen' : '/onboarding');
            } else {
                setTarget('/login/LoginScreen');
            }
        })();
    }, []);

    if (target === null) {
        return <AppLoadingScreen />;
    }

    return <Redirect href={target} />;
}
