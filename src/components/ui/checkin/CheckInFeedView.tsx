import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import Screen from '@components/v4/Screen';
import Card from '@components/v4/Card';
import CheckInFilter, { FilterType } from './CheckInFilter';
import CheckInPostItem from './CheckInPostItem';
import { T, V4 } from '@/constants/v4';

interface CheckInFeedFormProps {
    items: any[];
    loading: boolean;
    loadFeed: (filter: FilterType) => void;
    filter: FilterType;
    setFilter: (filter: FilterType) => void;
}

const rise = (i: number) => FadeInDown.delay(60 + Math.min(i, 6) * 60).springify().damping(18).stiffness(170);

export default function CheckInFeedView({
    items,
    loading,
    loadFeed,
    filter,
    setFilter,
}: CheckInFeedFormProps) {
    if (loading && items.length === 0) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator color={V4.red} />
                <Text style={styles.loadingText}>체크인 피드를 불러오는 중...</Text>
            </View>
        );
    }

    return (
        <Screen
            showBack
            aura
            title="CHECK-IN FEED"
            subtitle="오늘까지 쌓인 인증 기록들이 게시글처럼 모여 있어요"
            refreshing={loading}
            onRefresh={() => loadFeed(filter)}
        >
            <CheckInFilter filter={filter} onFilterChange={setFilter} />

            {items.length === 0 ? (
                <Animated.View entering={rise(0)}>
                    <Card style={styles.empty}>
                        <Ionicons name="images-outline" size={30} color={V4.ink4} />
                        <Text style={styles.emptyText}>아직 올라온 인증 게시글이 없어요</Text>
                        <Text style={styles.emptySub}>체크인을 시작하면 이곳에 게시글처럼 쌓여요</Text>
                    </Card>
                </Animated.View>
            ) : (
                items.map((item, i) => (
                    <Animated.View key={item.checkInId} entering={rise(i)}>
                        <CheckInPostItem item={item} />
                    </Animated.View>
                ))
            )}
        </Screen>
    );
}

const styles = StyleSheet.create({
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: V4.bg },
    loadingText: { ...T.small, color: V4.ink3 },
    empty: { alignItems: 'center', gap: 8, paddingVertical: 36 },
    emptyText: { ...T.bodyB, color: V4.ink2, marginTop: 4 },
    emptySub: { ...T.small, color: V4.ink3 },
});
