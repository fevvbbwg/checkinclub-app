import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import Press from '@components/v4/Press';
import Supervisor from '@components/supervisor/Supervisor';
import { useSupervisor } from '@/context/SupervisorContext';
import { AppNotification } from '@/types/notification';
import { NOTI_META, timeAgo } from './notiMeta';
import { R4, T, V4 } from '@/constants/v4';

interface Props {
    item: AppNotification;
    onPress: (item: AppNotification) => void;
    divider?: boolean;
}

/** 알림 한 줄. 카드 안에 줄줄이 놓이고, 안 읽은 줄만 제목이 굵고 빨간 점이 붙는다 */
export default function NotificationRow({ item, onPress, divider }: Props) {
    const meta = NOTI_META[item.type] ?? NOTI_META.SYSTEM;
    const { supervisor } = useSupervisor();
    const red = meta.tone === 'red';

    return (
        <Press scale={0.98} onPress={() => onPress(item)} style={[styles.row, divider && styles.divider]}>
            {item.type === 'AI_INTERVENTION' ? (
                // 감독관이 직접 건넨 말 — 아이콘 대신 내 감독관이 나온다
                <View style={[styles.disc, styles.discRed]}>
                    <Supervisor config={supervisor} size={44} still interactive={false} />
                </View>
            ) : (
                <View style={[styles.disc, red && styles.discRed]}>
                    <Ionicons name={meta.icon} size={18} color={red ? V4.red : V4.ink2} />
                </View>
            )}

            <View style={styles.flex}>
                <View style={styles.topRow}>
                    <Text style={[styles.tag, red && styles.tagRed]}>{meta.label}</Text>
                    <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
                </View>
                <Text style={[styles.title, !item.read && styles.titleUnread]} numberOfLines={1}>{item.title}</Text>
                {!!item.body && <Text style={styles.body} numberOfLines={2}>{item.body}</Text>}
            </View>

            {/* 읽으면 점이 쏙 줄어들며 사라진다 */}
            {!item.read && (
                <Animated.View entering={ZoomIn.springify().damping(12)} exiting={ZoomOut.duration(160)} style={styles.dot} />
            )}
        </Press>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: V4.line },
    disc: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: V4.surface,
        alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
    },
    discRed: { backgroundColor: V4.redSoft },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 },
    tag: { ...T.caption, fontSize: 11, color: V4.ink3 },
    tagRed: { color: V4.red },
    time: { ...T.caption, fontSize: 11, color: V4.ink4 },
    title: { ...T.body, fontSize: 15, color: V4.ink2 },
    titleUnread: { fontFamily: 'Pretendard-SemiBold', color: V4.ink },
    body: { ...T.small, color: V4.ink3, marginTop: 2 },
    dot: { width: 8, height: 8, borderRadius: R4.full, backgroundColor: V4.red, marginTop: 6 },
});
