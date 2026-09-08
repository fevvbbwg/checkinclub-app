import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import PixelIcon from '@components/pixel/PixelIcon';
import { AppNotification } from '@/types/notification';
import { NOTI_META, timeAgo } from './notiMeta';

interface Props {
    item: AppNotification;
    onPress: (item: AppNotification) => void;
}

export default function NotificationRow({ item, onPress }: Props) {
    const meta = NOTI_META[item.type] ?? NOTI_META.SYSTEM;

    return (
        <TouchableOpacity
            style={[styles.row, !item.read && styles.rowUnread]}
            onPress={() => onPress(item)}
            activeOpacity={0.85}
        >
            <View style={[styles.disc, { backgroundColor: meta.bg }]}>
                <PixelIcon name={meta.icon} size={22} />
            </View>

            <View style={{ flex: 1 }}>
                <View style={styles.topRow}>
                    <View style={[styles.tag, { backgroundColor: meta.bg }]}>
                        <Text style={[styles.tagText, { color: meta.accent }]}>{meta.label}</Text>
                    </View>
                    <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
                </View>
                <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.body} numberOfLines={2}>{item.body}</Text>
            </View>

            {!item.read && <View style={styles.unreadDot} />}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        gap: 12,
        backgroundColor: 'rgba(255,255,255,0.24)',
        borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.95)',
        borderRadius: 20,
        padding: 14,
        marginBottom: 10,
    },
    rowUnread: {
        backgroundColor: 'rgba(255,255,255,0.24)',
        borderColor: '#C7D5F1',
    },
    disc: { width: 44, height: 44, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
    tag: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
    tagText: { fontSize: 12, fontFamily: 'Mona' },
    time: { fontSize: 12, fontFamily: 'Mona', color: '#9AA5BD' },
    title: { fontSize: 12, fontFamily: 'Mona', color: '#183472' },
    body: { fontSize: 12.5, fontFamily: 'Mona', color: '#6B7897', lineHeight: 18, marginTop: 2 },
    unreadDot: { width: 8, height: 8, borderRadius: 6, backgroundColor: '#E8192C', marginTop: 4 },
});
