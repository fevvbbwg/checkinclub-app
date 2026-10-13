import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import NotificationRow from '@components/ui/notification/NotificationRow';
import { dayBucket } from '@components/ui/notification/notiMeta';
import notificationService from '@services/notificationService';
import { AppNotification } from '@/types/notification';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import Supervisor from '@components/supervisor/Supervisor';
import { useSupervisor } from '@/context/SupervisorContext';
import { R4, T, V4 } from '@/constants/v4';

const BUCKET_ORDER: Array<ReturnType<typeof dayBucket>> = ['오늘', '이전 7일', '지난 알림'];

export default function NotificationScreen() {
    const { supervisor } = useSupervisor();
    const [items, setItems] = useState<AppNotification[]>([]);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            setItems(await notificationService.getNotifications());
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            load();
        }, [load])
    );

    const unread = items.filter((n) => !n.read).length;

    const grouped = useMemo(() => {
        const map: Record<string, AppNotification[]> = {};
        for (const n of items) {
            const b = dayBucket(n.createdAt);
            (map[b] ??= []).push(n);
        }
        return map;
    }, [items]);

    const onPress = (item: AppNotification) => {
        if (!item.read) {
            setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
            notificationService.markRead(item.id);
        }
        if (item.link) router.push(item.link as any);
    };

    const markAll = () => {
        setItems((prev) => prev.map((n) => ({ ...n, read: true })));
        notificationService.markAllRead();
    };

    return (
        <Screen
            showBack
            aura
            title="알림"
            subtitle={unread > 0 ? `안 읽은 알림 ${unread}개` : '모든 알림을 확인했어요'}
            right={
                <Press
                    onPress={() => router.push('/notification/NotificationArchiveScreen' as any)}
                    scale={0.88}
                    style={styles.iconBtn}
                    hitSlop={8}
                >
                    <Ionicons name="file-tray-full-outline" size={20} color={V4.ink} />
                </Press>
            }
        >
            {unread > 0 && (
                <Press scale={0.94} onPress={markAll} style={styles.readAll}>
                    <Ionicons name="checkmark-done" size={15} color={V4.red} />
                    <Text style={styles.readAllText}>모두 읽음</Text>
                </Press>
            )}

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator color={V4.red} />
                </View>
            ) : items.length === 0 ? (
                // 알림이 없으면 감독관이 꾸벅꾸벅 존다
                <View style={styles.center}>
                    <Supervisor config={supervisor} size={120} mood="sleepy" />
                    <Text style={styles.emptyText}>아직 도착한 알림이 없어요</Text>
                </View>
            ) : (
                <>
                    {BUCKET_ORDER.filter((b) => grouped[b]?.length).map((b, bi) => (
                        <Animated.View key={b} entering={FadeInDown.delay(60 + bi * 70).springify().damping(18)} style={styles.bucket}>
                            <Text style={styles.bucketLabel}>{b}</Text>
                            <Card padding={0}>
                                {grouped[b].map((n, i) => (
                                    <NotificationRow key={n.id} item={n} onPress={onPress} divider={i > 0} />
                                ))}
                            </Card>
                        </Animated.View>
                    ))}
                    <Press
                        scale={0.97}
                        onPress={() => router.push('/notification/NotificationArchiveScreen' as any)}
                        style={styles.archive}
                    >
                        <Ionicons name="file-tray-full-outline" size={16} color={V4.ink2} />
                        <Text style={styles.archiveText}>알림 아카이브 전체 보기</Text>
                        <Ionicons name="chevron-forward" size={14} color={V4.ink4} />
                    </Press>
                </>
            )}
        </Screen>
    );
}

const styles = StyleSheet.create({
    iconBtn: {
        width: 40, height: 40, borderRadius: R4.full,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.7)',
        borderWidth: StyleSheet.hairlineWidth, borderColor: V4.line,
    },
    readAll: {
        alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: -8,
        backgroundColor: V4.redSoft, borderRadius: R4.full, paddingHorizontal: 14, paddingVertical: 8,
    },
    readAllText: { ...T.caption, color: V4.red },
    center: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 14 },
    emptyText: { ...T.body, color: V4.ink3 },
    bucket: { gap: 8 },
    bucketLabel: { ...T.caption, color: V4.ink3, marginLeft: 4 },
    archive: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
        backgroundColor: V4.surface, borderRadius: R4.full, paddingVertical: 14, marginTop: 4,
    },
    archiveText: { ...T.small, color: V4.ink2 },
});
