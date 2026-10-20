import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { storage } from '@utils/storage';
import tokenStorage from '@/types/tokenStorage';
import AppLoadingScreen from '@components/common/AppLoadingScreen';

type RouteTarget = '/onboarding' | '/login/LoginScreen' | '/main/MainScreen' | null;

export default function Index() {
    const [target, setTarget] = useState<RouteTarget>(null);

    useEffect(() => {
        let cancelled = false;
        void (async () => {
            try {
                const [token, hasSeenOnboarding] = await Promise.all([
                    tokenStorage.getItem('token'),
                    storage.getHasSeenOnboarding(),
                ]);
                if (!cancelled) setTarget(token
                    ? '/main/MainScreen'
                    : hasSeenOnboarding ? '/login/LoginScreen' : '/onboarding');
            } catch {
                if (!cancelled) setTarget('/login/LoginScreen');
            }
        })();
        return () => { cancelled = true; };
    }, []);

    return target ? <Redirect href={target} /> : <AppLoadingScreen />;
}
