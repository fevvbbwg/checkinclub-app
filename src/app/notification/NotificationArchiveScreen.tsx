import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import NotificationRow from '@components/ui/notification/NotificationRow';
import { NOTI_FILTERS, notiCategory } from '@components/ui/notification/notiMeta';
import notificationService from '@services/notificationService';
import { AppNotification, NotiCategory } from '@/types/notification';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import { R4, T, V4 } from '@/constants/v4';

export default function NotificationArchiveScreen() {
    const [items, setItems] = useState<AppNotification[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<NotiCategory>('ALL');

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

    const filtered = useMemo(() => {
        const list = filter === 'ALL' ? items : items.filter((n) => notiCategory(n.type) === filter);
        return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }, [items, filter]);

    const onPress = (item: AppNotification) => {
        if (!item.read) {
            setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
            notificationService.markRead(item.id);
        }
        if (item.link) router.push(item.link as any);
    };

    return (
        <Screen showBack aura title="알림 아카이브" subtitle={`총 ${filtered.length}개의 알림`}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterRow}
                style={styles.filterScroll}
            >
                {NOTI_FILTERS.map((f) => {
                    const on = filter === f.key;
                    return (
                        <Press
                            key={f.key}
                            scale={0.92}
                            haptic="select"
                            onPress={() => setFilter(f.key)}
                            style={[styles.chip, on && styles.chipOn]}
                        >
                            <Text style={[styles.chipText, on && styles.chipTextOn]}>{f.label}</Text>
                        </Press>
                    );
                })}
            </ScrollView>

            {loading ? (
                <View style={styles.center}><ActivityIndicator color={V4.red} /></View>
            ) : filtered.length === 0 ? (
                <View style={styles.center}>
                    <Ionicons name="file-tray-outline" size={30} color={V4.ink4} />
                    <Text style={styles.emptyText}>이 카테고리의 알림이 없어요</Text>
                </View>
            ) : (
                <Animated.View key={filter} entering={FadeIn.duration(200)}>
                    <Card padding={0}>
                        {filtered.map((n, i) => (
                            <NotificationRow key={n.id} item={n} onPress={onPress} divider={i > 0} />
                        ))}
                    </Card>
                </Animated.View>
            )}
        </Screen>
    );
}

const styles = StyleSheet.create({
    filterScroll: { marginHorizontal: -20, marginTop: -6 },
    filterRow: { paddingHorizontal: 20, gap: 8 },
    chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: R4.full, backgroundColor: V4.surface },
    chipOn: { backgroundColor: V4.ink },
    chipText: { ...T.small, color: V4.ink2 },
    chipTextOn: { fontFamily: 'Pretendard-SemiBold', color: V4.bg },
    center: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 12 },
    emptyText: { ...T.body, color: V4.ink3 },
});
