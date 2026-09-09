import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import PixelIcon from '@components/pixel/PixelIcon';
import PageBackdrop from '@components/pixel/PageBackdrop';
import NotificationRow from '@components/ui/notification/NotificationRow';
import { dayBucket } from '@components/ui/notification/notiMeta';
import notificationService from '@services/notificationService';
import { AppNotification } from '@/types/notification';

const HC = { text: '#101B36', sub: '#6B7897', faint: '#9AA5BD', primary: '#E8192C', purple: '#1E3F94' };
const BUCKET_ORDER: Array<ReturnType<typeof dayBucket>> = ['오늘', '이전 7일', '지난 알림'];

export default function NotificationScreen() {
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
        <SafeAreaView style={styles.screen} edges={['top']}>
            <PageBackdrop scene="noti" />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.75}>
                    <Ionicons name="chevron-back" size={22} color={HC.text} />
                </TouchableOpacity>
                <View style={styles.titleWrap}>
                    <Text style={styles.title}>알림</Text>
                    {unread > 0 && (
                        <View style={styles.countBadge}><Text style={styles.countText}>{unread}</Text></View>
                    )}
                </View>
                <TouchableOpacity onPress={() => router.push('/notification/NotificationArchiveScreen' as any)} style={styles.iconBtn} activeOpacity={0.75}>
                    <PixelIcon name="cal" size={18} />
                </TouchableOpacity>
            </View>

            <View style={styles.actionRow}>
                <Text style={styles.actionInfo}>{unread > 0 ? `안 읽은 알림 ${unread}개` : '모든 알림을 확인했어요'}</Text>
                {unread > 0 && (
                    <TouchableOpacity onPress={markAll} activeOpacity={0.8} style={styles.readAllBtn}>
                        <Ionicons name="checkmark-done" size={13} color={HC.purple} />
                        <Text style={styles.readAllText}>모두 읽음</Text>
                    </TouchableOpacity>
                )}
            </View>

            {loading ? (
                <View style={styles.center}>
                    <View style={styles.coachDisc}><PixelIcon name="alarmbell" size={40} /></View>
                    <ActivityIndicator color={HC.primary} style={{ marginTop: 14 }} />
                </View>
            ) : items.length === 0 ? (
                <View style={styles.center}>
                    <PixelIcon name="alarmbell" size={44} />
                    <Text style={styles.emptyText}>아직 도착한 알림이 없어요</Text>
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                    {BUCKET_ORDER.filter((b) => grouped[b]?.length).map((b) => (
                        <View key={b}>
                            <Text style={styles.bucketLabel}>{b}</Text>
                            {grouped[b].map((n) => (
                                <NotificationRow key={n.id} item={n} onPress={onPress} />
                            ))}
                        </View>
                    ))}
                    <TouchableOpacity
                        style={styles.archiveBtn}
                        onPress={() => router.push('/notification/NotificationArchiveScreen' as any)}
                        activeOpacity={0.85}
                    >
                        <PixelIcon name="cal" size={14} />
                        <Text style={styles.archiveText}>알림 아카이브 전체 보기 ›</Text>
                    </TouchableOpacity>
                </ScrollView>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: 'transparent' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 10 },
    iconBtn: { width: 38, height: 38, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.24)', alignItems: 'center', justifyContent: 'center' },
    titleWrap: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    title: { fontSize: 12, fontFamily: 'Mona', color: HC.text },
    countBadge: { backgroundColor: HC.primary, borderRadius: 999, minWidth: 20, paddingHorizontal: 6, height: 20, alignItems: 'center', justifyContent: 'center' },
    countText: { fontSize: 12, fontFamily: 'Mona', color: '#fff' },

    actionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingTop: 4, paddingBottom: 10 },
    actionInfo: { fontSize: 12, fontFamily: 'Mona', color: HC.faint },
    readAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#EFF3FB', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 6 },
    readAllText: { fontSize: 12, fontFamily: 'Mona', color: HC.purple },

    center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 80, gap: 12 },
    coachDisc: { width: 84, height: 84, borderRadius: 22, backgroundColor: '#E8EEFB', alignItems: 'center', justifyContent: 'center' },
    emptyText: { fontSize: 12, fontFamily: 'Mona', color: HC.faint },

    scroll: { paddingHorizontal: 16, paddingBottom: 120 },
    bucketLabel: { fontSize: 12.5, fontFamily: 'Mona', color: HC.sub, marginTop: 8, marginBottom: 10, marginLeft: 2 },
    archiveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 8, backgroundColor: 'rgba(255, 255, 255, 0.24)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.95)', borderRadius: 18, paddingVertical: 14 },
    archiveText: { fontSize: 12, fontFamily: 'Mona', color: HC.sub },
});
