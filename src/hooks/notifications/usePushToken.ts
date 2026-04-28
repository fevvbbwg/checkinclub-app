import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import apiClient from '@services/api';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

async function registerForPushNotificationsAsync(): Promise<string | null> {
    if (!Device.isDevice) {
        console.log('[PushToken] 실기기가 아님 - 에뮬레이터는 Push 토큰 불가');
        return null;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    if (finalStatus !== 'granted') {
        console.log('[PushToken] 알림 권한 거부됨');
        return null;
    }

    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#208AEF',
        });
    }

    try {
        const tokenData = await Notifications.getExpoPushTokenAsync();
        return tokenData.data;
    } catch (err) {
        console.log('[PushToken] 토큰 발급 실패:', err);
        return null;
    }
}

export function usePushToken() {
    const notificationListener = useRef<Notifications.EventSubscription | null>(null);
    const responseListener = useRef<Notifications.EventSubscription | null>(null);

    useEffect(() => {
        registerForPushNotificationsAsync().then(async (token) => {
            if (!token) return;
            console.log('[PushToken] 발급된 토큰:', token);
            try {
                await apiClient.post('/users/me/push-token', { pushToken: token });
                console.log('[PushToken] 백엔드 저장 완료');
            } catch (err) {
                console.log('[PushToken] 백엔드 전송 실패 (무시):', err);
            }
        });

        notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
            console.log('[Notification] 포그라운드 알림 수신:', notification);
        });

        responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
            const data = response.notification.request.content.data as { url?: string } | undefined;
            console.log('[Notification] 알림 탭 응답, url:', data?.url);
        });

        return () => {
            notificationListener.current?.remove();
            responseListener.current?.remove();
        };
    }, []);
}
