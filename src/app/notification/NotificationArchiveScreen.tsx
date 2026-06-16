import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import PixelIcon from '@components/pixel/PixelIcon';
import NotificationRow from '@components/ui/notification/NotificationRow';
import { NOTI_FILTERS, notiCategory } from '@components/ui/notification/notiMeta';
import notificationService from '@services/notificationService';
import { AppNotification, NotiCategory } from '@/types/notification';

const HC = { text: '#151A2D', sub: '#6F7588', faint: '#9A8BB5', primary: '#FF3048' };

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
        <SafeAreaView style={styles.screen} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.75}>
                    <Ionicons name="chevron-back" size={22} color={HC.text} />
                </TouchableOpacity>
                <Text style={styles.title}>알림 아카이브</Text>
                <View style={styles.iconBtn} />
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterRow}
                style={styles.filterScroll}
            >
                {NOTI_FILTERS.map((f) => {
                    const on = filter === f.key;
                    return (
                        <TouchableOpacity
                            key={f.key}
                            style={[styles.chip, on && styles.chipOn]}
                            onPress={() => setFilter(f.key)}
                            activeOpacity={0.85}
                        >
                            <Text style={[styles.chipText, on && styles.chipTextOn]}>{f.label}</Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            {loading ? (
                <View style={styles.center}><ActivityIndicator color={HC.primary} /></View>
            ) : filtered.length === 0 ? (
                <View style={styles.center}>
                    <PixelIcon name="alarmbell" size={42} />
                    <Text style={styles.emptyText}>이 카테고리의 알림이 없어요</Text>
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                    <Text style={styles.countLabel}>총 {filtered.length}개의 알림</Text>
                    {filtered.map((n) => (
                        <NotificationRow key={n.id} item={n} onPress={onPress} />
                    ))}
                </ScrollView>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: 'transparent' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 10 },
    iconBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 17, fontFamily: 'SUIT-Bold', color: HC.text },

    filterScroll: { maxHeight: 50 },
    filterRow: { paddingHorizontal: 16, paddingVertical: 8, gap: 7 },
    chip: { backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
    chipOn: { backgroundColor: '#FF3048' },
    chipText: { fontSize: 12.5, fontFamily: 'SUIT-SemiBold', color: HC.faint },
    chipTextOn: { color: '#fff', fontFamily: 'SUIT-Bold' },

    center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 80, gap: 12 },
    emptyText: { fontSize: 13, fontFamily: 'SUIT', color: HC.faint },

    scroll: { paddingHorizontal: 16, paddingBottom: 120, paddingTop: 4 },
    countLabel: { fontSize: 12, fontFamily: 'SUIT', color: HC.faint, marginBottom: 10, marginLeft: 2 },
});
