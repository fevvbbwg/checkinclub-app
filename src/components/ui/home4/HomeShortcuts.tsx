import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Card from '@components/v4/Card';
import Press from '@components/v4/Press';
import { T, V4 } from '@/constants/v4';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const ITEMS: { icon: IconName; label: string; color: string; tint: string; href: string }[] = [
    { icon: 'document-text', label: '리포트', color: '#F5264A', tint: 'rgba(245,38,74,0.12)', href: '/report/shelf' },
    { icon: 'construct', label: '재설계', color: '#8B6CFF', tint: 'rgba(139,108,255,0.14)', href: '/ai/AiRecommendationScreen' },
    { icon: 'chatbubble-ellipses', label: 'AI 대화', color: '#B05CE0', tint: 'rgba(176,92,224,0.14)', href: '/aiChat/AIChattingScreen' },
    { icon: 'bar-chart', label: '기록', color: '#4D8DFF', tint: 'rgba(77,141,255,0.14)', href: '/checkin/records' },
    { icon: 'calendar', label: '캘린더', color: '#3B9BE8', tint: 'rgba(59,155,232,0.14)', href: '/checkin/CheckInCalendarScreen' },
    { icon: 'flag', label: '내 레이스', color: '#FF7A50', tint: 'rgba(255,122,80,0.14)', href: '/profile/race-records' },
    { icon: 'trophy', label: '지난 목표', color: '#E8A317', tint: 'rgba(232,163,23,0.15)', href: '/goal/GoalArchiveScreen' },
    { icon: 'images', label: '피드', color: '#16A085', tint: 'rgba(22,160,133,0.14)', href: '/checkin/CheckInFeedScreen' },
    { icon: 'people', label: '크루', color: '#4DA8FF', tint: 'rgba(77,168,255,0.14)', href: '/crew/FindCrewScreen' },
    { icon: 'color-palette', label: '꾸미기', color: '#E05AA8', tint: 'rgba(224,90,168,0.14)', href: '/supervisor' },
];

export default function HomeShortcuts() {
    return (
        <Card padding={12} style={styles.card}>
            {ITEMS.map((it) => (
                <Press key={it.label} scale={0.9} onPress={() => router.push(it.href as any)} style={styles.item} accessibilityLabel={it.label}>
                    <View style={[styles.tile, { backgroundColor: it.tint }]}>
                        <Ionicons name={it.icon} size={21} color={it.color} />
                    </View>
                    <Text style={styles.label} numberOfLines={1}>{it.label}</Text>
                </Press>
            ))}
        </Card>
    );
}

const styles = StyleSheet.create({
    card: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 },
    item: { width: '20%', alignItems: 'center', gap: 5 },
    tile: { width: 44, height: 44, borderRadius: 15, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
    label: { ...T.caption, fontSize: 10.5, color: V4.ink, letterSpacing: -0.3 },
});
